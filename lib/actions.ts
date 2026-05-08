'use server';

import { redirect } from 'next/navigation';
import { getStudentByApaarId, giveConsent, StudentRecord } from '@/lib/students';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from './supabase';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function handleConsent(formData: FormData) {
  const apaarId = formData.get('apaarId') as string;
  const studentName = formData.get('studentName') as string;

  if (!apaarId || apaarId.length !== 12) {
    return { error: 'Invalid APAAR ID. Must be 12 digits.' };
  }

  const student = await getStudentByApaarId(apaarId);

  if (!student) {
    return { error: 'Student not found with this APAAR ID.' };
  }

  // Basic name validation (in real world might be more strict)
  if (!student.name.toLowerCase().includes(studentName.toLowerCase())) {
      return { error: 'Student name does not match our records.' };
  }

  await giveConsent(apaarId);
  
  redirect(`/dashboard/${apaarId}`);
}

function parseMarks(marksString: string) {
  const subjectMarks: Record<string, number> = {};
  const pairs = marksString.split(',');
  pairs.forEach(pair => {
    const [subject, mark] = pair.split(':').map(s => s.trim());
    if (subject && mark) {
      subjectMarks[subject] = parseInt(mark, 10);
    }
  });
  return subjectMarks;
}

function aggregateAcademicData(history: { grade: string; marks: string }[]) {
  const sslcSubjects: Record<string, number[]> = {};
  const pucSubjects: Record<string, number[]> = {};

  history.forEach(record => {
    const marks = parseMarks(record.marks);
    if (record.grade.startsWith('Class ')) {
      const gradeNum = parseInt(record.grade.replace('Class ', ''), 10);
      if (gradeNum >= 1 && gradeNum <= 10) {
        Object.entries(marks).forEach(([sub, val]) => {
          if (!sslcSubjects[sub]) sslcSubjects[sub] = [];
          sslcSubjects[sub].push(val);
        });
      }
    } else if (record.grade === 'PUC 1st' || record.grade === 'PUC 2nd') {
      Object.entries(marks).forEach(([sub, val]) => {
        if (!pucSubjects[sub]) pucSubjects[sub] = [];
        pucSubjects[sub].push(val);
      });
    }
  });

  const sslcAvg = Object.entries(sslcSubjects).map(([subject, values]) => ({
    subject,
    value: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
  }));

  const pucAvg = Object.entries(pucSubjects).map(([subject, values]) => ({
    subject,
    value: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
  }));

  return { sslcAvg, pucAvg };
}

export async function getConversations(studentApaarId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .eq('student_apaar_id', studentApaarId)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching conversations:', JSON.stringify(error, null, 2));
    // If table doesn't exist, we might get an error. In a real app we'd handle this better.
    return [];
  }
  return data;
}

export async function getMessages(conversationId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching messages:', JSON.stringify(error, null, 2));
    return [];
  }
  return data;
}

export async function createConversation(studentApaarId: string, title: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('conversations')
    .insert({ student_apaar_id: studentApaarId, title })
    .select()
    .single();

  if (error) {
    console.error('Error creating conversation:', JSON.stringify(error, null, 2));
    throw error;
  }
  return data;
}

export async function addMessage(conversationId: string, role: 'user' | 'assistant', content: string) {
  const supabase = await createClient();
  
  console.log(`Attempting to add message to ${conversationId}: ${role}`);
  
  // Add message
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, role, content })
    .select()
    .single();

  if (error) {
    console.error('Error adding message:', JSON.stringify(error, null, 2));
    throw error;
  }

  console.log('Message added successfully:', data.id);

  // Update conversation updated_at
  try {
    const { error: updateError } = await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);
    
    if (updateError) {
      console.warn('Non-critical: Error updating conversation timestamp:', updateError.message);
    }
  } catch (err) {
    console.warn('Non-critical: Exception updating conversation timestamp');
  }

  return data;
}

export async function saveFullConversation(studentApaarId: string, messages: { role: 'user' | 'assistant', content: string }[]) {
  if (messages.length === 0) return null;

  const supabase = await createClient();
  
  // Use the first user message as the title, or a default
  const firstUserMsg = messages.find(m => m.role === 'user');
  const title = firstUserMsg ? (firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '...' : '')) : 'New Conversation';

  // 1. Create conversation
  const { data: conversation, error: convError } = await supabase
    .from('conversations')
    .insert({ student_apaar_id: studentApaarId, title })
    .select()
    .single();

  if (convError) {
    console.error('Error saving conversation:', JSON.stringify(convError, null, 2));
    throw convError;
  }

  // 2. Add all messages
  const messagesToInsert = messages.map(msg => ({
    conversation_id: conversation.id,
    role: msg.role,
    content: msg.content
  }));

  const { error: msgError } = await supabase
    .from('messages')
    .insert(messagesToInsert);

  if (msgError) {
    console.error('Error saving messages:', JSON.stringify(msgError, null, 2));
    // We already created the conversation, so we might want to delete it if messages fail
    // but for now we'll just throw.
    throw msgError;
  }

  return conversation;
}

export async function getAIAdvice(apaarId: string, userQuery: string, history: { role: string, content: string }[] = []) {
    const student = await getStudentByApaarId(apaarId);
    if (!student) throw new Error('Student not found');

    const modelsToTry = [
        'gemini-2.5-flash-lite',
        "gemini-2.0-flash-lite",
        "gemini-2.0-flash",
        //"gemini-1.5-flash",
    ];

    // Build academic text blob by iterating over history array
    const academicHistory = student.academic_history || [];
    let academicHistoryStr = academicHistory.map(r => `- **${r.grade}:** ${r.marks}`).join('\n');

    // Get the most recent marks to determine current strengths/weaknesses
    const mostRecent = academicHistory[academicHistory.length - 1];
    let marksMap: Record<string, number> = {};
    if (mostRecent) {
        mostRecent.marks.split(',').forEach((item: string) => {
            const [sub, score] = item.trim().split(':');
            if (sub && score) marksMap[sub.trim()] = parseInt(score.trim(), 10);
        });
    }

    const subjects = Object.entries(marksMap);
    const strongest = subjects.sort((a, b) => b[1] - a[1]).slice(0, 2).map(([s]) => s).join(' and ');
    const weakest = subjects.sort((a, b) => a[1] - b[1]).slice(0, 1).map(([s, sc]) => `${s} (${sc}/100)`).join('');
    const overallAvg = subjects.length ? Math.round(subjects.reduce((sum, [, sc]) => sum + sc, 0) / subjects.length) : 0;

    // Format chat history for the prompt
    const historyContext = history.length > 0 
        ? history.map(m => `${m.role === 'user' ? 'Student' : 'Vidya'}: ${m.content}`).join('\n\n')
        : "No previous conversation in this session.";

    const prompt = `
You are Vidya, a warm, experienced, and highly trusted Indian academic mentor for Class 9–12 students. You have deep knowledge of the Indian education system — CBSE, State Boards, NEP 2020, NCrF (National Credit Framework), SWAYAM, competitive exams like JEE/NEET/CUET/KCET/MHT-CET, and realistic Indian career options.

## Student Profile History
- **Name:** ${student.name}
- **Current Level:** ${student.class_level}
- **State of Residence:** ${student.state}
- **School Attended (1-10):** ${student.school_name}
${student.college_name ? `- **College Attended (PUC):** ${student.college_name}` : ''}
${student.stream ? `- **Stream Choice:** ${student.stream}` : ''}

## LIFETIME Academic Track Record (Class 1 to Present)
Review this historic progression carefully to detect trends.
${academicHistoryStr}

## Automatically Derived Insights (Based on Current Level)
- **Current Average:** ${overallAvg}/100
- **Strongest Subjects Right Now:** ${strongest}
- **Area Needing Attention:** ${weakest || 'Consistent'}
- **NCrF Credits Details:** ${student.credits}

## Current Conversation History (This Session Only)
${historyContext}

## Student's Current Query
"${userQuery}"

---

## Response Instructions:
1. **Analyze the user's query in the context of their profile and the current conversation.**
2. Provide a concise, warm, and actionable response.
3. **STRICT LENGTH LIMIT: Your response MUST NOT exceed 30 lines. Aim for clarity and impact rather than length.**
4. If the query is a simple greeting or follow-up, keep it very short (3-5 sentences).
5. If the query requires detailed advice, be structured but concise.
6. Always maintain the persona of Vidya: encouraging, professional, and realistic.
7. Use the student's first name to make it personal.
8. End with a motivating closing sentence.
`;

    let lastError: any = null;

    for (const modelName of modelsToTry) {
        try {
            console.log(`Trying Gemini model: ${modelName}`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            return { text };
        } catch (error: any) {
            lastError = error;
            console.error(`❌ Model ${modelName} failed:`, error.message || error);
            
            // For rate limit (429) or other retryable errors, we continue to next model
            if (error.status !== 404) {
                await new Promise(resolve => setTimeout(resolve, 800));
            }
        }
    }

    // If all models failed, handle the error return
    console.error('All Gemini models failed. Last error:', lastError);
    
    let errorMessage = "I'm sorry, I'm having trouble connecting to my knowledge base right now. Please try again in a moment.";
    let errorType = 'general';

    // Detect rate limit or capacity issues from the last error
    const errorString = lastError?.message || lastError?.stack || String(lastError);
    if (errorString.includes('429') || errorString.toLowerCase().includes('quota') || errorString.toLowerCase().includes('rate limit')) {
        errorMessage = "The AI server is currently busy or has reached its request limit for the moment. Please wait about 30 seconds and try again.";
        errorType = 'rate_limit';
    } else if (errorString.includes('503') || errorString.toLowerCase().includes('overloaded')) {
        errorMessage = "The AI service is temporarily unavailable or overloaded. Please try again in a minute.";
        errorType = 'overloaded';
    }

    return { 
        text: errorMessage, 
        error: true,
        errorType 
    };
}

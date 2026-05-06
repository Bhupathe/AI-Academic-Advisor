'use server';

import { redirect } from 'next/navigation';
import { getStudentByApaarId, giveConsent, StudentRecord } from '@/lib/students';
import { GoogleGenerativeAI } from '@google/generative-ai';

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

export async function getAIAdvice(apaarId: string, question: string) {
    const student = await getStudentByApaarId(apaarId);
    if (!student) throw new Error('Student not found');

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

    const { sslcAvg, pucAvg } = aggregateAcademicData(student.academic_history);

    const sslcContext = sslcAvg.map(s => `${s.subject}: ${s.value}% (Average over Class 1-10)`).join(', ');
    const pucContext = pucAvg.map(s => `${s.subject}: ${s.value}% (Average over PUC 1st & 2nd)`).join(', ');

    const studentContext = `
    Student Name: ${student.name}
    Current Grade: ${student.class_level}
    State: ${student.state}
    Credits: ${student.credits}
    School: ${student.school_name}
    Academic Summary:
    - SSLC (Class 1-10 Average): ${sslcContext}
    ${pucContext ? `- PUC Performance (1st & 2nd Year Average): ${pucContext}` : ''}
    `;

    const prompt = `
    You are a wise, supportive, and experienced Indian academic mentor. 
    You have access to the following student's profile:
    ${studentContext}

    Role & Tone:
    - Act like a personal AI Academic Counsellor.
    - Be encouraging, honest, practical, and focused on the Indian education system (CBSE, NEP 2020, NCrF, SWAYAM, career scope in India).
    - Use a professional yet warm tone.
    - Reference the student's actual marks, strengths, and weaknesses (deduced from marks) in your response.
    - Address the student by their name, ${student.name}.

    Question: ${question}

    Provide a highly personalized and detailed response.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Gemini API Error:', error);
        return "I'm sorry, I'm having trouble connecting to my knowledge base right now. Please try again in a moment.";
    }
}

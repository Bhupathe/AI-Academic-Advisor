'use server';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function getAIAdvice(studentData: any, userQuery: string) {
    const modelsToTry = [
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-2.5-pro",
        "gemini-1.5-flash",
    ];

    // Parse marks to find strengths and weaknesses
    const marksMap: Record<string, number> = {};
    (studentData.marks as string).split(',').forEach((item: string) => {
        const [sub, score] = item.trim().split(':');
        if (sub && score) marksMap[sub.trim()] = parseInt(score.trim(), 10);
    });

    const subjects = Object.entries(marksMap);
    const strongest = subjects.sort((a, b) => b[1] - a[1]).slice(0, 2).map(([s]) => s).join(' and ');
    const weakest = subjects.sort((a, b) => a[1] - b[1]).slice(0, 1).map(([s, sc]) => `${s} (${sc}/100)`).join('');
    const overallAvg = subjects.length ? Math.round(subjects.reduce((sum, [, sc]) => sum + sc, 0) / subjects.length) : 0;

    const prompt = `
You are Vidya, a warm, experienced, and highly trusted Indian academic mentor for Class 9–12 students. You have deep knowledge of the Indian education system — CBSE, State Boards, NEP 2020, NCrF (National Credit Framework), SWAYAM, JEE, NEET, CUET, and realistic Indian career options with salary ranges.

## Student Profile
- **Name:** ${studentData.name}
- **Mock APAAR ID:** ${studentData.mockApaarId}
- **All Marks:** ${studentData.marks}
- **Overall Average:** ${overallAvg}/100
- **Strongest Subjects:** ${strongest}
- **Area Needing Attention:** ${weakest || 'All subjects look good!'}
- **NCrF Credits:** ${studentData.credits}

## Student's Question
"${userQuery}"

---

## Your Response Format (STRICTLY follow this structure with these exact headings):

## 📊 Performance Analysis
Write 3–4 specific sentences. Name the student by first name. Comment on their strongest subjects with praise. Mention the subject needing improvement gently and constructively. Reference their NCrF credits. Relate marks to competitive exam readiness if relevant.

## 📚 Personalised Course Suggestions
Recommend 3–4 specific, actionable next steps:
- Specific SWAYAM courses relevant to their subjects (mention real course names)
- NCrF credit-bearing options they can pursue
- Coaching/preparation tips for board exams
- Online resources or books for weak subjects (Indian market availability)

## 🎯 Career Path Recommendation
Suggest 2–3 realistic career paths aligned to their strengths. For each:
- Career name + relevant stream (Science/Commerce/Arts after 10th, or specific degree after 12th)
- Key entrance exams in India (JEE, NEET, CUET, CLAT, CA, etc.)
- Realistic starting salary in India (e.g. ₹4–8 LPA) and 5-year growth potential
- One encouraging sentence about their suitability based on their actual marks

---

## Tone Guidelines
- Speak like a trusted family mentor, not a robot
- Use the student's first name naturally once or twice
- Be encouraging but honest — don't make false promises
- Keep language simple but professional (avoid overly technical jargon)
- Reference Indian context: CBSE syllabus, Indian universities, Indian jobs
- End with a brief motivational closing line
`;

    let lastError = null;

    for (const modelName of modelsToTry) {
        try {
            console.log(`Trying Gemini model: ${modelName}`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            const text = result.response.text();
            console.log(`✅ Success with model: ${modelName}`);
            return text;
        } catch (error: any) {
            lastError = error;
            console.log(`❌ Model ${modelName} failed: ${error.status || 'Unknown'} - ${error.message}`);
            if (error.status !== 404) {
                await new Promise(resolve => setTimeout(resolve, 800));
            }
        }
    }

    throw new Error(`All Gemini models failed. Last error: ${lastError?.message || 'Unknown error'}`);
}
'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { getAIAdvice } from '@/lib/gemini';
import { getStudentData } from '@/lib/mockApaar';
import Link from 'next/link';

interface StudentData {
    mockApaarId: string;
    name: string;
    marks: string;
    credits: string;
}

function parseMarks(marksStr: string): { subject: string; score: number }[] {
    return marksStr.split(',').map((item) => {
        const [subject, scoreStr] = item.trim().split(':');
        return { subject: subject.trim(), score: parseInt(scoreStr?.trim() || '0', 10) };
    }).filter(m => !isNaN(m.score));
}

function getScoreBg(score: number): { bg: string; color: string } {
    if (score >= 90) return { bg: '#d1fae5', color: '#065f46' };
    if (score >= 75) return { bg: '#dbeafe', color: '#1e40af' };
    if (score >= 60) return { bg: '#fef3c7', color: '#92400e' };
    return { bg: '#fee2e2', color: '#991b1b' };
}

/** Parse AI markdown response into sections */
function parseAdviceBlocks(text: string): { icon: string; title: string; content: string }[] {
    const sectionDefs = [
        { icons: ['📊'], key: 'Performance' },
        { icons: ['📚'], key: 'Course' },
        { icons: ['🎯'], key: 'Career' },
    ];

    const lines = text.split('\n');
    const blocks: { icon: string; title: string; content: string }[] = [];
    let current: { icon: string; title: string; lines: string[] } | null = null;

    for (const line of lines) {
        const isHeader = /^#{1,3}\s/.test(line) || /^\*\*[^*]+\*\*$/.test(line);
        if (isHeader) {
            if (current) blocks.push({ icon: current.icon, title: current.title, content: current.lines.join('\n').trim() });
            const title = line.replace(/^#{1,3}\s+/, '').replace(/\*\*/g, '').trim();
            const matched = sectionDefs.find(s => s.key.toLowerCase().split('|').some(k => title.toLowerCase().includes(k)));
            const icon = matched?.icons[0] || '💡';
            current = { icon, title, lines: [] };
        } else if (current) {
            current.lines.push(line);
        }
    }
    if (current) blocks.push({ icon: current.icon, title: current.title, content: current.lines.join('\n').trim() });
    return blocks.filter(b => b.content.length > 0);
}

function LoadingSkeleton() {
    return (
        <div className="space-y-4 mt-8 animate-pulse">
            {[1, 2, 3].map(i => (
                <div key={i} className="glass-card rounded-2xl p-6">
                    <div className="shimmer-loading h-4 w-40 rounded-full mb-3" />
                    <div className="shimmer-loading h-3 w-full rounded-full mb-2" />
                    <div className="shimmer-loading h-3 w-5/6 rounded-full mb-2" />
                    <div className="shimmer-loading h-3 w-4/6 rounded-full" />
                </div>
            ))}
        </div>
    );
}

const SUGGESTED_QUESTIONS = [
    'Which stream should I choose after Class 10?',
    'What are the best career options with my current marks?',
    'Suggest SWAYAM courses to improve my weaker subjects.',
    'How can I prepare for JEE / NEET?',
];

export default function Advisor() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const mockApaarId = searchParams.get('mockApaarId') || '';

    const [student, setStudent] = useState<StudentData | null>(null);
    const [advice, setAdvice] = useState('');
    const [adviceBlocks, setAdviceBlocks] = useState<{ icon: string; title: string; content: string }[]>([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingStudent, setLoadingStudent] = useState(true);

    useEffect(() => {
        if (!mockApaarId) { router.push('/'); return; }
        getStudentData(mockApaarId).then((s) => {
            if (!s) router.push('/');
            else setStudent(s as StudentData);
            setLoadingStudent(false);
        });
    }, [mockApaarId, router]);

    const handleAsk = async () => {
        if (!student) return;
        setLoading(true);
        setAdvice('');
        setAdviceBlocks([]);
        const result = await getAIAdvice(
            student,
            query.trim() || 'Give me a full performance analysis, course suggestions aligned to my marks, and realistic career path options in the Indian context.'
        );
        setAdvice(result);
        const blocks = parseAdviceBlocks(result);
        setAdviceBlocks(blocks.length >= 2 ? blocks : []);
        setLoading(false);
    };

    if (loadingStudent) {
        return (
            <main className="min-h-screen flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 35%, #065f46 100%)' }}>
                <div className="w-12 h-12 rounded-full border-4 border-white border-t-transparent animate-spin" />
            </main>
        );
    }

    const marks = student ? parseMarks(student.marks) : [];

    return (
        <main
            className="min-h-screen relative"
            style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 35%, #065f46 100%)' }}
        >
            {/* Blobs */}
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, #a78bfa, transparent)' }} />
            <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full opacity-10 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, #34d399, transparent)' }} />

            <div className="relative z-10 max-w-3xl mx-auto px-4 py-10">

                {/* Back Nav */}
                <Link
                    href={`/dashboard/${mockApaarId}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white mb-6 transition-colors"
                >
                    ← Back to Dashboard
                </Link>

                {/* Student Profile Summary Card */}
                {student && (
                    <div className="glass-card animate-fade-in-up rounded-3xl p-6 mb-6">
                        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 mb-3">Your Academic Profile</p>
                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'Outfit, sans-serif' }}>
                                    {student.name}
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5 mb-3">APAAR ID: {student.mockApaarId}</p>
                                <div className="flex flex-wrap gap-2">
                                    {marks.map((m) => {
                                        const style = getScoreBg(m.score);
                                        return (
                                            <span key={m.subject}
                                                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                                style={{ background: style.bg, color: style.color }}>
                                                {m.subject}: {m.score}
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="sm:ml-auto flex-shrink-0">
                                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold"
                                    style={{ background: '#d1fae5', color: '#065f46' }}>
                                    🏅 {student.credits}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Question Card */}
                <div className="glass-card animate-fade-in-up animate-delay-100 rounded-3xl p-6 mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl">🤖</span>
                        <h1 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Outfit, sans-serif' }}>
                            Ask Your AI Advisor
                        </h1>
                    </div>

                    {/* Suggested Questions */}
                    <div className="flex flex-wrap gap-2 mb-4">
                        {SUGGESTED_QUESTIONS.map((q) => (
                            <button
                                key={q}
                                onClick={() => setQuery(q)}
                                className="text-xs px-3 py-1.5 rounded-full border font-medium transition-all hover:opacity-80"
                                style={{
                                    background: query === q ? '#ede9fe' : '#f8fafc',
                                    color: query === q ? '#4c1d95' : '#475569',
                                    borderColor: query === q ? '#c4b5fd' : '#e2e8f0',
                                }}
                            >
                                {q}
                            </button>
                        ))}
                    </div>

                    <textarea
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Or type your own question... (e.g. Should I take Science or Commerce after Class 10?)"
                        rows={3}
                        className="w-full rounded-2xl border px-4 py-3 text-sm resize-none focus:outline-none transition-all mb-4"
                        style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc' }}
                        onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'}
                        onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                    />

                    <button
                        onClick={handleAsk}
                        disabled={loading}
                        className="w-full text-white font-bold py-4 rounded-2xl text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        style={{
                            background: loading ? '#6b7280' : 'linear-gradient(135deg, #4f46e5 0%, #10b981 100%)',
                            boxShadow: loading ? 'none' : '0 4px 20px rgba(99,102,241,0.3)',
                        }}
                    >
                        {loading
                            ? <>
                                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Gemini is thinking...
                            </>
                            : '✨ Get Personalised Advice'
                        }
                    </button>
                </div>

                {/* Loading Skeleton */}
                {loading && <LoadingSkeleton />}

                {/* AI Response */}
                {!loading && advice && (
                    <div className="animate-fade-in">
                        {adviceBlocks.length >= 2
                            ? adviceBlocks.map((block, i) => (
                                <div
                                    key={i}
                                    className="glass-card animate-fade-in-up rounded-3xl p-6 mb-4"
                                    style={{ animationDelay: `${i * 0.1}s` }}
                                >
                                    <h3 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2"
                                        style={{ fontFamily: 'Outfit, sans-serif' }}>
                                        <span className="text-xl">{block.icon}</span>
                                        {block.title}
                                    </h3>
                                    <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                        {block.content
                                            .replace(/\*\*(.*?)\*\*/g, '$1')
                                            .replace(/^[*-]\s/gm, '• ')
                                        }
                                    </div>
                                </div>
                            ))
                            : (
                                <div className="glass-card animate-fade-in-up rounded-3xl p-6">
                                    <h3 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2"
                                        style={{ fontFamily: 'Outfit, sans-serif' }}>
                                        <span className="text-xl">💡</span> Personalised Advice for {student?.name}
                                    </h3>
                                    <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                        {advice.replace(/\*\*(.*?)\*\*/g, '$1').replace(/^[*-]\s/gm, '• ')}
                                    </div>
                                </div>
                            )
                        }

                        {/* Ask Again */}
                        <p className="text-center text-xs text-white/50 mt-4">
                            Not satisfied? Change the question above and ask again.
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}
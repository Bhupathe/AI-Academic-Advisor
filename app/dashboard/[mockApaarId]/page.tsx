import { getStudentData } from '@/lib/mockApaar';
import Link from 'next/link';
import { RevokeButton } from '@/components/RevokeButton';

function parseMarks(marksStr: string): { subject: string; score: number }[] {
    return marksStr.split(',').map((item) => {
        const [subject, scoreStr] = item.trim().split(':');
        return { subject: subject.trim(), score: parseInt(scoreStr?.trim() || '0', 10) };
    }).filter(m => !isNaN(m.score));
}

function getScoreStyle(score: number): { label: string; bg: string; color: string; barColor: string } {
    if (score >= 90) return { label: 'Excellent', bg: '#d1fae5', color: '#065f46', barColor: '#10b981' };
    if (score >= 75) return { label: 'Good', bg: '#dbeafe', color: '#1e40af', barColor: '#3b82f6' };
    if (score >= 60) return { label: 'Average', bg: '#fef3c7', color: '#92400e', barColor: '#f59e0b' };
    return { label: 'Needs Work', bg: '#fee2e2', color: '#991b1b', barColor: '#ef4444' };
}

function getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default async function Dashboard({
    params,
}: {
    params: Promise<{ mockApaarId: string }>;
}) {
    const { mockApaarId } = await params;
    const data = await getStudentData(mockApaarId);

    if (!data) {
        return (
            <main className="min-h-screen flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 35%, #065f46 100%)' }}>
                <div className="glass-card rounded-3xl p-10 text-center max-w-sm w-full mx-4">
                    <div className="text-5xl mb-4">🔍</div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Student Not Found</h2>
                    <p className="text-gray-500 text-sm mb-6">No data found for this APAAR ID.</p>
                    <Link href="/"
                        className="inline-block text-white font-semibold px-6 py-3 rounded-xl transition-all"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                        ← Go Back Home
                    </Link>
                </div>
            </main>
        );
    }

    const marks = parseMarks(data.marks);
    const overallAvg = Math.round(marks.reduce((sum, m) => sum + m.score, 0) / marks.length);
    const initials = getInitials(data.name);

    return (
        <main
            className="min-h-screen relative"
            style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 35%, #065f46 100%)' }}
        >
            {/* Decorative blobs */}
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, #60a5fa, transparent)' }} />
            <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-10 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, #34d399, transparent)' }} />

            <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">

                {/* Hero Section */}
                <div className="glass-card animate-fade-in-up rounded-3xl p-8 mb-6 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    {/* Avatar */}
                    <div
                        className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-lg"
                        style={{ background: 'linear-gradient(135deg, #6366f1, #10b981)', fontFamily: 'Outfit, sans-serif' }}
                    >
                        {initials}
                    </div>

                    {/* Info */}
                    <div className="text-center sm:text-left flex-1">
                        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 mb-1">Welcome back</p>
                        <h1 className="text-3xl font-bold text-gray-900 mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
                            {data.name}
                        </h1>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                                style={{ background: '#ede9fe', color: '#4c1d95' }}>
                                🪪 APAAR: {data.mockApaarId}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                                style={{ background: '#d1fae5', color: '#065f46' }}>
                                📅 Consent: {new Date(data.consentTimestamp).toLocaleDateString('en-IN')}
                            </span>
                        </div>
                    </div>

                    {/* Overall Score */}
                    <div
                        className="flex-shrink-0 w-24 h-24 rounded-2xl flex flex-col items-center justify-center shadow-md"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                    >
                        <span className="text-3xl font-black text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
                            {overallAvg}
                        </span>
                        <span className="text-xs text-blue-100 font-medium">Avg Score</span>
                    </div>
                </div>

                {/* Grid: Marks + CTA */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Academic Records */}
                    <div className="glass-card animate-fade-in-up animate-delay-100 rounded-3xl p-6 lg:col-span-2">
                        <div className="flex items-center gap-2 mb-5">
                            <span className="text-xl">📋</span>
                            <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Outfit, sans-serif' }}>
                                Academic Records
                            </h2>
                            <span className="ml-auto text-xs text-gray-400">Class 10 · CBSE</span>
                        </div>

                        <div className="space-y-4">
                            {marks.map((m) => {
                                const style = getScoreStyle(m.score);
                                return (
                                    <div key={m.subject}>
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className="text-sm font-semibold text-gray-700">{m.subject}</span>
                                            <span
                                                className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                                                style={{ background: style.bg, color: style.color }}
                                            >
                                                {m.score}/100 · {style.label}
                                            </span>
                                        </div>
                                        <div className="w-full rounded-full h-2" style={{ background: '#f1f5f9' }}>
                                            <div
                                                className="h-2 rounded-full transition-all duration-700"
                                                style={{
                                                    width: `${m.score}%`,
                                                    background: `linear-gradient(90deg, ${style.barColor}aa, ${style.barColor})`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="flex flex-col gap-6">
                        {/* NCrF Credits */}
                        <div className="glass-card animate-fade-in-up animate-delay-200 rounded-3xl p-6">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-xl">🏅</span>
                                <h2 className="text-base font-bold text-gray-800" style={{ fontFamily: 'Outfit, sans-serif' }}>
                                    NCrF Credits
                                </h2>
                            </div>
                            <div
                                className="text-5xl font-black mb-1"
                                style={{ fontFamily: 'Outfit, sans-serif', background: 'linear-gradient(135deg, #3b82f6, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
                            >
                                48
                            </div>
                            <p className="text-xs text-gray-500 leading-relaxed">
                                Credits earned under the National Credit Framework (NEP 2020) as of Class 10.
                            </p>
                        </div>

                        {/* CTA */}
                        <div className="animate-fade-in-up animate-delay-300 rounded-3xl p-0.5"
                            style={{ background: 'linear-gradient(135deg, #6366f1, #10b981)' }}>
                            <Link
                                href={`/advisor?mockApaarId=${data.mockApaarId}`}
                                className="block rounded-3xl p-6 text-center transition-all duration-200 hover:opacity-95"
                                style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #059669 100%)' }}
                            >
                                <div className="text-4xl mb-3">🤖</div>
                                <h3 className="text-lg font-black text-white mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
                                    Get AI Advisor
                                </h3>
                                <p className="text-xs text-indigo-200 mb-4">Personalised advice powered by Gemini AI</p>
                                <span
                                    className="inline-block bg-white font-bold text-sm px-5 py-2.5 rounded-xl"
                                    style={{ color: '#4f46e5' }}
                                >
                                    Start Now →
                                </span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Revoke Consent */}
                <div className="mt-8 text-center animate-fade-in-up animate-delay-400">
                    <RevokeButton mockApaarId={data.mockApaarId} />
                </div>
            </div>
        </main>
    );
}
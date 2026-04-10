'use client';
import { useState } from 'react';
import { saveStudentData } from '@/lib/mockApaar';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [apaarId, setApaarId] = useState('123456789012');
  const [name, setName] = useState('Demo Student');

  const handleConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{12}$/.test(apaarId)) {
      setError('Mock APAAR ID must be exactly 12 digits.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);
    const marks = 'Math: 92, Science: 88, English: 95, Social Studies: 90, Hindi: 87';
    const credits = 'NCrF Credits: 48 (Class 10)';
    await saveStudentData(apaarId.trim(), name.trim(), marks, credits);
    router.push(`/dashboard/${apaarId.trim()}`);
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 35%, #065f46 100%)' }}
    >
      {/* Decorative blobs */}
      <div
        className="absolute top-[-80px] left-[-80px] w-72 h-72 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #60a5fa, transparent)' }}
      />
      <div
        className="absolute bottom-[-80px] right-[-80px] w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #34d399, transparent)' }}
      />

      {/* Card */}
      <div
        className="glass-card animate-fade-in-up w-full max-w-md rounded-3xl p-8 relative z-10"
      >
        {/* Logo / Icon */}
        <div className="flex items-center justify-center mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #10b981)' }}
          >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 4L4 10V16C4 22.627 9.373 28 16 28C22.627 28 28 22.627 28 16V10L16 4Z" fill="white" fillOpacity="0.9"/>
              <path d="M11 16.5L14.5 20L21 13" stroke="#065f46" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        <h1
          className="text-2xl font-bold text-center text-gray-900 mb-1"
          style={{ fontFamily: 'Outfit, sans-serif' }}
        >
          AI Academic Advisor
        </h1>
        <p className="text-center text-gray-500 text-sm mb-6">
          Powered by APAAR Demo &amp; Gemini AI
        </p>

        {/* DPDP Notice */}
        <div className="animate-fade-in-up animate-delay-100 rounded-2xl p-4 mb-6 flex gap-3 items-start"
          style={{ background: '#fffbeb', border: '1px solid #fcd34d' }}>
          <span className="text-xl flex-shrink-0">⚠️</span>
          <div>
            <p className="text-xs font-semibold text-amber-900 mb-0.5">DPDP Act 2023 – Data Notice</p>
            <p className="text-xs text-amber-800 leading-relaxed">
              This is a <strong>demo only</strong>. No real APAAR data is used. All information stays on this
              device and is never transmitted. You can delete everything from the dashboard at any time.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleConsent} className="space-y-4 animate-fade-in-up animate-delay-200">
          {/* APAAR ID */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Mock APAAR ID
              <span className="text-xs font-normal text-gray-400 ml-1">(12 digits)</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={12}
              value={apaarId}
              onChange={(e) => setApaarId(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="e.g. 123456789012"
              className="w-full rounded-xl border px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 transition-all"
              style={{
                border: '1.5px solid #e2e8f0',
                background: '#f8fafc',
                letterSpacing: '0.08em',
              }}
              onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'}
              onBlur={e => e.currentTarget.style.boxShadow = 'none'}
              required
            />
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Your Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Arjun Sharma"
              className="w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all"
              style={{ border: '1.5px solid #e2e8f0', background: '#f8fafc' }}
              onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'}
              onBlur={e => e.currentTarget.style.boxShadow = 'none'}
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-xl border border-red-200">
              {error}
            </p>
          )}

          {/* CTA Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full text-white font-bold py-4 rounded-2xl text-base transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: loading ? '#6b7280' : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(16,185,129,0.35)',
              transform: 'scale(1)',
            }}
            onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.02)'; }}
            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'}
          >
            {loading
              ? <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Saving to Mock APAAR...
                </span>
              : '✅ I Consent – Start Demo'
            }
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-5">
          You can revoke consent &amp; delete all data from your dashboard.
        </p>
      </div>
    </main>
  );
}
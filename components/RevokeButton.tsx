'use client';
import { revokeConsent } from '@/lib/mockApaar';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function RevokeButton({ mockApaarId }: { mockApaarId: string }) {
    const router = useRouter();
    const [hovered, setHovered] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRevoke = async () => {
        setLoading(true);
        await revokeConsent(mockApaarId);
        router.push('/');
    };

    return (
        <button
            type="button"
            onClick={handleRevoke}
            disabled={loading}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="text-sm font-medium transition-all duration-200 disabled:opacity-50"
            style={{ color: hovered ? '#fca5a5' : 'rgba(255,255,255,0.5)' }}
        >
            {loading ? '⏳ Deleting...' : '🗑️ Revoke Consent & Delete All My Data'}
        </button>
    );
}

'use client';

import Link from 'next/link';
import { GraduationCap, LayoutDashboard, FileText, User, Sparkles } from 'lucide-react';
import UserMenu from './user-menu';
import { useParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const params = useParams();
  const pathname = usePathname();
  const apaarId = params.apaarId as string;
  const [studentName, setStudentName] = useState<string | null>(null);

  const isHome = pathname === '/';

  // In a real app, we might use a global state or fetch from an API
  // For this demo, we'll try to get it from a temporary storage if available
  // or just show a generic "Student" if we're in the dashboard
  useEffect(() => {
    const updateName = () => {
      if (apaarId) {
        const savedName = localStorage.getItem(`student_name_${apaarId}`);
        if (savedName && savedName !== studentName) {
          setStudentName(savedName);
        }
      }
    };

    updateName();
    window.addEventListener('storage', updateName);
    return () => window.removeEventListener('storage', updateName);
  }, [apaarId, studentName]);

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href={apaarId ? `/dashboard/${apaarId}` : '/'} className="flex items-center space-x-2 group">
              <div className="bg-blue-600 p-1.5 rounded-lg group-hover:bg-blue-700 transition-colors">
                <GraduationCap className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-slate-900 tracking-tight">EduMentor AI</span>
            </Link>

            {!isHome && apaarId && (
              <div className="hidden md:flex items-center space-x-4">
                <Link 
                  href={`/dashboard/${apaarId}`}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === `/dashboard/${apaarId}` 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link 
                  href={`/dashboard/${apaarId}/marks`}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === `/dashboard/${apaarId}/marks` 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>My Marks</span>
                </Link>
                <Link 
                  href={`/advisor/${apaarId}`}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname.startsWith(`/advisor/${apaarId}`)
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>AI Advisor</span>
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center">
            {apaarId ? (
              <UserMenu name={studentName || 'Student'} apaarId={apaarId} />
            ) : (
              !isHome && (
                 <Link href="/" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                    Sign In
                 </Link>
              )
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

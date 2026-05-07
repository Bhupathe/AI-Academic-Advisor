import { getStudentByApaarId, StudentRecord } from '@/lib/students';
import { notFound, redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, Award, BookOpen, ChevronRight, TrendingUp, FileText } from 'lucide-react';
import Link from 'next/link';
import AcademicRadarChart from '@/components/academic-radar-chart';
import SyncStudentName from '@/components/sync-student-name';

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
    fullMark: 100
  }));

  const pucAvg = Object.entries(pucSubjects).map(([subject, values]) => ({
    subject,
    value: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
    fullMark: 100
  }));

  return { sslcAvg, pucAvg };
}

export default async function Dashboard({ params }: { params: Promise<{ apaarId: string }> }) {
  const { apaarId } = await params;
  const student = await getStudentByApaarId(apaarId);

  if (!student) {
    notFound();
  }

  if (!student.consent_given) {
    redirect('/');
  }

  const { sslcAvg, pucAvg } = aggregateAcademicData(student.academic_history);

  return (
    <div className="min-h-screen">
      <SyncStudentName apaarId={apaarId} name={student.name} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <section className="bg-linear-to-r from-blue-600 to-green-600 rounded-3xl p-8 text-white shadow-xl">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold mb-2">Welcome back, {student.name}!</h2>
            <p className="text-blue-50 text-lg opacity-90">
              Your academic journey is looking great. Your records are updated and ready for analysis.
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-none shadow-sm ring-1 ring-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Current Class</CardTitle>
              <BookOpen className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{student.class_level}</div>
              <p className="text-xs text-slate-500 mt-1">{student.school_name}</p>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-sm ring-1 ring-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">NCrF Credits</CardTitle>
              <Award className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{student.credits.split(':')[1]?.trim() || student.credits}</div>
              <p className="text-xs text-slate-500 mt-1">Nationally recognized credits</p>
            </CardContent>
          </Card>

          <Link href={`/dashboard/${apaarId}/marks`} className="md:col-span-1">
            <Button className="w-full h-full py-6 bg-white hover:bg-slate-50 text-blue-600 border-2 border-dashed border-blue-200 hover:border-blue-400 rounded-2xl flex flex-col items-center justify-center space-y-2 transition-all group">
              <div className="bg-blue-50 p-3 rounded-full group-hover:bg-blue-100 transition-colors">
                <FileText className="w-6 h-6" />
              </div>
              <span className="font-bold text-lg text-slate-900">View Detailed Marks</span>
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <Link href={`/advisor/${apaarId}`} className="group">
            <div className="h-full p-6 bg-linear-to-br from-blue-500 to-blue-700 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all flex flex-col justify-between">
               <div>
                  <h3 className="text-xl font-bold mb-2">AI Academic Advisor</h3>
                  <p className="text-blue-100 text-sm">Get personalized career guidance and study tips based on your performance.</p>
               </div>
               <div className="mt-6 flex items-center text-sm font-semibold">
                  Start Conversation <ChevronRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
               </div>
            </div>
          </Link>

          <Card className="border-none shadow-sm ring-1 ring-slate-200">
             <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold">Quick Stats</CardTitle>
             </CardHeader>
             <CardContent>
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Total Credits</span>
                      <span className="font-bold text-slate-900">{student.credits.split(':')[1]?.trim() || student.credits}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Stream</span>
                      <span className="font-bold text-slate-900">{student.stream || 'General'}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Location</span>
                      <span className="font-bold text-slate-900">{student.state}</span>
                   </div>
                </div>
             </CardContent>
          </Card>
        </div>

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-blue-600" />
              Academic Performance Analysis
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* SSLC Average Card */}
            {sslcAvg.length > 0 && (
              <Card className="border-none shadow-sm ring-1 ring-slate-200 overflow-hidden">
                <CardHeader className="bg-slate-50 border-b border-slate-100">
                  <CardTitle className="text-lg font-bold text-slate-800">SSLC Performance (Avg)</CardTitle>
                  <p className="text-xs text-slate-500">Aggregated from Class 1 to 10</p>
                </CardHeader>
                <CardContent className="pt-6">
                  <AcademicRadarChart data={sslcAvg} title="Subject Strengths" />
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {sslcAvg.map((item) => (
                      <div key={item.subject} className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
                        <span className="text-xs font-medium text-slate-600">{item.subject}</span>
                        <span className="text-sm font-bold text-blue-600">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* PUC Combined Card */}
            {pucAvg.length > 0 && (
              <Card className="border-none shadow-sm ring-1 ring-slate-200 overflow-hidden">
                <CardHeader className="bg-slate-50 border-b border-slate-100">
                  <CardTitle className="text-lg font-bold text-slate-800">PUC Performance (Avg)</CardTitle>
                  <p className="text-xs text-slate-500">Combined 1st & 2nd Year | Stream: {student.stream}</p>
                </CardHeader>
                <CardContent className="pt-6">
                  <AcademicRadarChart data={pucAvg} title="Subject Strengths" />
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {pucAvg.map((item) => (
                      <div key={item.subject} className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
                        <span className="text-xs font-medium text-slate-600">{item.subject}</span>
                        <span className="text-sm font-bold text-green-600">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

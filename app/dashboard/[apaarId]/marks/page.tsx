import { getStudentByApaarId } from '@/lib/students';
import { notFound, redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { GraduationCap, Award, Calendar } from 'lucide-react';
import SyncStudentName from '@/components/sync-student-name';

function parseMarks(marksString: string) {
  const subjectMarks: { subject: string; mark: number }[] = [];
  const pairs = marksString.split(',');
  pairs.forEach(pair => {
    const [subject, mark] = pair.split(':').map(s => s.trim());
    if (subject && mark) {
      subjectMarks.push({
        subject,
        mark: parseInt(mark, 10)
      });
    }
  });
  return subjectMarks;
}

export default async function MarksPage({ params }: { params: Promise<{ apaarId: string }> }) {
  const { apaarId } = await params;
  const student = await getStudentByApaarId(apaarId);

  if (!student) {
    notFound();
  }

  if (!student.consent_given) {
    redirect('/');
  }

  return (
    <div className="min-h-screen">
      <SyncStudentName apaarId={apaarId} name={student.name} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Academic Marks</h1>
            <p className="text-slate-500 mt-1">Detailed breakdown of your performance across all years.</p>
          </div>
          <div className="flex items-center space-x-3 bg-white p-3 rounded-xl shadow-sm ring-1 ring-slate-200">
             <div className="bg-green-100 p-2 rounded-lg">
                <Award className="text-green-600 w-5 h-5" />
             </div>
             <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Current Level</p>
                <p className="text-sm font-bold text-slate-900">{student.class_level}</p>
             </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {student.academic_history.map((record, index) => {
            const marks = parseMarks(record.marks);
            const average = marks.length > 0 
                ? Math.round(marks.reduce((acc, m) => acc + m.mark, 0) / marks.length)
                : 0;

            return (
              <Card key={index} className="border-none shadow-sm ring-1 ring-slate-200 overflow-hidden">
                <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-600 p-2 rounded-lg shrink-0">
                      <Calendar className="text-white w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-800">{record.grade}</CardTitle>
                      <div className="flex flex-col mt-0.5">
                        <p className="text-xs text-slate-500 font-medium truncate max-w-[150px]">
                          {record.grade.startsWith('PUC') 
                            ? student.college_name || 'College' 
                            : student.school_name || 'School'}
                        </p>
                        <p className="text-[11px] text-slate-400 italic truncate max-w-[150px]">
                          {record.grade.startsWith('PUC') 
                            ? student.college_location || student.state
                            : student.school_location || student.state}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500 uppercase font-semibold">Average</p>
                    <p className={`text-lg font-black ${average >= 75 ? 'text-green-600' : 'text-blue-600'}`}>{average}%</p>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/50">
                        <TableHead className="w-[50%] font-bold text-slate-700 text-sm py-2.5 px-3">Subject</TableHead>
                        <TableHead className="text-right font-bold text-slate-700 text-sm py-2.5 px-3">Marks</TableHead>
                        <TableHead className="text-right font-bold text-slate-700 text-sm py-2.5 px-3">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {marks.map((m, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium text-slate-900 text-sm py-2.5 px-3">{m.subject}</TableCell>
                          <TableCell className="text-right py-2.5 px-3">
                            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-900 font-bold text-xs">
                              {m.mark}
                            </span>
                          </TableCell>
                          <TableCell className="text-right py-2.5 px-3">
                             {m.mark >= 35 ? (
                               <span className="text-green-600 text-xs font-semibold">Pass</span>
                             ) : (
                               <span className="text-red-600 text-xs font-semibold">Fail</span>
                             )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}

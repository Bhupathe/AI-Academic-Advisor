import { getStudentByApaarId } from '@/lib/students';
import { notFound, redirect } from 'next/navigation';
import AdvisorClient from '@/components/advisor-client';
import { getConversations } from '@/lib/actions';

export default async function AdvisorPage({ params }: { params: Promise<{ apaarId: string }> }) {
  const { apaarId } = await params;
  const student = await getStudentByApaarId(apaarId);

  if (!student) {
    notFound();
  }

  if (!student.consent_given) {
    redirect('/');
  }

  const prevConversations = await getConversations(apaarId);

  return <AdvisorClient student={student} initialConversations={prevConversations} />;
}

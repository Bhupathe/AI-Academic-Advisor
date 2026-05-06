'use client';

import { useState } from 'react';
import { getAIAdvice } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Send, Loader2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import UserMenu from '@/components/user-menu';

export default function AdvisorClient({ student }: { student: any }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    try {
      const response = await getAIAdvice(student.mock_apaar_id, question);
      setAnswer(response);
    } catch (error) {
      console.error(error);
      setAnswer("An error occurred while getting advice. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href={`/dashboard/${student.mock_apaar_id}`} className="flex items-center text-slate-600 hover:text-blue-600 transition-colors">
              <ChevronLeft className="w-5 h-5 mr-1" />
              <span className="font-medium">Back to Dashboard</span>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-slate-900">AI Academic Advisor</span>
              </div>
              <UserMenu name={student.name} apaarId={student.mock_apaar_id} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Student Summary Card */}
        <Card className="border-none shadow-sm ring-1 ring-slate-200 bg-linear-to-r from-blue-50 to-green-50">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-blue-600 font-bold text-xl">
                {student.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{student.name}</h2>
                <p className="text-sm text-slate-600">
                  {student.class_level} • {student.school_name} • {student.credits}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Advisor Interface */}
        <div className="space-y-6">
          <Card className="border-none shadow-lg ring-1 ring-black/5 overflow-hidden">
            <CardHeader className="bg-white border-b border-slate-100">
              <CardTitle className="text-lg">How can I help you today?</CardTitle>
              <CardDescription>Ask about subjects, career paths, or exam strategies.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Textarea
                  placeholder="e.g., Which course should I take after 10th based on my marks? or How can I improve in Mathematics?"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="min-h-[120px] text-lg p-4 border-slate-200 focus:ring-blue-500 rounded-xl resize-none"
                  disabled={loading}
                />
                <Button 
                  type="submit" 
                  disabled={loading || !question.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Consulting My Wisdom...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Get Personalised Advice</span>
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {answer && (
            <Card className="border-none shadow-xl ring-1 ring-blue-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="bg-blue-600/5 border-b border-blue-100">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  <CardTitle className="text-blue-900">Your Personalised Advice</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 prose prose-slate max-w-none prose-p:leading-relaxed prose-headings:text-slate-900 prose-strong:text-blue-700">
                <ReactMarkdown>{answer}</ReactMarkdown>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { getAIAdvice, createConversation, getMessages, getConversations } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Send, Loader2, ChevronLeft, MessageSquare, Plus, History } from 'lucide-react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import UserMenu from '@/components/user-menu';

export default function AdvisorClient({ 
  student
}: { 
  student: any
}) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    const userMsg = { role: 'user', content: question, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    const currentQuestion = question;
    setQuestion('');

    try {
      // Pass the current messages as history (excluding the very last user message just added to state)
      // but it's better to just use the current state 'messages' which already has the latest userMsg
      const aiResponse = await getAIAdvice(student.mock_apaar_id, currentQuestion, messages);
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: aiResponse.text, 
        created_at: new Date().toISOString(),
        is_error: !!aiResponse.error
      }]);
    } catch (error) {
      console.error('Submit error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm sorry, I encountered an unexpected error. Please try again in a moment.", 
        created_at: new Date().toISOString(),
        is_error: true
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50/50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shrink-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href={`/dashboard/${student.mock_apaar_id}`} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <ChevronLeft className="w-5 h-5 text-slate-600" />
              </Link>
              <div className="bg-blue-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900">AI Academic Advisor</h1>
                <p className="text-xs text-slate-500">Personalized Mentorship Powered by Gemini</p>
              </div>
            </div>
            <UserMenu name={student.name} apaarId={student.mock_apaar_id} />
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-3xl mx-auto">
          {messages.length === 0 && !loading ? (
            <div className="text-center py-12 space-y-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-600">
                <Sparkles className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-slate-900">Namaste, {student.name}!</h2>
                <p className="text-slate-600 max-w-md mx-auto">
                  I'm your personal academic advisor. Ask me anything about your studies, career paths, or NEP 2020.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                {[
                  "Based on my marks, which career suits me?",
                  "How can I improve in Mathematics?",
                  "What courses should I take after 10th?",
                  "Explain the benefits of NEP 2020."
                ].map((suggestion, i) => (
                  <button 
                    key={i}
                    onClick={() => setQuestion(suggestion)}
                    className="p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-sm transition-all text-sm text-slate-700 font-medium"
                  >
                    "{suggestion}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-24">
              {messages.map((msg, i) => (
                <div 
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] rounded-2xl px-6 py-4 shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : msg.is_error || msg.content.includes("server is currently busy")
                        ? 'bg-red-50 border border-red-100 text-red-800 rounded-bl-none'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none prose prose-slate max-w-none'
                  }`}>
                    {msg.role === 'user' ? (
                      <p className="text-sm md:text-base font-medium">{msg.content}</p>
                    ) : (
                      <div className="text-sm md:text-base leading-relaxed">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 shadow-sm rounded-bl-none flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span className="text-slate-500 text-sm italic">Thinking...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Input Area */}
      <div className="bg-linear-to-t from-slate-50 to-transparent p-4 md:p-8 shrink-0">
        <div className="max-w-3xl mx-auto relative">
          <form onSubmit={handleSubmit} className="relative group">
            <Textarea
              placeholder="Ask your academic mentor anything..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="min-h-[60px] max-h-[200px] w-full text-base p-4 pr-16 bg-white border-slate-200 focus:ring-blue-500 rounded-2xl shadow-lg transition-all resize-none overflow-hidden"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={loading}
            />
            <div className="absolute right-3 bottom-3">
              <Button 
                type="submit" 
                disabled={loading || !question.trim()}
                size="icon"
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-10 w-10 shadow-md transition-all active:scale-95"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </form>
          <p className="text-[10px] text-center text-slate-400 mt-2">
            EduMentor AI can make mistakes. Check important information.
          </p>
        </div>
      </div>
    </div>
  );
}

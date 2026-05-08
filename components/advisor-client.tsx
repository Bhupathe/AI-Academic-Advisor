'use client';

import { useState, useEffect, useRef } from 'react';
import { getAIAdvice, createConversation, getMessages, getConversations, saveFullConversation } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Send, Loader2, ChevronLeft, MessageSquare, Plus, History, LogOut } from 'lucide-react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import UserMenu from '@/components/user-menu';

export default function AdvisorClient({ 
  student,
  initialConversations = []
}: { 
  student: any,
  initialConversations?: any[]
}) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>(initialConversations);
  const [viewingConversationId, setViewingConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Track if current conversation needs saving
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Save conversation when leaving or navigating
  useEffect(() => {
    const handleBeforeUnload = async () => {
      if (messagesRef.current.length > 0 && !viewingConversationId) {
        // This is tricky with async in beforeunload, but we can try
        // Many browsers restrict async in beforeunload. 
        // A better way is to save as we go OR save on unmount if it's client-side navigation.
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // Save on component unmount (client side navigation)
      if (messagesRef.current.length > 0 && !viewingConversationId) {
        saveFullConversation(student.mock_apaar_id, messagesRef.current)
          .catch(err => console.error("Failed to save conversation on unmount:", err));
      }
    };
  }, [student.mock_apaar_id, viewingConversationId]);

  const handleSelectConversation = async (convId: string) => {
    setLoading(true);
    setViewingConversationId(convId);
    try {
      const msgs = await getMessages(convId);
      setMessages(msgs);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = async () => {
    // If there's a current conversation, save it before clearing
    if (messages.length > 0 && !viewingConversationId) {
      try {
        await saveFullConversation(student.mock_apaar_id, messages);
        // Refresh conversations list
        const updated = await getConversations(student.mock_apaar_id);
        setConversations(updated);
      } catch (err) {
        console.error("Error saving before new chat:", err);
      }
    }
    
    setMessages([]);
    setViewingConversationId(null);
    setQuestion('');
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || viewingConversationId) return;

    setLoading(true);
    const userMsg = { role: 'user', content: question, created_at: new Date().toISOString() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    const currentQuestion = question;
    setQuestion('');

    try {
      const aiResponse = await getAIAdvice(student.mock_apaar_id, currentQuestion, messages);
      
      const assistantMsg = { 
        role: 'assistant', 
        content: aiResponse.text, 
        created_at: new Date().toISOString(),
        is_error: !!aiResponse.error
      };
      setMessages(prev => [...prev, assistantMsg]);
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
    <div className="flex h-screen bg-slate-50/50 overflow-hidden">
      {/* Sidebar for History */}
      <aside className={`${isSidebarOpen ? 'w-80' : 'w-0'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col overflow-hidden shrink-0`}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="font-bold text-slate-800 flex items-center">
            <History className="w-4 h-4 mr-2 text-blue-600" />
            History
          </h2>
          <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="md:hidden">
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="p-4">
          <Button 
            onClick={startNewChat}
            className="w-full justify-start bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100 shadow-none mb-4"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          {conversations.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-10">No past conversations</p>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => handleSelectConversation(conv.id)}
                className={`w-full text-left px-3 py-3 rounded-lg text-sm transition-all truncate hover:bg-slate-100 ${
                  viewingConversationId === conv.id ? 'bg-slate-100 border-l-4 border-blue-600 font-medium text-slate-900' : 'text-slate-600'
                }`}
              >
                <div className="flex items-center">
                  <MessageSquare className="w-3.5 h-3.5 mr-2 shrink-0 opacity-60" />
                  <span className="truncate">{conv.title}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1 ml-5.5">
                  {new Date(conv.created_at).toLocaleDateString()}
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 shrink-0">
          <div className="px-4 md:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {!isSidebarOpen && (
                <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(true)} className="mr-2">
                  <History className="w-5 h-5 text-slate-600" />
                </Button>
              )}
              <Link href={`/dashboard/${student.mock_apaar_id}`} className="p-2 hover:bg-slate-100 rounded-full transition-colors hidden sm:block">
                <ChevronLeft className="w-5 h-5 text-slate-600" />
              </Link>
              <div className="bg-blue-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 text-sm md:text-base">AI Academic Advisor</h1>
                <p className="text-[10px] md:text-xs text-slate-500">
                  {viewingConversationId ? 'Archive Mode (Read Only)' : 'Personalized Mentorship Powered by Gemini'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {viewingConversationId && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={startNewChat}
                  className="hidden md:flex text-slate-600 border-slate-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Chat
                </Button>
              )}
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
                {!viewingConversationId && (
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
                )}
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
                        : msg.is_error || msg.content?.includes("server is currently busy")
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
        {!viewingConversationId && (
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
        )}
        
        {viewingConversationId && (
          <div className="p-4 bg-slate-100/80 border-t border-slate-200 backdrop-blur-sm sticky bottom-0 text-center">
            <p className="text-xs font-medium text-slate-500 mb-2">You are viewing a past conversation. To ask new questions, start a new chat.</p>
            <Button 
              size="sm" 
              onClick={startNewChat}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Start New Chat
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

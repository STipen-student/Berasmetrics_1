import React, { useState } from 'react';
import { MessageCircle, X, Send, Check } from 'lucide-react';
import Markdown from 'react-markdown';
import { useLocation } from 'react-router';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: string, text: string }[]>([
    { role: 'model', text: 'Halo! Saya asisten AI untuk materi diferensial laju harga beras. Ada yang bisa saya bantu?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  if (location.pathname === '/asesmen') {
    return null;
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      });

      if (!res.ok) throw new Error("Gagal mengambil respon");
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'model', text: data.text }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "Maaf, terjadi kesalahan terhubung dengan server AI." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-blue-900 text-white rounded-full flex justify-center items-center shadow-md hover:bg-blue-800 hover:scale-105 transition-all z-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-900"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 sm:w-96 bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col z-50 overflow-hidden" style={{ height: '500px' }}>
          {/* Header */}
          <div className="bg-white border-b border-slate-200 p-4 flex justify-between items-center z-10">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">Asisten AI</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages List */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 text-xs leading-relaxed ${msg.role === 'user' ? 'bg-blue-900 text-white rounded shadow-sm' : 'bg-white border border-slate-200 text-slate-700 rounded shadow-sm'}`}>
                   {msg.role === 'model' ? (
                     <div className="markdown-body prose-sm prose-slate max-w-none">
                       <Markdown>{msg.text}</Markdown>
                     </div>
                   ) : (
                     msg.text
                   )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[80%] p-3 text-xs bg-white border border-slate-200 text-slate-500 rounded shadow-sm flex space-x-2 items-center">
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <form className="p-3 bg-white border-t border-slate-200" onSubmit={sendMessage}>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Tanya tentang model..."
                className="flex-1 bg-slate-50 border border-slate-200 text-xs rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button 
                type="submit" 
                disabled={loading || !input.trim()}
                className="w-8 h-8 bg-blue-900 text-white rounded flex justify-center items-center hover:bg-blue-800 disabled:opacity-50 transition-colors flex-shrink-0 shadow-sm"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

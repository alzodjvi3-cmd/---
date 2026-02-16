
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { BudgetLevel, Region, Theme } from '../types';

interface ChatAssistantProps {
  currentBudget: BudgetLevel;
  selectedRegion: Region | null;
  isFullscreen?: boolean;
  theme?: Theme;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ currentBudget, selectedRegion, isFullscreen = false, theme = 'light' }) => {
  const [isOpen, setIsOpen] = useState(isFullscreen);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const regionContext = selectedRegion ? `نحن نتحدث عن منطقة ${selectedRegion.name}.` : 'نحن نتحدث عن السياحة في السعودية بشكل عام.';
      const budgetContext = `ميزانية المستخدم الحالية هي: ${currentBudget}.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `${regionContext} ${budgetContext} السؤال: ${userMsg}`,
        config: {
          systemInstruction: 'أنت مرشد سياحي سعودي خبير وودود. أجب باللغة العربية بأسلوب جذاب ومعلومات دقيقة عن المناطق والمطاعم والفعاليات. اقترح دائماً ما يناسب ميزانية المستخدم الحالية.',
        },
      });

      const botText = response.text || "عذراً، واجهت مشكلة في التفكير. هل يمكنك المحاولة مرة أخرى؟";
      setMessages(prev => [...prev, { role: 'bot', text: botText }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'bot', text: 'عذراً، حدث خطأ أثناء الاتصال بالمرشد الآلي.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen && !isFullscreen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-28 left-6 bg-emerald-600 text-white w-16 h-16 rounded-[1.8rem] flex items-center justify-center shadow-2xl z-50 hover:scale-110 transition-all border-4 border-white dark:border-slate-900"
      >
        <span className="text-3xl">💬</span>
      </button>
    );
  }

  return (
    <div className={isFullscreen ? "flex-1 flex flex-col h-full overflow-hidden" : `fixed bottom-28 left-6 z-50 w-80 h-[550px] shadow-2xl rounded-[2.5rem] flex flex-col border overflow-hidden transition-colors ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-emerald-100'}`}>
      {!isFullscreen && (
        <div className="bg-emerald-600 p-5 text-white flex justify-between items-center shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-xl">🤖</span>
            <span className="font-black text-sm tracking-wider uppercase">AI Guide</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="bg-white/20 p-1 rounded-full">✕</button>
        </div>
      )}

      <div ref={scrollRef} className={`flex-1 overflow-y-auto p-5 space-y-5 transition-colors ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
        {messages.length === 0 && (
          <div className="text-center mt-12 space-y-4">
            <div className="text-5xl animate-bounce">🇸🇦</div>
            <p className="text-xs font-black opacity-40 uppercase tracking-[0.3em]">Welcome to Saudi Arabia</p>
            <p className="text-sm font-bold opacity-60 px-6 leading-relaxed">أهلاً بك! أنا هنا لمساعدتك في تخطيط أروع رحلة سياحية في المملكة.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed ${
              m.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-tr-none shadow-lg' 
                : (theme === 'dark' ? 'bg-slate-800 text-white rounded-tl-none border border-slate-700' : 'bg-white shadow-sm border border-slate-100 rounded-tl-none')
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-1 bg-emerald-600/10 p-4 rounded-3xl rounded-tl-none">
              <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className={`p-5 border-t transition-colors ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className={`flex gap-3 p-1 rounded-2xl border ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اسأل مرشدك..."
            className="flex-1 bg-transparent border-none rounded-xl px-4 py-3 text-xs font-bold focus:ring-0 placeholder:opacity-40"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="bg-emerald-600 text-white w-12 h-12 rounded-xl shadow-xl flex items-center justify-center disabled:opacity-50 hover:scale-105 active:scale-95 transition-all"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;

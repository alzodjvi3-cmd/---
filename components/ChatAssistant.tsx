
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { BudgetLevel, Region } from '../types';

interface ChatAssistantProps {
  currentBudget: BudgetLevel;
  selectedRegion: Region | null;
  isFullscreen?: boolean;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ currentBudget, selectedRegion, isFullscreen = false }) => {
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
        className="fixed bottom-24 left-6 bg-emerald-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl z-50"
      >
        <span className="text-2xl">💬</span>
      </button>
    );
  }

  return (
    <div className={isFullscreen ? "flex-1 flex flex-col h-full overflow-hidden" : "fixed bottom-24 left-6 z-50 bg-white w-80 h-[500px] shadow-2xl rounded-2xl flex flex-col border border-emerald-100 overflow-hidden"}>
      {!isFullscreen && (
        <div className="bg-emerald-600 p-4 text-white flex justify-between items-center">
          <span className="font-bold">مرشدك الذكي</span>
          <button onClick={() => setIsOpen(false)}>✕</button>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-10">
            <p className="text-sm font-bold">مرحباً! كيف يمكنني مساعدتك في رحلتك؟ 🇸🇦</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
              m.role === 'user' ? 'bg-emerald-600 text-white rounded-tl-none' : 'bg-white shadow-sm border border-slate-100 rounded-tr-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-200 animate-pulse w-16 h-8 rounded-full"></div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اسأل مرشدك..."
            className="flex-1 bg-slate-100 border-none rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="bg-emerald-600 text-white p-3 rounded-full shadow-lg disabled:opacity-50"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;

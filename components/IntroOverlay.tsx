
import React, { useState, useEffect } from 'react';

const IntroOverlay: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (step < 2) setStep(step + 1);
    }, 4000);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center text-white overflow-hidden">
      {step === 0 && (
        <div className="text-center animate-in fade-in zoom-in duration-1000">
          <div className="text-8xl mb-6">🇸🇦</div>
          <h1 className="text-4xl md:text-6xl font-black mb-4">اكتشف السعودية</h1>
          <p className="text-emerald-400 text-xl font-bold tracking-widest">روح السعودية تناديك</p>
        </div>
      )}

      {step === 1 && (
        <div className="text-center max-w-2xl px-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 text-4xl shadow-2xl border-4 border-white">👨‍💻</div>
          <h2 className="text-3xl font-black mb-4">كلمة المبرمج</h2>
          <p className="text-xl leading-relaxed opacity-90">
            أنا <span className="text-emerald-400 font-bold">محمد عبدالرحمن الزايدي</span>، طالب شغوف بالبرمجة. 
            قمت بتطوير هذا التطبيق ليكون رفيقك الأول في استكشاف جمال وتنوع مملكتنا الغالية بذكاء وسهولة.
          </p>
        </div>
      )}

      {step === 2 && (
        <div className="relative w-full h-full flex flex-col items-center justify-center animate-in fade-in duration-1000">
           <div className="absolute inset-0 opacity-40">
             <img src="https://images.unsplash.com/photo-1551041777-ed071d335f0b?auto=format&fit=crop&q=80&w=1920" className="w-full h-full object-cover" alt="Background" />
           </div>
           <div className="relative z-10 text-center px-6">
             <h3 className="text-5xl font-black mb-8">هل أنت مستعد للمغامرة؟</h3>
             <button 
               onClick={onFinish}
               className="bg-emerald-600 hover:bg-emerald-500 text-white px-12 py-5 rounded-full text-2xl font-black transition-all hover:scale-105 shadow-2xl"
             >
               ابدأ الرحلة الآن
             </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default IntroOverlay;


import React from 'react';
import { BudgetLevel, Language, User, Theme } from '../types';

interface HeaderProps {
  currentBudget: BudgetLevel;
  setBudget: (b: BudgetLevel) => void;
  onHomeClick: () => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  user: User | null;
  onAuthClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentBudget, setBudget, onHomeClick, lang, setLang, theme, setTheme, user, onAuthClick }) => {
  return (
    <header className={`sticky top-0 z-50 backdrop-blur-2xl border-b transition-all duration-500 ${theme === 'dark' ? 'bg-slate-950/80 border-slate-800 shadow-2xl' : 'bg-white/80 border-slate-100 shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex items-center justify-between w-full md:w-auto gap-8">
          <div onClick={onHomeClick} className="flex items-center gap-4 cursor-pointer group">
            <div className="w-14 h-14 bg-emerald-600 rounded-[1.5rem] flex items-center justify-center text-3xl shadow-xl shadow-emerald-600/30 group-hover:rotate-12 transition-all duration-500">🇸🇦</div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black bg-gradient-to-r from-emerald-400 via-emerald-600 to-emerald-500 bg-clip-text text-transparent">اكتشف السعودية</h1>
              <span className="text-[9px] font-black tracking-[0.4em] opacity-40 uppercase">Spirit of Saudi</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all border-2 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-yellow-400' : 'bg-slate-50 border-white text-slate-600 shadow-lg'}`}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button 
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className={`px-5 py-3 rounded-2xl font-black text-[10px] transition-all border-2 uppercase tracking-[0.2em] ${theme === 'dark' ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-slate-50 border-white hover:bg-slate-100 shadow-lg'}`}
            >
              {lang === 'ar' ? 'EN' : 'AR'}
            </button>
          </div>
        </div>

        <div className={`flex p-1.5 rounded-[2rem] shadow-inner border-2 transition-all ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-100/50 border-white'}`}>
          {[
            { id: BudgetLevel.ECONOMIC, label: '💰', text: 'اقتصادي' },
            { id: BudgetLevel.DELUXE, label: '🌟', text: 'ديلوكس' },
            { id: BudgetLevel.LUXURY, label: '👑', text: 'فاخر' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setBudget(item.id)}
              className={`px-8 py-3 rounded-[1.5rem] text-[11px] font-black transition-all flex items-center gap-2.5 ${
                currentBudget === item.id 
                  ? `bg-emerald-600 text-white shadow-2xl shadow-emerald-600/40 scale-105 border border-emerald-500` 
                  : 'text-slate-400 hover:text-emerald-500 opacity-60'
              }`}
            >
              <span className="text-base">{item.label}</span>
              <span className="hidden sm:inline">{lang === 'ar' ? item.text : item.id}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;

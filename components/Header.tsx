
import React from 'react';
import { BudgetLevel, Language, User } from '../types';

interface HeaderProps {
  currentBudget: BudgetLevel;
  setBudget: (b: BudgetLevel) => void;
  onHomeClick: () => void;
  lang: Language;
  setLang: (l: Language) => void;
  user: User | null;
  onAuthClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentBudget, setBudget, onHomeClick, lang, setLang, user, onAuthClick }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div onClick={onHomeClick} className="flex items-center gap-2 cursor-pointer group">
            <span className="text-3xl bg-emerald-600 p-2 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">🇸🇦</span>
            <h1 className="text-2xl font-black bg-gradient-to-l from-emerald-800 to-emerald-600 bg-clip-text text-transparent">اكتشف السعودية</h1>
          </div>
          
          <button 
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="bg-slate-100 px-4 py-2 rounded-full font-bold text-sm hover:bg-slate-200 transition-all border border-slate-200"
          >
            {lang === 'ar' ? 'English 🇺🇸' : 'العربية 🇸🇦'}
          </button>
        </div>

        <div className="flex bg-slate-100 p-1.5 rounded-full shadow-inner border border-slate-200">
          {[
            { id: BudgetLevel.ECONOMIC, label: '💰' },
            { id: BudgetLevel.DELUXE, label: '🌟' },
            { id: BudgetLevel.LUXURY, label: '👑' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setBudget(item.id)}
              className={`px-5 py-2 rounded-full text-sm font-black transition-all ${
                currentBudget === item.id 
                  ? `bg-white shadow-md scale-105 text-emerald-600` 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {user?.isLoggedIn ? (
            <div className="flex items-center gap-3 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100">
              <span className="text-xs font-bold text-emerald-700">{user.email}</span>
              <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-bold">U</div>
            </div>
          ) : (
            <button 
              onClick={onAuthClick}
              className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black hover:bg-emerald-600 transition-all shadow-xl active:scale-95"
            >
              {lang === 'ar' ? 'دخول / تسجيل' : 'Login / Signup'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

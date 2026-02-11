
import React, { useState } from 'react';
import { auth } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification 
} from 'firebase/auth';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (email: string) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess }) => {
  const [step, setStep] = useState<'login' | 'register' | 'success'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (step === 'login') {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        onSuccess(userCred.user.email || '');
      } else if (step === 'register') {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        // Simulation of verification for UI flow
        setStep('success');
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message || 'حدث خطأ ما، يرجى المحاولة لاحقاً');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="bg-emerald-600 p-10 text-white text-center">
          <h3 className="text-3xl font-black mb-2">
            {step === 'login' ? 'مرحباً بعودتك' : step === 'register' ? 'رحلة جديدة تبدأ' : 'تم بنجاح!'}
          </h3>
          <p className="opacity-80">
            {step === 'login' ? 'سجل دخولك لمتابعة مغامرتك' : step === 'register' ? 'انضم إلينا واكتشف جمال المملكة' : 'أهلاً بك في عائلتنا السياحية'}
          </p>
        </div>

        {step !== 'success' ? (
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-bold border border-red-100 animate-shake">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 px-2">البريد الإلكتروني</label>
              <input 
                type="email" 
                required
                placeholder="name@example.com"
                className="w-full px-6 py-4 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500 font-medium transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 px-2">كلمة المرور</label>
              <input 
                type="password" 
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-6 py-4 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500 font-medium transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              disabled={loading}
              className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl hover:bg-emerald-500 transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {loading ? 'جاري المعالجة...' : step === 'login' ? 'دخول' : 'إنشاء حساب'}
            </button>

            <div className="text-center space-y-4">
              {step === 'login' ? (
                <p className="text-sm text-slate-500">
                  ليس لديك حساب؟ <button type="button" onClick={() => setStep('register')} className="text-emerald-600 font-bold hover:underline">سجل الآن</button>
                </p>
              ) : (
                <p className="text-sm text-slate-500">
                  لديك حساب بالفعل؟ <button type="button" onClick={() => setStep('login')} className="text-emerald-600 font-bold hover:underline">سجل دخولك</button>
                </p>
              )}
              <button type="button" onClick={onClose} className="text-slate-400 font-bold text-xs hover:text-slate-600 uppercase tracking-widest">إغلاق النافذة</button>
            </div>
          </form>
        ) : (
          <div className="p-10 text-center space-y-8">
            <div className="text-6xl animate-bounce">🎉</div>
            <p className="text-xl font-bold text-slate-700 leading-relaxed">
              تم إنشاء حسابك بنجاح! يمكنك الآن الاستمتاع بكافة مميزات التطبيق.
            </p>
            <button 
              onClick={() => onSuccess(email)}
              className="w-full bg-emerald-600 text-white font-black py-5 rounded-2xl shadow-xl hover:bg-emerald-500 transition-all"
            >
              دخول للتطبيق
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;

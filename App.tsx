
import React, { useState, useMemo, useEffect } from 'react';
import { BudgetLevel, Category, Region, Place, Language, User } from './types';
import { regions as initialRegions, places as initialPlaces } from './data';
import Header from './components/Header';
import PlaceCard from './components/PlaceCard';
import ChatAssistant from './components/ChatAssistant';
import IntroOverlay from './components/IntroOverlay';
import AuthModal from './components/AuthModal';
import { db, auth } from './firebase';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [lang, setLang] = useState<Language>('ar');
  const [budget, setBudget] = useState<BudgetLevel>(BudgetLevel.ECONOMIC);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>(Category.SIGHTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'home' | 'explore' | 'chat' | 'profile'>('home');
  
  const [regions, setRegions] = useState<Region[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);

  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);

  useEffect(() => {
    const syncData = async () => {
      try {
        const regionsCol = collection(db, 'regions');
        const placesCol = collection(db, 'places');
        
        let regionsSnap = await getDocs(regionsCol);
        let placesSnap = await getDocs(placesCol);

        // Seed data if collection is empty
        if (regionsSnap.empty) {
          for (const r of initialRegions) {
            await setDoc(doc(db, 'regions', r.id), r);
          }
          regionsSnap = await getDocs(regionsCol);
        }

        if (placesSnap.empty) {
          for (const p of initialPlaces) {
            await setDoc(doc(db, 'places', p.id), p);
          }
          placesSnap = await getDocs(placesCol);
        }

        setRegions(regionsSnap.docs.map(d => d.data() as Region));
        setPlaces(placesSnap.docs.map(d => d.data() as Place));
      } catch (err) {
        console.error("Firestore sync error:", err);
      } finally {
        setLoading(false);
      }
    };

    syncData();

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({ email: firebaseUser.email || '', isLoggedIn: true });
      } else {
        setUser(null);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setActiveTab('home');
  };

  const selectedRegion = useMemo(() => 
    regions.find(r => r.id === selectedRegionId) || null,
    [selectedRegionId, regions]
  );

  const filteredPlaces = useMemo(() => {
    return places.filter(p => {
      const matchesRegion = selectedRegionId ? p.location.includes(selectedRegion?.name || '') : true;
      const matchesBudget = p.budget === budget;
      const matchesCategory = p.category === activeCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesRegion && matchesBudget && matchesCategory && matchesSearch;
    });
  }, [budget, selectedRegionId, activeCategory, searchQuery, selectedRegion, places]);

  if (showIntro) return <IntroOverlay onFinish={() => setShowIntro(false)} />;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-bold text-emerald-800 animate-pulse">{t('جاري مزامنة بيانات المملكة...', 'Syncing Saudi data...')}</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col overflow-x-hidden pb-24 ${lang === 'en' ? 'ltr' : 'rtl'}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Header 
        currentBudget={budget} 
        setBudget={setBudget} 
        onHomeClick={() => { setSelectedRegionId(null); setActiveTab('home'); }}
        lang={lang}
        setLang={setLang}
        user={user}
        onAuthClick={() => setShowAuth(true)}
      />

      <main className="flex-1 p-4 max-w-lg mx-auto w-full">
        {activeTab === 'home' && !selectedRegionId && (
          <div className="animate-in fade-in duration-500">
            <div className="relative h-48 rounded-[2rem] overflow-hidden mb-8 shadow-xl">
              <img src="https://images.unsplash.com/photo-1551041777-ed071d335f0b?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover brightness-50" />
              <div className="absolute inset-0 flex flex-col justify-center items-center text-white p-6 text-center">
                <h2 className="text-3xl font-black mb-2">{t('روح السعودية تناديك', 'Saudi Spirit Calls You')}</h2>
                <p className="text-sm opacity-80">{t('اكتشف أجمل الوجهات السياحية', 'Discover the most beautiful destinations')}</p>
              </div>
            </div>

            <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-100 mb-8">
              <input 
                type="text" 
                placeholder={t('أين تريد الذهاب؟', 'Where to go?')}
                className="flex-1 px-4 py-3 bg-transparent focus:outline-none font-bold"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="bg-emerald-600 text-white p-3 rounded-xl">🔍</button>
            </div>

            <h3 className="text-xl font-black mb-4 flex items-center justify-between">
              {t('أبرز المناطق', 'Top Regions')}
              <span className="text-xs text-emerald-600 font-bold cursor-pointer" onClick={() => setActiveTab('explore')}>{t('عرض الكل', 'View All')}</span>
            </h3>
            <div className="space-y-4">
              {regions.slice(0, 5).map(region => (
                <button 
                  key={region.id} 
                  onClick={() => { setSelectedRegionId(region.id); setActiveTab('explore'); }}
                  className="w-full flex items-center gap-4 bg-white p-3 rounded-[1.5rem] shadow-sm border border-slate-100 hover:border-emerald-200 transition-all text-right"
                >
                  <img src={region.image} className="w-16 h-16 rounded-2xl object-cover" alt="" />
                  <div className="flex-1">
                    <h4 className="font-black text-slate-800">{lang === 'ar' ? region.name : region.nameEn}</h4>
                    <p className="text-xs text-slate-400 line-clamp-1">{lang === 'ar' ? region.description : region.descriptionEn}</p>
                  </div>
                  <span className="text-slate-300">←</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB: EXPLORE */}
        {(activeTab === 'explore' || selectedRegionId) && (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            {selectedRegion ? (
              <>
                <div className="relative h-64 rounded-[2.5rem] overflow-hidden mb-6 shadow-2xl">
                  <img src={selectedRegion.image} className="w-full h-full object-cover" alt="" />
                  <button 
                    onClick={() => setSelectedRegionId(null)}
                    className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white w-10 h-10 rounded-full flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
                <h2 className="text-3xl font-black mb-2">{lang === 'ar' ? selectedRegion.name : selectedRegion.nameEn}</h2>
                <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                  {lang === 'ar' ? selectedRegion.description : selectedRegion.descriptionEn}
                </p>

                <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                  {[Category.SIGHTS, Category.RESTAURANTS, Category.ENTERTAINMENT, Category.HOTELS].map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`whitespace-nowrap px-6 py-2 rounded-full font-bold text-sm transition-all ${
                        activeCategory === cat ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-4 mt-4">
                  {filteredPlaces.map(place => <PlaceCard key={place.id} place={place} />)}
                  {filteredPlaces.length === 0 && (
                    <div className="py-20 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                      <p className="text-slate-400">{t('لا توجد نتائج لهذه الميزانية', 'No results for this budget')}</p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <h3 className="text-2xl font-black mb-6">{t('استكشف حسب المنطقة', 'Explore by Region')}</h3>
                <div className="grid grid-cols-2 gap-4">
                  {regions.map(region => (
                    <button key={region.id} onClick={() => setSelectedRegionId(region.id)} className="relative h-40 rounded-3xl overflow-hidden group shadow-md">
                      <img src={region.image} className="w-full h-full object-cover group-hover:scale-110 transition-all" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center p-2 text-center">
                        <span className="text-white font-black text-lg">{lang === 'ar' ? region.name : region.nameEn}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: PROFILE */}
        {activeTab === 'profile' && (
          <div className="animate-in fade-in duration-500">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 text-center mb-6">
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl shadow-inner">👤</div>
              <h3 className="text-2xl font-black">{user?.isLoggedIn ? user.email : t('زائر', 'Guest')}</h3>
              {user?.isLoggedIn ? (
                <button onClick={handleLogout} className="mt-4 bg-red-50 text-red-600 px-8 py-2 rounded-full font-bold hover:bg-red-100 transition-colors">
                  {t('تسجيل خروج', 'Logout')}
                </button>
              ) : (
                <button onClick={() => setShowAuth(true)} className="mt-4 bg-emerald-600 text-white px-8 py-2 rounded-full font-bold shadow-lg">
                  {t('تسجيل دخول', 'Login')}
                </button>
              )}
            </div>

            <div className="bg-emerald-950 text-white rounded-[2.5rem] p-8 shadow-2xl">
              <h4 className="text-xl font-black mb-6 border-b border-white/10 pb-4">{t('الدعم الفني والخدمات', 'Technical Support')}</h4>
              <ul className="space-y-6">
                <li className="flex flex-col gap-1">
                  <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">{t('البريد الإلكتروني', 'Email')}</span>
                  <span className="font-bold break-all select-all">exploresaudiarabia51@gmail.com</span>
                </li>
                <li className="flex flex-col gap-1">
                  <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">{t('واتساب', 'WhatsApp')}</span>
                  <span className="font-bold text-xl select-all">0554445555</span>
                  <span className="text-xs text-amber-400 font-bold italic">({t('مراسلة فقط - يمنع الاتصال', 'Text Only - No Calls')})</span>
                </li>
              </ul>
              <div className="mt-8 pt-8 border-t border-white/10">
                <h5 className="font-bold text-emerald-400 mb-2">{t('كلمة المبرمج', 'Programmer Words')}</h5>
                <p className="text-xs opacity-70 italic leading-relaxed">
                  {t(
                    'أنا محمد عبدالرحمن الزايدي، طالب شغوف بالبرمجة، قمت بتطوير هذا التطبيق لخدمة وطني وتسهيل السياحة فيه.',
                    'I am Mohammed Abdulrahman Al-Zaidi, a student passionate about programming, developed this app to serve my country.'
                  )}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-slate-100 px-6 py-3 flex justify-between items-center z-50 rounded-t-[2.5rem] shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <button onClick={() => { setActiveTab('home'); setSelectedRegionId(null); }} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'home' ? 'text-emerald-600 scale-110 font-black' : 'text-slate-400'}`}>
          <span className="text-2xl">🏠</span>
          <span className="text-[10px]">{t('الرئيسية', 'Home')}</span>
        </button>
        <button onClick={() => { setActiveTab('explore'); setSelectedRegionId(null); }} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'explore' ? 'text-emerald-600 scale-110 font-black' : 'text-slate-400'}`}>
          <span className="text-2xl">🌍</span>
          <span className="text-[10px]">{t('استكشف', 'Explore')}</span>
        </button>
        <button onClick={() => setActiveTab('chat')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'chat' ? 'text-emerald-600 scale-110' : 'text-slate-400'}`}>
          <div className="w-14 h-14 bg-emerald-600 rounded-3xl flex items-center justify-center text-white shadow-xl -translate-y-8 border-4 border-slate-50">
            <span className="text-2xl">💬</span>
          </div>
          <span className="text-[10px] font-black -translate-y-6">{t('المساعد', 'Assistant')}</span>
        </button>
        <button onClick={() => { setActiveTab('profile'); setSelectedRegionId(null); }} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'profile' ? 'text-emerald-600 scale-110 font-black' : 'text-slate-400'}`}>
          <span className="text-2xl">👤</span>
          <span className="text-[10px]">{t('الحساب', 'Profile')}</span>
        </button>
      </nav>

      {/* Overlays */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSuccess={(email) => { setShowAuth(false); }} />}
      {activeTab === 'chat' && (
        <div className="fixed inset-0 z-[60] bg-white animate-in slide-in-from-bottom-full duration-500">
           <div className="h-full flex flex-col">
             <div className="p-4 flex items-center justify-between border-b bg-emerald-600 text-white">
               <h3 className="font-black text-xl">{t('مرشدك الذكي', 'AI Guide')}</h3>
               <button onClick={() => setActiveTab('home')} className="bg-white/20 p-2 rounded-full">✕</button>
             </div>
             <ChatAssistant currentBudget={budget} selectedRegion={selectedRegion} isFullscreen={true} />
           </div>
        </div>
      )}
    </div>
  );
};

export default App;

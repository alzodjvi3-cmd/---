
import React, { useState, useMemo, useEffect } from 'react';
import { BudgetLevel, Category, Region, Place, Language, User, Theme } from './types';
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
  const [theme, setTheme] = useState<Theme>('light');
  const [budget, setBudget] = useState<BudgetLevel>(BudgetLevel.ECONOMIC);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>(Category.SIGHTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'home' | 'explore' | 'chat' | 'profile'>('home');
  const [ignoreBudget, setIgnoreBudget] = useState(false);
  
  const [regions, setRegions] = useState<Region[]>(initialRegions);
  const [places, setPlaces] = useState<Place[]>(initialPlaces);
  const [loading, setLoading] = useState(true);

  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);

  useEffect(() => {
    const syncData = async () => {
      try {
        const regionsCol = collection(db, 'regions');
        const placesCol = collection(db, 'places');
        
        const regionsSnap = await getDocs(regionsCol);
        const placesSnap = await getDocs(placesCol);

        if (!regionsSnap.empty) {
          setRegions(regionsSnap.docs.map(d => d.data() as Region));
        } else {
          for (const r of initialRegions) { await setDoc(doc(db, 'regions', r.id), r); }
        }

        if (!placesSnap.empty) {
          setPlaces(placesSnap.docs.map(d => d.data() as Place));
        } else {
          for (const p of initialPlaces) { await setDoc(doc(db, 'places', p.id), p); }
        }
      } catch (err) {
        console.error("Firestore sync error, using local data:", err);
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
      const matchesRegion = selectedRegionId ? p.regionId === selectedRegionId : true;
      if (!matchesRegion) return false;
      
      const matchesBudget = ignoreBudget ? true : p.budget === budget;
      const matchesCategory = p.category === activeCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesBudget && matchesCategory && matchesSearch;
    });
  }, [budget, selectedRegionId, activeCategory, searchQuery, places, ignoreBudget]);

  // Reset ignore budget filter when changing core filters
  useEffect(() => {
    setIgnoreBudget(false);
  }, [selectedRegionId, activeCategory, budget]);

  if (showIntro) return <IntroOverlay onFinish={() => setShowIntro(false)} />;

  const themeClasses = theme === 'dark' 
    ? 'bg-slate-950 text-white' 
    : 'bg-slate-50 text-slate-900';

  return (
    <div className={`min-h-screen ${themeClasses} transition-colors duration-500 flex flex-col overflow-x-hidden pb-24 ${lang === 'en' ? 'ltr' : 'rtl'}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Header 
        currentBudget={budget} 
        setBudget={setBudget} 
        onHomeClick={() => { setSelectedRegionId(null); setActiveTab('home'); }}
        lang={lang}
        setLang={setLang}
        theme={theme}
        setTheme={setTheme}
        user={user}
        onAuthClick={() => setShowAuth(true)}
      />

      <main className="flex-1 p-4 max-w-lg mx-auto w-full">
        {activeTab === 'home' && !selectedRegionId && (
          <div className="animate-in fade-in duration-700">
            <div className="relative h-64 rounded-[3rem] overflow-hidden mb-10 shadow-2xl group border-4 border-white/10">
              <img src="https://images.unsplash.com/photo-1551041777-ed071d335f0b?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover brightness-[0.4] group-hover:scale-110 transition-transform duration-1000" />
              <div className="absolute inset-0 flex flex-col justify-center items-center text-white p-8 text-center">
                <span className="bg-emerald-600/90 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black mb-4 tracking-widest uppercase border border-white/20 shadow-xl">Vision 2030</span>
                <h2 className="text-4xl font-black mb-3 drop-shadow-lg">{t('روح السعودية تناديك', 'Saudi Spirit Calls You')}</h2>
                <p className="text-sm opacity-90 leading-relaxed max-w-xs">{t('دليلك الشامل لاكتشاف كنوز المملكة العربية السعودية', 'Your guide to discover the Kingdom\'s treasures')}</p>
              </div>
            </div>

            <div className={`flex p-1.5 rounded-[2.5rem] shadow-xl border mb-10 transition-all ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
              <input 
                type="text" 
                placeholder={t('أين تريد الذهاب؟ مثلاً: العلا، أبها...', 'Where to? e.g. AlUla, Abha...')}
                className="flex-1 px-6 py-4 bg-transparent focus:outline-none font-bold placeholder:opacity-30"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="bg-emerald-600 text-white w-14 h-14 rounded-[1.8rem] flex items-center justify-center text-xl shadow-emerald-600/40 shadow-xl active:scale-95 transition-all">🔍</button>
            </div>

            <h3 className="text-2xl font-black mb-6 flex items-center justify-between px-2">
              {t('أبرز المناطق', 'Top Regions')}
              <span className="text-xs text-emerald-600 font-bold cursor-pointer hover:underline bg-emerald-600/10 px-4 py-2 rounded-full" onClick={() => setActiveTab('explore')}>{t('عرض الكل', 'View All')}</span>
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-10">
              {regions.slice(0, 4).map(region => (
                <button 
                  key={region.id} 
                  onClick={() => { setSelectedRegionId(region.id); setActiveTab('explore'); }}
                  className={`group relative h-48 rounded-[2.5rem] overflow-hidden shadow-2xl transition-all border-2 ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-white bg-white'}`}
                >
                  <img src={region.image} className="absolute inset-0 w-full h-full object-cover brightness-[0.5] group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 flex flex-col justify-end p-5 text-right">
                    <span className="text-white font-black text-xl drop-shadow-2xl">{lang === 'ar' ? region.name : region.nameEn}</span>
                    <span className="text-white/60 text-[8px] font-bold uppercase tracking-widest mt-1">Explore Kingdom</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(activeTab === 'explore' || selectedRegionId) && (
          <div className="animate-in slide-in-from-bottom-8 duration-500">
            {selectedRegion ? (
              <>
                <div className="relative h-72 rounded-[3.5rem] overflow-hidden mb-8 shadow-2xl border-4 border-white/10">
                  <img src={selectedRegion.image} className="w-full h-full object-cover" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                  <button 
                    onClick={() => setSelectedRegionId(null)}
                    className="absolute top-6 right-6 bg-white/20 backdrop-blur-xl text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-emerald-600 transition-all shadow-2xl border border-white/20"
                  >
                    ✕
                  </button>
                  <div className="absolute bottom-8 right-8 left-8 text-white">
                    <h2 className="text-4xl font-black mb-2">{lang === 'ar' ? selectedRegion.name : selectedRegion.nameEn}</h2>
                    <p className="text-xs text-white/80 font-medium leading-relaxed line-clamp-2">{lang === 'ar' ? selectedRegion.description : selectedRegion.descriptionEn}</p>
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-6 no-scrollbar">
                  {[Category.SIGHTS, Category.RESTAURANTS, Category.ENTERTAINMENT, Category.HOTELS].map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`whitespace-nowrap px-8 py-3.5 rounded-full font-black text-[11px] transition-all border uppercase tracking-widest ${
                        activeCategory === cat ? 'bg-emerald-600 text-white shadow-emerald-600/30 shadow-xl border-emerald-500' : (theme === 'dark' ? 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 text-slate-600 shadow-sm')
                      }`}
                    >
                      {cat === Category.SIGHTS ? '🏛️ ' : cat === Category.RESTAURANTS ? '🍴 ' : cat === Category.HOTELS ? '🏨 ' : '🎡 '}
                      {lang === 'ar' ? (cat === Category.SIGHTS ? 'معالم' : cat === Category.RESTAURANTS ? 'مطاعم' : cat === Category.HOTELS ? 'فنادق' : 'ترفيه') : cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-8 mt-4">
                  {filteredPlaces.map(place => <PlaceCard key={place.id} place={place} theme={theme} />)}
                  {filteredPlaces.length === 0 && (
                    <div className={`py-20 text-center rounded-[3.5rem] border-4 border-dashed animate-in zoom-in-95 ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-100 bg-white/50'}`}>
                      <div className="text-6xl mb-6 opacity-30">🔍</div>
                      <p className="text-slate-500 font-black text-sm px-10 mb-8 leading-relaxed">
                        {t(`لا يوجد ${activeCategory === Category.SIGHTS ? 'معالم' : activeCategory === Category.HOTELS ? 'فنادق' : activeCategory === Category.RESTAURANTS ? 'مطاعم' : 'ترفيه'} بميزانية ${budget === BudgetLevel.ECONOMIC ? 'اقتصادية' : budget === BudgetLevel.DELUXE ? 'ديلوكس' : 'فاخرة'} في ${selectedRegion.name} حالياً.`, 
                           `No items found in this budget for this category in ${selectedRegion.nameEn}.`)}
                      </p>
                      <div className="flex flex-col gap-3 px-10">
                        <button 
                          onClick={() => setIgnoreBudget(true)}
                          className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs shadow-xl hover:scale-105 transition-all"
                        >
                          {t('عرض كل الميزانيات لهذه الفئة', 'Show all budgets for this category')}
                        </button>
                        <button 
                          onClick={() => { setBudget(BudgetLevel.ECONOMIC); }}
                          className="bg-white text-emerald-600 border border-emerald-600 px-8 py-4 rounded-2xl font-black text-xs hover:bg-emerald-50 transition-all"
                        >
                          {t('الانتقال للميزانية الاقتصادية', 'Switch to Economic Budget')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <h3 className="text-3xl font-black mb-8 px-4 flex items-center gap-3">
                   <span className="w-2 h-10 bg-emerald-600 rounded-full"></span>
                   {t('جميع مناطق المملكة', 'All Regions')}
                </h3>
                <div className="grid grid-cols-1 gap-5">
                  {regions.map(region => (
                    <button 
                      key={region.id} 
                      onClick={() => setSelectedRegionId(region.id)} 
                      className={`group flex items-center gap-5 p-4 rounded-[2.5rem] border-2 transition-all ${theme === 'dark' ? 'bg-slate-900 border-slate-800 hover:border-emerald-600/50 shadow-2xl' : 'bg-white border-slate-50 hover:border-emerald-200 shadow-xl'}`}
                    >
                      <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-xl border-4 border-white/10 flex-shrink-0">
                        <img src={region.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      </div>
                      <div className="flex-1 text-right">
                        <h4 className="font-black text-xl mb-1 group-hover:text-emerald-500 transition-colors">{lang === 'ar' ? region.name : region.nameEn}</h4>
                        <p className="text-[10px] opacity-60 font-medium leading-relaxed line-clamp-2">{lang === 'ar' ? region.description : region.descriptionEn}</p>
                      </div>
                      <div className="w-12 h-12 bg-emerald-600/10 text-emerald-600 rounded-2xl flex items-center justify-center font-bold group-hover:bg-emerald-600 group-hover:text-white transition-all flex-shrink-0">←</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="animate-in fade-in duration-500">
            <div className={`rounded-[3.5rem] p-12 text-center mb-8 border-4 transition-all ${theme === 'dark' ? 'bg-slate-900 border-slate-800 shadow-2xl' : 'bg-white border-white shadow-2xl'}`}>
              <div className="relative inline-block mb-8">
                <div className="w-32 h-32 bg-emerald-600/10 rounded-full flex items-center justify-center text-6xl shadow-inner border-4 border-emerald-600/20">👤</div>
                <div className="absolute bottom-0 right-0 w-8 h-8 bg-emerald-600 rounded-full border-4 border-white dark:border-slate-900"></div>
              </div>
              <h3 className="text-2xl font-black mb-2">{user?.isLoggedIn ? user.email : t('ضيفنا العزيز', 'Dear Guest')}</h3>
              {user?.isLoggedIn ? (
                <button onClick={handleLogout} className="bg-red-500/10 text-red-500 px-12 py-4 rounded-2xl font-black hover:bg-red-500 hover:text-white transition-all shadow-lg">
                  {t('تسجيل خروج', 'Logout')}
                </button>
              ) : (
                <button onClick={() => setShowAuth(true)} className="bg-emerald-600 text-white px-14 py-5 rounded-[2rem] font-black shadow-2xl shadow-emerald-600/40 hover:scale-105 active:scale-95 transition-all">
                  {t('تسجيل دخول', 'Login')}
                </button>
              )}
            </div>

            <div className={`bg-slate-900 text-white rounded-[3.5rem] p-12 shadow-2xl relative overflow-hidden border-4 border-emerald-600/20`}>
              <h4 className="text-2xl font-black mb-8 border-b border-white/10 pb-6 flex items-center gap-4">
                <span className="text-3xl">🛡️</span> {t('تواصل مع المبرمج', 'Contact Developer')}
              </h4>
              <ul className="space-y-8 relative z-10">
                <li className="flex flex-col gap-2">
                  <span className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em]">{t('المبرمج', 'Developer')}</span>
                  <span className="font-black text-xl">محمد عبدالرحمن الزايدي</span>
                </li>
                <li className="flex flex-col gap-2">
                  <span className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em]">{t('البريد الإلكتروني', 'Email')}</span>
                  <span className="font-bold text-sm opacity-80">exploresaudiarabia51@gmail.com</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </main>

      <nav className={`fixed bottom-0 left-0 right-0 backdrop-blur-2xl border-t px-8 py-5 flex justify-between items-center z-50 rounded-t-[4rem] shadow-[0_-25px_60px_rgba(0,0,0,0.1)] transition-all ${theme === 'dark' ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-100'}`}>
        <button onClick={() => { setActiveTab('home'); setSelectedRegionId(null); }} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'home' ? 'text-emerald-600 scale-110 font-black' : 'text-slate-400 opacity-60 hover:opacity-100'}`}>
          <span className="text-2xl">🏠</span>
          <span className="text-[9px] font-black uppercase tracking-widest">{t('الرئيسية', 'Home')}</span>
        </button>
        <button onClick={() => { setActiveTab('explore'); setSelectedRegionId(null); }} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'explore' ? 'text-emerald-600 scale-110 font-black' : 'text-slate-400 opacity-60 hover:opacity-100'}`}>
          <span className="text-2xl">🌍</span>
          <span className="text-[9px] font-black uppercase tracking-widest">{t('المناطق', 'Regions')}</span>
        </button>
        <button onClick={() => setActiveTab('chat')} className="flex flex-col items-center">
          <div className="w-16 h-16 bg-emerald-600 rounded-[2.2rem] flex items-center justify-center text-white shadow-2xl shadow-emerald-600/40 -translate-y-12 border-[8px] transition-all hover:scale-110 active:scale-90 border-slate-50 dark:border-slate-950">
            <span className="text-3xl">💬</span>
          </div>
        </button>
        <button onClick={() => { setActiveTab('profile'); setSelectedRegionId(null); }} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'profile' ? 'text-emerald-600 scale-110 font-black' : 'text-slate-400 opacity-60 hover:opacity-100'}`}>
          <span className="text-2xl">👤</span>
          <span className="text-[9px] font-black uppercase tracking-widest">{t('حسابي', 'Account')}</span>
        </button>
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSuccess={() => setShowAuth(false)} />}
      {activeTab === 'chat' && (
        <div className={`fixed inset-0 z-[100] animate-in slide-in-from-bottom-full duration-500 ${theme === 'dark' ? 'bg-slate-950' : 'bg-white'}`}>
           <div className="h-full flex flex-col">
             <div className="p-6 flex items-center justify-between border-b bg-emerald-600 text-white shadow-xl">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner">🤖</div>
                 <div>
                   <h3 className="font-black text-xl">{t('مرشدك الذكي', 'AI Guide')}</h3>
                 </div>
               </div>
               <button onClick={() => setActiveTab('home')} className="bg-white/20 w-12 h-12 rounded-full flex items-center justify-center font-black hover:bg-white/30 transition-all shadow-lg">✕</button>
             </div>
             <ChatAssistant currentBudget={budget} selectedRegion={selectedRegion} isFullscreen={true} theme={theme} />
           </div>
        </div>
      )}
    </div>
  );
};

export default App;

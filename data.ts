
import { BudgetLevel, Category, Place, Region } from './types';

export const regions: Region[] = [
  { 
    id: 'riyadh', 
    name: 'الرياض', 
    nameEn: 'Riyadh', 
    description: 'قلب المملكة النابض وعاصمتها التاريخية والحديثة، حيث تلتقي ناطحات السحاب بالعراقة.', 
    descriptionEn: 'The beating heart of the Kingdom, its historical and modern capital.',
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563cc4c?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 24.7136, lng: 46.6753 } 
  },
  { 
    id: 'jeddah', 
    name: 'جدة', 
    nameEn: 'Jeddah', 
    description: 'عروس البحر الأحمر وبوابة مكة المكرمة، تشتهر بكورنيشها الساحر ومنطقتها التاريخية.', 
    descriptionEn: 'The Bride of the Red Sea and the gateway to Makkah.',
    image: 'https://images.unsplash.com/photo-1594911776323-968603780a9d?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 21.5433, lng: 39.1728 } 
  },
  { 
    id: 'alula', 
    name: 'العلا', 
    nameEn: 'AlUla', 
    description: 'متحف مفتوح وتاريخ يمتد لآلاف السنين، موطن صخرة الفيل والمناظر الطبيعية الخلابة.', 
    descriptionEn: 'An open museum with history spanning thousands of years.',
    image: 'https://images.unsplash.com/photo-1614531341773-3bff8b7cb3fc?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 26.6200, lng: 37.9200 } 
  },
  { 
    id: 'tabuk', 
    name: 'تبوك', 
    nameEn: 'Tabuk', 
    description: 'بوابة الشمال، حيث الجبال المغطاة بالثلوج شتاءً والشواطئ الفيروزية صيفاً في نيوم.', 
    descriptionEn: 'The gateway to the North, featuring snow-capped mountains and turquoise beaches.',
    image: 'https://images.unsplash.com/photo-1634994262168-96f306894098?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 28.3835, lng: 36.5662 },
    isHiddenGem: true
  },
  { 
    id: 'asir', 
    name: 'عسير (أبها)', 
    nameEn: 'Asir (Abha)', 
    description: 'مدينة الضباب وعاصمة السياحة، تتميز بالجاكارندا والقرى التراثية المعلقة.', 
    descriptionEn: 'The city of fog and tourism capital, famous for Jacaranda trees.',
    image: 'https://images.unsplash.com/photo-1634563811804-039c632616f9?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 18.2164, lng: 42.5053 } 
  },
  { 
    id: 'ahsa', 
    name: 'الأحساء', 
    nameEn: 'Al Ahsa', 
    description: 'أكبر واحة نخيل في العالم، تجمع بين التاريخ الزراعي والكهوف الجبلية العجيبة.', 
    descriptionEn: 'The largest palm oasis in the world, combining history and caves.',
    image: 'https://images.unsplash.com/photo-1590494326577-44026601f057?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 25.3833, lng: 49.5833 },
    isHiddenGem: true
  },
  { 
    id: 'jazan', 
    name: 'جازان', 
    nameEn: 'Jazan', 
    description: 'لؤلؤة الجنوب وبوابة جزر فرسان، غنية بالثقافة والمدرجات الزراعية المذهلة.', 
    descriptionEn: 'The pearl of the South and gateway to Farasan Islands.',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 16.8892, lng: 42.5511 },
    isHiddenGem: true
  },
  { 
    id: 'makkah', 
    name: 'مكة المكرمة', 
    nameEn: 'Makkah', 
    description: 'أطهر بقاع الأرض ووجهة المسلمين من كل أنحاء العالم.', 
    descriptionEn: 'The holiest site in Islam and destination for Muslims worldwide.',
    image: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 21.3891, lng: 39.8579 } 
  },
  { 
    id: 'medina', 
    name: 'المدينة المنورة', 
    nameEn: 'Medina', 
    description: 'طيبة الطيبة، مدينة الرسول ﷺ ودار الإيمان والطمأنينة.', 
    descriptionEn: 'The radiant city, home of the Prophet ﷺ.',
    image: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=1200', 
    coordinates: { lat: 24.5247, lng: 39.5692 } 
  }
];

export const places: Place[] = [
  // Sample places for various regions
  { id: 'r1', name: 'برج المملكة', description: 'منصة مشاهدة رائعة ومركز تسوق فاخر.', image: 'https://images.unsplash.com/photo-1582730147924-d92b4db096bc?auto=format&fit=crop&q=80&w=800', category: Category.SIGHTS, budget: BudgetLevel.DELUXE, rating: 4.8, location: 'الرياض' },
  { id: 'r2', name: 'القرية النجدية', description: 'أكل شعبي أصيل في أجواء تراثية.', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=800', category: Category.RESTAURANTS, budget: BudgetLevel.ECONOMIC, rating: 4.7, location: 'الرياض' },
  { id: 'j1', name: 'البلد', description: 'جدة التاريخية المسجلة في اليونسكو.', image: 'https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&q=80&w=800', category: Category.SIGHTS, budget: BudgetLevel.ECONOMIC, rating: 4.9, location: 'جدة' },
  { id: 't1', name: 'وادي الديسة', description: 'عجيبة طبيعية في قلب جبال تبوك.', image: 'https://images.unsplash.com/photo-1634994262168-96f306894098?auto=format&fit=crop&q=80&w=800', category: Category.SIGHTS, budget: BudgetLevel.ECONOMIC, rating: 5.0, location: 'تبوك' }
];

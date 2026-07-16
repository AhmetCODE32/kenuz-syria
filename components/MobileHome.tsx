import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, History, Landmark, Globe, Utensils, Compass, ArrowRight, Play, User, Sun, Moon, Camera, Navigation } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { placesData } from '../data/placesData';
import PlaceWeather from './PlaceWeather';
import HomeWeatherWidget from './HomeWeatherWidget';

const MobileHome: React.FC = () => {
  const { t, language, dir } = useLanguage();
  const { theme } = useTheme();

  const featuredPlaces = useMemo(() => {
    const epochDays = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return [
      placesData[epochDays % placesData.length],
      placesData[(epochDays + 5) % placesData.length],
      placesData[(epochDays + 10) % placesData.length],
      placesData[(epochDays + 15) % placesData.length],
      placesData[(epochDays + 20) % placesData.length],
      placesData[(epochDays + 25) % placesData.length]
    ];
  }, []);

  const historyPlaces = useMemo(() => {
    return placesData.filter(p => p.category === 'History').slice(0, 5);
  }, []);

  const heroPlace = featuredPlaces[0];

  const categories = [
    { id: 'History', title: t.cat_history, icon: History, color: 'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-500 dark:border-orange-500/30' },
    { id: 'Nature', title: t.cat_nature, icon: Globe, color: 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-500 dark:border-green-500/30' },
    { id: 'Museum', title: t.cat_museum, icon: Landmark, color: 'bg-orange-50 text-orange-500 dark:bg-orange-500/20 dark:text-orange-500 dark:border-orange-500/30' },
    { id: 'Restaurant', title: t.cat_restaurant, icon: Utensils, color: 'bg-green-50 text-green-500 dark:bg-green-500/20 dark:text-green-500 dark:border-green-500/30' }
  ];

  return (
    <div className={`min-h-screen bg-[#F8FAF9] dark:bg-stone-950 text-stone-800 dark:text-stone-100 pb-24 font-sans transition-colors duration-300 ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      
      {/* 1. Cinematic Hero Section */}
      <div className="relative h-[65vh] w-full rounded-b-[2.5rem] overflow-hidden shadow-xl dark:shadow-2xl mb-6 bg-green-50 dark:bg-stone-900 transition-colors duration-300 transform-gpu">
        <img 
          src={heroPlace.imageUrl} 
          alt={heroPlace.name} 
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-green-900/50 dark:from-stone-950/60 via-transparent dark:via-stone-950/20 to-stone-950/80 dark:to-stone-950 transition-colors duration-300" />
        
        {/* Top Navbar overlay */}
        <div className="absolute top-0 inset-x-0 p-5 flex justify-between items-center z-20 pt-8">
          <div>
            <p className="text-orange-300 dark:text-orange-400 text-[10px] font-bold uppercase tracking-widest mb-0.5 shadow-sm">
              {language === 'ar' ? 'مرحباً بك في' : language === 'tr' ? 'Hoş Geldin' : 'Welcome to'}
            </p>
            <h1 className="text-2xl font-black tracking-tight text-white drop-shadow-md">
              Kenuz Syria
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <PlaceWeather locationName="Şam" />
          </div>
        </div>

        {/* Hero Content */}
        <div className="absolute bottom-0 inset-x-0 p-6 pb-10 z-20">
          <div className="inline-flex items-center gap-2 bg-orange-500/90 dark:bg-orange-500/20 px-3 py-1.5 rounded-full mb-3 shadow-sm border border-orange-400 dark:border-orange-500/50 transition-colors">
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${theme === 'dark' ? 'bg-orange-400' : 'bg-white'}`} />
            <span className={`text-[10px] font-bold uppercase tracking-widest ${theme === 'dark' ? 'text-orange-400' : 'text-white'}`}>
              {language === 'ar' ? 'اكتشاف اليوم' : language === 'tr' ? 'Günün Keşfi' : 'Discovery of the Day'}
            </span>
          </div>
          <h2 className="text-4xl font-black text-white mb-2 leading-none tracking-tighter drop-shadow-lg">
            {language === 'ar' ? heroPlace.name : (language === 'tr' ? heroPlace.nameTr || heroPlace.name : heroPlace.nameEn || heroPlace.name)}
          </h2>
          <div className="flex items-center gap-1.5 text-sm font-bold mb-6 drop-shadow-md text-green-300 dark:text-green-400">
            <MapPin size={16} className="text-orange-400 dark:text-green-500" />
            {(t.cities as any)[heroPlace.location] || heroPlace.location}
          </div>
          
          <div className="flex gap-3">
            <Link to={`/place/${heroPlace.id}`} className="flex-1 bg-green-600 text-white py-3.5 rounded-2xl font-black text-center shadow-[0_8px_20px_rgba(22,163,74,0.3)] active:scale-95 transition-transform">
              {t.details}
            </Link>
            <Link to="/plan" className="w-14 h-14 bg-orange-500 text-white rounded-2xl flex items-center justify-center shadow-[0_8px_20px_rgba(249,115,22,0.3)] active:scale-95 transition-transform">
              <Compass className="text-white" />
            </Link>
          </div>
        </div>
      </div>

      {/* Floating Search */}
      <div className="px-5 -mt-12 mb-8 relative z-30">
        <Link to="/explore" className="flex items-center gap-4 bg-white dark:bg-stone-900 p-3.5 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.5)] border border-green-50 dark:border-white/10 active:scale-95 transition-all">
          <div className="w-10 h-10 bg-green-50 dark:bg-stone-800 rounded-full flex items-center justify-center text-green-600 dark:text-green-500 border border-transparent dark:border-green-500/20">
            <Search size={18} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-800 dark:text-white mb-0.5">{t.search_placeholder}</p>
            <p className="text-[10px] text-gray-400 dark:text-stone-400 uppercase tracking-wider font-semibold">
               {language === 'ar' ? 'ابحث عن معلم أو مدينة' : language === 'tr' ? 'Şehir veya mekan ara' : 'Search any city or place'}
            </p>
          </div>
        </Link>
      </div>

      <div className="px-5 mb-8">
        <HomeWeatherWidget />
      </div>

      {/* Quick Actions (New Section) */}
      <div className="px-5 mb-10 flex gap-4">
        <div className="flex-1 bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-4 shadow-[0_8px_20px_rgba(22,163,74,0.2)] text-white relative overflow-hidden active:scale-95 transition-transform">
           <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
           <Camera size={24} className="mb-3 opacity-90" />
           <h4 className="font-black text-sm mb-1">{language === 'ar' ? 'التعرف الذكي' : language === 'tr' ? 'Akıllı Tarama' : 'Smart Scan'}</h4>
           <p className="text-[10px] text-white/80 font-medium">{language === 'ar' ? 'امسح الآثار بالكاميرا' : language === 'tr' ? 'Kamerayla Tanı' : 'Scan via Camera'}</p>
        </div>
        <Link to="/explore?mode=map&nearMe=true" className="flex-1 bg-gradient-to-br from-orange-400 to-orange-500 rounded-3xl p-4 shadow-[0_8px_20px_rgba(249,115,22,0.2)] text-white relative overflow-hidden active:scale-95 transition-transform block">
           <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
           <Navigation size={24} className="mb-3 opacity-90" />
           <h4 className="font-black text-sm mb-1">{language === 'ar' ? 'خريطتي' : language === 'tr' ? 'Haritam' : 'My Map'}</h4>
           <p className="text-[10px] text-white/80 font-medium">{language === 'ar' ? 'الأماكن القريبة مني' : language === 'tr' ? 'Yakınımdakiler' : 'Places Near Me'}</p>
        </Link>
      </div>

      {/* 2. Premium Categories */}
      <div className="px-5 mb-10">
        <h3 className="text-xl font-black text-green-900 dark:text-white mb-5 tracking-tight transition-colors">
          {language === 'ar' ? 'استكشف الفئات' : language === 'tr' ? 'Kategoriler' : 'Explore Categories'}
        </h3>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-5 px-5">
          {categories.map((cat, i) => (
            <Link key={i} to={`/explore?category=${cat.id}`} className="group flex flex-col items-center gap-2.5 min-w-[72px]">
              <div className={`w-16 h-16 rounded-[1.25rem] ${cat.color} flex items-center justify-center shadow-sm border border-white dark:border-transparent active:scale-90 transition-all`}>
                <cat.icon size={26} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-green-800 dark:text-stone-400 transition-colors">
                {cat.title}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 3. Horizontal Cards: Featured */}
      <div className="px-5 mb-8">
        <div className="flex justify-between items-end mb-5">
          <h3 className="text-xl font-black text-green-900 dark:text-white tracking-tight transition-colors">
            {language === 'ar' ? 'أماكن لا تفوتها' : language === 'tr' ? 'Mutlaka Görün' : 'Must See'}
          </h3>
          <Link to="/explore" className="text-orange-600 dark:text-orange-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1 bg-orange-50 dark:bg-orange-500/10 dark:border dark:border-orange-500/20 px-3 py-1.5 rounded-full active:scale-95 transition-all">
            {language === 'ar' ? 'عرض الكل' : language === 'tr' ? 'Tümü' : 'See All'}
            <ArrowRight size={12} />
          </Link>
        </div>
        
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 -mx-5 px-5 transform-gpu">
          {featuredPlaces.slice(1).map((place) => {
            const name = place.nameEn && language === 'en' ? place.nameEn : (place.nameTr && language === 'tr' ? place.nameTr : place.name);
            return (
              <Link key={place.id} to={`/place/${place.id}`} className="min-w-[240px] max-w-[240px] bg-white dark:bg-stone-900 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.5)] border border-green-50 dark:border-white/5 active:scale-95 transition-all">
                <div className="relative h-44 bg-green-50 dark:bg-stone-800 transition-colors">
                  <img 
                    src={place.imageUrl} 
                    alt={name} 
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/70 dark:from-stone-950 to-transparent transition-colors" />
                </div>
                <div className="p-4 relative -mt-5 bg-white dark:bg-stone-900 rounded-t-2xl transition-colors">
                  <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center absolute right-4 -top-5 border-4 border-white dark:border-stone-900 shadow-sm transition-colors">
                    <Play size={14} className="text-white fill-current ml-0.5" />
                  </div>
                  <h4 className="font-black text-gray-800 dark:text-white text-[17px] line-clamp-1 mb-1 mt-1 transition-colors">{name}</h4>
                  <div className="flex items-center gap-1 text-gray-500 dark:text-stone-400 text-xs font-semibold transition-colors">
                    <MapPin size={12} className="text-green-600 dark:text-green-500 transition-colors" />
                    {(t.cities as any)[place.location] || place.location}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* 4. Horizontal Cards: History */}
      <div className="px-5 mb-8">
        <div className="flex justify-between items-end mb-5">
          <h3 className="text-xl font-black text-green-900 dark:text-white tracking-tight transition-colors">
            {language === 'ar' ? 'رحلة عبر التاريخ' : language === 'tr' ? 'Tarihe Yolculuk' : 'Historical Journey'}
          </h3>
          <Link to="/explore?category=History" className="text-orange-600 dark:text-orange-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1 bg-orange-50 dark:bg-orange-500/10 dark:border dark:border-orange-500/20 px-3 py-1.5 rounded-full active:scale-95 transition-all">
            {language === 'ar' ? 'عرض الكل' : language === 'tr' ? 'Tümü' : 'See All'}
            <ArrowRight size={12} />
          </Link>
        </div>
        
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 -mx-5 px-5 transform-gpu">
          {historyPlaces.map((place) => {
            const name = place.nameEn && language === 'en' ? place.nameEn : (place.nameTr && language === 'tr' ? place.nameTr : place.name);
            return (
              <Link key={place.id} to={`/place/${place.id}`} className="min-w-[180px] max-w-[180px] bg-white dark:bg-stone-900 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.5)] border border-green-50 dark:border-white/5 active:scale-95 transition-all">
                <div className="relative h-32 bg-green-50 dark:bg-stone-800 transition-colors">
                  <img 
                    src={place.imageUrl} 
                    alt={name} 
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/70 dark:from-stone-950 to-transparent transition-colors" />
                </div>
                <div className="p-4 relative bg-white dark:bg-stone-900 transition-colors flex flex-col justify-between h-24">
                  <h4 className="font-black text-gray-800 dark:text-white text-[15px] line-clamp-2 leading-tight transition-colors">{name}</h4>
                  <div className="flex items-center gap-1 text-gray-500 dark:text-stone-400 text-[10px] font-semibold transition-colors mt-2">
                    <MapPin size={10} className="text-green-600 dark:text-green-500 transition-colors" />
                    {(t.cities as any)[place.location] || place.location}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default MobileHome;

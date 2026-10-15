import React, { useMemo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, MapPin, History, Landmark, Globe, Utensils,
  Compass, ArrowRight, Play, Camera, Navigation, ChevronRight, Eye
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { usePlaces } from '../contexts/PlacesContext';
import { placesData } from '../data/placesData';
import PlaceWeather from './PlaceWeather';
import HomeWeatherWidget from './HomeWeatherWidget';
import FAQSection from './FAQSection';

const MobileHome: React.FC = () => {
  const { t, language, dir } = useLanguage();
  const { theme } = useTheme();
  const { stats, getPlaceViewCount } = usePlaces();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Trigger staggered reveal after first paint
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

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
    return placesData.filter(p => p.category === 'History').slice(0, 6);
  }, []);

  const heroPlace = featuredPlaces[0];

  const categories = [
    {
      id: 'History',
      title: t.cat_history,
      icon: History,
      bg: 'rgba(249,115,22,0.12)',
      iconColor: '#ea580c',
      border: 'rgba(249,115,22,0.2)'
    },
    {
      id: 'Nature',
      title: t.cat_nature,
      icon: Globe,
      bg: 'rgba(22,163,74,0.12)',
      iconColor: '#16a34a',
      border: 'rgba(22,163,74,0.2)'
    },
    {
      id: 'Museum',
      title: t.cat_museum,
      icon: Landmark,
      bg: 'rgba(99,102,241,0.12)',
      iconColor: '#6366f1',
      border: 'rgba(99,102,241,0.2)'
    },
    {
      id: 'Restaurant',
      title: t.cat_restaurant,
      icon: Utensils,
      bg: 'rgba(245,158,11,0.12)',
      iconColor: '#d97706',
      border: 'rgba(245,158,11,0.2)'
    },
  ];

  const sectionStyle = (delay = 0) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? 'translateY(0)' : 'translateY(20px)',
    transition: `opacity 0.5s ease ${delay}ms, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
  });

  const getPlaceName = (place: typeof placesData[0]) => {
    if (language === 'en' && place.nameEn) return place.nameEn;
    if (language === 'tr' && place.nameTr) return place.nameTr;
    return place.name;
  };

  return (
    <div
      className={`min-h-screen bg-[#F4F6F5] dark:bg-stone-950 text-stone-800 dark:text-stone-100 pb-28 font-sans transition-colors duration-300 ${language === 'ar' ? "font-['Cairo']" : ""}`}
      dir={dir}
    >

      {/* ── 1. Cinematic Hero — full safe viewport height ── */}
      <div
        className="relative w-full overflow-hidden shadow-2xl"
        style={{ height: '100svh', maxHeight: 680 }}
      >
        {/* Background image */}
        <img
          src={heroPlace.imageUrl}
          alt={getPlaceName(heroPlace)}
          loading="eager"
          decoding="async"
          // @ts-ignore
          fetchpriority="high"
          width="400"
          height="600"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: 'scale(1.04)' }}
        />

        {/* Gradient layers */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 to-black/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#F4F6F5] dark:from-stone-950 via-transparent to-transparent" style={{ height: '35%', top: 'auto', bottom: 0 }} />

        {/* ── Top bar (safe area aware) ── */}
        <div
          className="absolute top-0 inset-x-0 flex justify-between items-center z-20 px-5"
          style={{ paddingTop: `max(env(safe-area-inset-top, 0px), 20px)`, marginTop: 12 }}
        >
          <div>
            <p className="text-orange-300 text-[10px] font-black uppercase tracking-widest mb-0.5 drop-shadow">
              {language === 'ar' ? 'مرحباً بك في' : language === 'tr' ? 'Hoş Geldin' : 'Welcome to'}
            </p>
            <h1 className="text-2xl font-black tracking-tight text-white drop-shadow-lg">
              Kenuz Syria
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <PlaceWeather locationName="Şam" />
          </div>
        </div>

        {/* ── Hero content ── */}
        <div className="absolute bottom-0 inset-x-0 px-6 pb-10 z-20">
          {/* Discovery badge */}
          <div className="inline-flex items-center gap-2 bg-orange-500 px-3.5 py-1.5 rounded-full mb-4 shadow-lg shadow-orange-500/30">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white">
              {language === 'ar' ? 'اكتشاف اليوم' : language === 'tr' ? 'Günün Keşfi' : 'Discovery of the Day'}
            </span>
          </div>

          <h2 className="text-[2.4rem] font-black text-white mb-2 leading-[1.05] tracking-tight drop-shadow-xl">
            {getPlaceName(heroPlace)}
          </h2>

          <div className="flex items-center gap-1.5 text-sm font-bold mb-6 text-emerald-300 drop-shadow">
            <MapPin size={14} className="text-orange-400" />
            {(t.cities as any)[heroPlace.location] || heroPlace.location}
          </div>

          <div className="flex gap-3">
            <Link
              to={`/place/${heroPlace.id}`}
              className="flex-1 bg-emerald-500 text-white py-4 rounded-2xl font-black text-center text-[15px] shadow-[0_8px_24px_rgba(16,185,129,0.35)] active-press"
            >
              {t.details}
            </Link>
            <Link
              to="/plan"
              className="w-14 h-14 bg-white/15 backdrop-blur-md text-white rounded-2xl flex items-center justify-center border border-white/25 active-press"
            >
              <Compass size={22} />
            </Link>
          </div>
        </div>
      </div>

      {/* ── 2. Floating Search Bar ── */}
      <div className="px-4 -mt-6 mb-7 relative z-30" style={sectionStyle(0)}>
        <Link
          to="/explore"
          className="flex items-center gap-3 bg-white dark:bg-stone-900 px-4 py-3.5 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.10)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-stone-100 dark:border-white/8 active-press"
        >
          <div className="w-9 h-9 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <Search size={16} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-stone-800 dark:text-white truncate">{t.search_placeholder}</p>
            <p className="text-[10px] text-stone-400 dark:text-stone-500 uppercase tracking-wider font-semibold mt-0.5">
              {language === 'ar' ? 'ابحث عن معلم أو مدينة' : language === 'tr' ? 'Şehir veya mekan ara' : 'Search any city or place'}
            </p>
          </div>
          <ChevronRight size={16} className="text-stone-300 dark:text-stone-600 flex-shrink-0 rtl:rotate-180" />
        </Link>
      </div>

      {/* ── 3. Weather Widget ── */}
      <div className="px-4 mb-7" style={sectionStyle(60)}>
        <HomeWeatherWidget />
      </div>

      {/* ── 4. Quick Actions ── */}
      <div className="px-4 mb-8 flex gap-3" style={sectionStyle(100)}>
        {/* Smart Scan */}
        <Link
          to="/lens"
          className="flex-1 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-5 shadow-[0_8px_24px_rgba(16,185,129,0.25)] text-white relative overflow-hidden active-press block"
        >
          <div className="absolute -right-5 -bottom-5 w-24 h-24 bg-white/10 rounded-full" />
          <div className="absolute -right-2 top-3 w-12 h-12 bg-white/5 rounded-full" />
          <Camera size={22} className="mb-3 opacity-95 relative z-10" />
          <h4 className="font-black text-sm mb-0.5 relative z-10">
            {language === 'ar' ? 'التعرف الذكي' : language === 'tr' ? 'Akıllı Tarama' : 'Smart Scan'}
          </h4>
          <p className="text-[10px] text-white/75 font-semibold relative z-10">
            {language === 'ar' ? 'امسح الآثار بالكاميرا' : language === 'tr' ? 'Kamerayla tanı' : 'Scan via camera'}
          </p>
        </Link>

        {/* My Map */}
        <Link
          to="/explore?mode=map&nearMe=true"
          className="flex-1 bg-gradient-to-br from-orange-400 to-orange-600 rounded-3xl p-5 shadow-[0_8px_24px_rgba(249,115,22,0.25)] text-white relative overflow-hidden active-press block"
        >
          <div className="absolute -right-5 -bottom-5 w-24 h-24 bg-white/10 rounded-full" />
          <div className="absolute -right-2 top-3 w-12 h-12 bg-white/5 rounded-full" />
          <Navigation size={22} className="mb-3 opacity-95 relative z-10" />
          <h4 className="font-black text-sm mb-0.5 relative z-10">
            {language === 'ar' ? 'خريطتي' : language === 'tr' ? 'Haritam' : 'My Map'}
          </h4>
          <p className="text-[10px] text-white/75 font-semibold relative z-10">
            {language === 'ar' ? 'الأماكن القريبة مني' : language === 'tr' ? 'Yakınımdakiler' : 'Places near me'}
          </p>
        </Link>
      </div>

      {/* ── 5. Categories ── */}
      <div className="px-4 mb-9" style={sectionStyle(140)}>
        <h3 className="text-[17px] font-black text-stone-900 dark:text-white mb-4 tracking-tight">
          {language === 'ar' ? 'استكشف الفئات' : language === 'tr' ? 'Kategoriler' : 'Explore Categories'}
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/explore?category=${cat.id}`}
              className="flex flex-col items-center gap-2 active-press"
            >
              <div
                className="w-full aspect-square rounded-2xl flex items-center justify-center border"
                style={{ background: cat.bg, borderColor: cat.border }}
              >
                <cat.icon size={24} style={{ color: cat.iconColor }} />
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider text-stone-500 dark:text-stone-400 text-center leading-tight">
                {cat.title}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* ── 6. Must-See Cards ── */}
      <div className="mb-8" style={sectionStyle(180)}>
        <div className="px-4 flex justify-between items-center mb-4">
          <h3 className="text-[17px] font-black text-stone-900 dark:text-white tracking-tight">
            {language === 'ar' ? 'أماكن لا تفوتها' : language === 'tr' ? 'Mutlaka Görün' : 'Must See'}
          </h3>
          <Link
            to="/explore"
            className="flex items-center gap-1 text-orange-500 dark:text-orange-400 text-xs font-black bg-orange-50 dark:bg-orange-500/10 px-3 py-1.5 rounded-full border border-orange-100 dark:border-orange-500/20 active-press"
          >
            {language === 'ar' ? 'الكل' : language === 'tr' ? 'Tümü' : 'See All'}
            <ArrowRight size={11} className="rtl:rotate-180" />
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-3 px-4">
          {featuredPlaces.slice(1).map((place, i) => {
            const name = getPlaceName(place);
            return (
              <Link
                key={place.id}
                to={`/place/${place.id}`}
                className="flex-shrink-0 bg-white dark:bg-stone-900 rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.07)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] border border-stone-100 dark:border-white/5 active-press"
                style={{ width: 'min(60vw, 235px)' }}
              >
                <div className="relative bg-stone-200 dark:bg-stone-800" style={{ height: 155 }}>
                  <img
                    src={place.imageUrl}
                    alt={name}
                    width="235"
                    height="155"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  {/* Play button */}
                  <div className="absolute bottom-3 right-3 w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/40">
                    <Play size={12} className="text-white fill-current ml-0.5" />
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-black text-stone-900 dark:text-white text-[15px] line-clamp-1 mb-1.5">{name}</h4>
                  <div className="flex items-center justify-between gap-1 text-stone-400 dark:text-stone-500 text-xs font-semibold">
                    <div className="flex items-center gap-1 min-w-0">
                      <MapPin size={11} className="text-emerald-500 flex-shrink-0" />
                      <span className="truncate">{(t.cities as any)[place.location] || place.location}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-stone-500 dark:text-stone-400 shrink-0">
                      <Eye size={12} className="text-emerald-500" />
                      <span>{getPlaceViewCount(place.id, place.viewCount).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── 7. Historical Journey ── */}
      <div className="mb-8" style={sectionStyle(220)}>
        <div className="px-4 flex justify-between items-center mb-4">
          <h3 className="text-[17px] font-black text-stone-900 dark:text-white tracking-tight">
            {language === 'ar' ? 'رحلة عبر التاريخ' : language === 'tr' ? 'Tarihe Yolculuk' : 'Historical Journey'}
          </h3>
          <Link
            to="/explore?category=History"
            className="flex items-center gap-1 text-orange-500 dark:text-orange-400 text-xs font-black bg-orange-50 dark:bg-orange-500/10 px-3 py-1.5 rounded-full border border-orange-100 dark:border-orange-500/20 active-press"
          >
            {language === 'ar' ? 'الكل' : language === 'tr' ? 'Tümü' : 'See All'}
            <ArrowRight size={11} className="rtl:rotate-180" />
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-3 px-4">
          {historyPlaces.map((place) => {
            const name = getPlaceName(place);
            return (
              <Link
                key={place.id}
                to={`/place/${place.id}`}
                className="flex-shrink-0 bg-white dark:bg-stone-900 rounded-2xl overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.07)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.4)] border border-stone-100 dark:border-white/5 active-press"
                style={{ width: 'min(44vw, 170px)' }}
              >
                <div className="relative bg-stone-200 dark:bg-stone-800" style={{ height: 110 }}>
                  <img
                    src={place.imageUrl}
                    alt={name}
                    width="170"
                    height="110"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>
                <div className="p-3">
                  <h4 className="font-black text-stone-900 dark:text-white text-[13px] line-clamp-2 leading-tight mb-1">{name}</h4>
                  <div className="flex items-center justify-between text-stone-400 dark:text-stone-500 text-[10px] font-semibold">
                    <div className="flex items-center gap-1 min-w-0">
                      <MapPin size={9} className="text-emerald-500 flex-shrink-0" />
                      <span className="truncate">{(t.cities as any)[place.location] || place.location}</span>
                    </div>
                    <div className="flex items-center gap-0.5 text-stone-500 dark:text-stone-400 shrink-0">
                      <Eye size={10} className="text-emerald-500" />
                      <span>{getPlaceViewCount(place.id, place.viewCount).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Sıkça Sorulan Sorular (Google FAQPage Schema) */}
      <FAQSection />

    </div>
  );
};

export default MobileHome;

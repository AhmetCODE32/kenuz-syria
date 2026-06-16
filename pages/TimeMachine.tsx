import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../contexts/LanguageContext';
import { placesData } from '../data/placesData';
import { Place } from '../types';
import PlaceCard from '../components/PlaceCard';
import { ChevronLeft, ChevronRight, Play, Pause, Clock } from 'lucide-react';

const ERAS = [
  {
    id: 'ancient',
    nameAr: 'العصور القديمة (إيبلا، أوغاريت، ماري)',
    nameEn: 'Ancient Eras (Ebla, Ugarit, Mari)',
    nameTr: 'Antik Çağlar (Ebla, Ugarit, Mari)',
    date: '3000 BC - 333 BC',
    image: '/images/eras/ancient.png',
    keywords: ['ebla', 'mari', 'ugarit', 'aramean', 'إيبلا', 'أوغاريت', 'ماري', 'أرامي', 'كنعاني', 'ancient', 'قديم', 'prehistoric', 'آرام']
  },
  {
    id: 'classical',
    nameAr: 'العصر الكلاسيكي (الروماني والبيزنطي)',
    nameEn: 'Classical Era (Roman & Byzantine)',
    nameTr: 'Klasik Çağ (Roma ve Bizans)',
    date: '333 BC - 636 AD',
    image: '/images/eras/classical.png',
    keywords: ['roman', 'byzantine', 'palmyra', 'bosra', 'روماني', 'بيزنطي', 'تدمر', 'بصرى', 'classical', 'رومان', 'apamea', 'أفاميا']
  },
  {
    id: 'early_islamic',
    nameAr: 'العصور الإسلامية المبكرة (الأموي والعباسي)',
    nameEn: 'Early Islamic (Umayyad & Abbasid)',
    nameTr: 'Erken İslam Dönemi (Emevi ve Abbasi)',
    date: '636 AD - 1099 AD',
    image: '/images/eras/early_islamic.png',
    keywords: ['umayyad', 'abbasid', 'أموي', 'عباسي', 'islamic', 'إسلامي', 'raqqa', 'الرقة']
  },
  {
    id: 'medieval',
    nameAr: 'العصور الوسطى (الصليبي والأيوبي)',
    nameEn: 'Medieval (Crusader & Ayyubid)',
    nameTr: 'Orta Çağ (Haçlı ve Eyyubi)',
    date: '1099 AD - 1516 AD',
    image: '/images/eras/medieval.png',
    keywords: ['crusader', 'ayyubid', 'mamluk', 'صليبي', 'أيوبي', 'مملوكي', 'قلعة', 'castle', 'hosn', 'الحصن', 'صلاح الدين', 'saladin', 'tartous']
  },
  {
    id: 'ottoman',
    nameAr: 'العصر العثماني',
    nameEn: 'Ottoman Era',
    nameTr: 'Osmanlı Dönemi',
    date: '1516 AD - 1918 AD',
    image: '/images/eras/ottoman.png',
    keywords: ['ottoman', 'عثماني', 'سوق', 'souq', 'hamidiyah', 'حميدية', 'khan', 'خان', 'bath', 'حمام', 'قصر', 'palace', 'عظم', 'azem']
  },
  {
    id: 'modern',
    nameAr: 'سوريا الحديثة',
    nameEn: 'Modern Syria',
    nameTr: 'Modern Suriye',
    date: '1918 AD - Present',
    image: '/images/eras/modern.png',
    keywords: ['modern', 'حديث', 'متحف', 'museum', 'وطني', 'national', 'معاصر', 'contemporary', 'شهيد', 'martyr', 'بانوراما']
  }
];

const TimeMachine: React.FC = () => {
  const { language, dir } = useLanguage();
  const [activeEraIndex, setActiveEraIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Auto-play feature
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setActiveEraIndex((prev) => (prev + 1) % ERAS.length);
      }, 5000); // 5 seconds per era
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const activeEra = ERAS[activeEraIndex];

  // Pre-calculate the BEST era for each place so they don't repeat
  const placesWithAssignedEras = useMemo(() => {
    return placesData.map(place => {
      const textToSearch = [
        place.name, place.nameEn, place.nameTr,
        place.description, place.descriptionEn, place.descriptionTr,
        place.culturalHeritage, place.culturalHeritageEn, place.culturalHeritageTr,
        place.architecture, place.architectureEn, place.architectureTr
      ].join(' ').toLowerCase();

      let bestEraId = 'modern'; // Default fallback
      let maxScore = 0;

      ERAS.forEach(era => {
        let score = 0;
        era.keywords.forEach(keyword => {
          const regex = new RegExp(keyword.toLowerCase(), 'g');
          const matches = textToSearch.match(regex);
          if (matches) {
            // Give extra weight if the keyword is in the title
            const titleText = (place.name + ' ' + place.nameEn + ' ' + place.nameTr).toLowerCase();
            const isInTitle = titleText.includes(keyword.toLowerCase());
            score += matches.length + (isInTitle ? 10 : 0);
          }
        });

        if (score > maxScore) {
          maxScore = score;
          bestEraId = era.id;
        }
      });

      return { ...place, assignedEraId: bestEraId };
    });
  }, []);

  // Filter places based on the active era
  const eraPlaces = useMemo(() => {
    return placesWithAssignedEras.filter(place => place.assignedEraId === activeEra.id);
  }, [activeEra, placesWithAssignedEras]);

  const getName = (obj: any) => language === 'ar' ? obj.nameAr : language === 'tr' ? obj.nameTr : obj.nameEn;

  return (
    <div className={`relative min-h-screen bg-black text-white overflow-hidden ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      <Helmet>
        <title>{language === 'tr' ? 'Zaman Makinesi' : language === 'ar' ? 'آلة الزمن' : 'Time Machine'} | Kenuz Syria</title>
      </Helmet>

      {/* Background Images with Crossfade */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeEra.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${activeEra.image}')` }}
          >
            {/* Gradient Overlay for Readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/90"></div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col h-screen max-w-7xl mx-auto px-4 pt-24 pb-32">
        {/* Era Header */}
        <motion.div 
          key={`header-${activeEra.id}`}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-4">
            <Clock size={16} className="text-amber-400" />
            <span className="text-sm font-semibold tracking-wider text-amber-100">{activeEra.date}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-2xl text-transparent bg-clip-text bg-gradient-to-b from-white to-stone-400">
            {getName(activeEra)}
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto text-lg drop-shadow-md">
            {language === 'ar' ? `اكتشف ${eraPlaces.length} معلمًا أثريًا يعود إلى هذا العصر.` :
             language === 'tr' ? `Bu döneme ait ${eraPlaces.length} tarihi eseri keşfedin.` :
             `Discover ${eraPlaces.length} historical landmarks from this era.`}
          </p>
        </motion.div>

        {/* Places Grid Container (Scrollable) */}
        <div className="flex-1 overflow-y-auto no-scrollbar pb-10">
          <motion.div 
            key={`grid-${activeEra.id}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {eraPlaces.slice(0, 12).map((place) => (
              <div key={place.id} className="transform hover:scale-105 transition-transform duration-300">
                <PlaceCard place={place} />
              </div>
            ))}
            {eraPlaces.length === 0 && (
              <div className="col-span-full flex items-center justify-center h-48 text-stone-400 text-lg">
                {language === 'tr' ? 'Bu döneme ait veri bulunamadı.' : language === 'ar' ? 'لم يتم العثور على بيانات لهذا العصر.' : 'No data found for this era.'}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Interactive Bottom Timeline Slider */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black via-black/80 to-transparent pt-12 pb-6 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Controls */}
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={() => setActiveEraIndex((prev) => (prev === 0 ? ERAS.length - 1 : prev - 1))}
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors"
            >
              {dir === 'rtl' ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
            </button>
            
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-amber-600/80 hover:bg-amber-500 backdrop-blur-md text-white font-bold transition-all hover:scale-105 shadow-[0_0_20px_rgba(217,119,6,0.4)]"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              <span>{language === 'tr' ? (isPlaying ? 'Durdur' : 'Zaman Yolculuğunu Başlat') : language === 'ar' ? (isPlaying ? 'إيقاف' : 'بدء السفر عبر الزمن') : (isPlaying ? 'Pause' : 'Start Time Travel')}</span>
            </button>

            <button 
              onClick={() => setActiveEraIndex((prev) => (prev === ERAS.length - 1 ? 0 : prev + 1))}
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors"
            >
              {dir === 'rtl' ? <ChevronLeft size={24} /> : <ChevronRight size={24} />}
            </button>
          </div>

          {/* Timeline Nodes */}
          <div className="relative flex items-center justify-between mt-8">
            {/* The line */}
            <div className="absolute left-0 right-0 h-1 bg-white/20 rounded-full top-1/2 -translate-y-1/2 hidden md:block"></div>
            
            {ERAS.map((era, idx) => {
              const isActive = idx === activeEraIndex;
              return (
                <div 
                  key={era.id}
                  onClick={() => { setActiveEraIndex(idx); setIsPlaying(false); }}
                  className="relative flex flex-col items-center cursor-pointer group z-10 hidden md:flex"
                  style={{ width: `${100 / ERAS.length}%` }}
                >
                  {/* The dot */}
                  <div className={`w-4 h-4 rounded-full transition-all duration-500 ${isActive ? 'bg-amber-500 scale-150 shadow-[0_0_15px_rgba(245,158,11,0.8)]' : 'bg-stone-400 group-hover:bg-white'}`}></div>
                  {/* The label */}
                  <span className={`absolute top-6 text-xs whitespace-nowrap transition-colors duration-300 ${isActive ? 'text-amber-400 font-bold' : 'text-stone-400 group-hover:text-white'}`}>
                    {era.date}
                  </span>
                </div>
              );
            })}
          </div>
          
          {/* Mobile Era Indicators (Dots) */}
          <div className="flex items-center justify-center gap-3 mt-4 md:hidden">
            {ERAS.map((era, idx) => (
              <div 
                key={era.id} 
                onClick={() => { setActiveEraIndex(idx); setIsPlaying(false); }}
                className={`w-2 h-2 rounded-full transition-all ${idx === activeEraIndex ? 'bg-amber-500 w-8' : 'bg-stone-500'}`} 
              />
            ))}
          </div>

        </div>
      </div>

    </div>
  );
};

export default TimeMachine;

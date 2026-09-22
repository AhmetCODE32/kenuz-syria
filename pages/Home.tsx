import React, { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Landmark, Sparkles, History,
  ArrowLeft, ArrowRight, Compass,
  Utensils, Globe, Play, Zap, Shield,
  BookOpen, Star, MapPin, Camera,
  Users, Globe2, Languages, ArrowUpRight
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import MobileHome from '../components/MobileHome';
import HomeWeatherWidget from '../components/HomeWeatherWidget';
import FAQSection from '../components/FAQSection';
import { useLanguage } from '../contexts/LanguageContext';
import { placesData } from '../data/placesData';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';

const Home: React.FC = () => {
  const isNative = Capacitor.isNativePlatform();
  const { t, language, dir } = useLanguage();

  const homeTitle = language === 'ar' 
    ? 'كنوز سوريا | دليل سوريا السياحي والتاريخي الأول' 
    : language === 'tr' 
    ? 'Kenuz Syria | Suriye Gezi Rehberi ve Tarihi Mekanları' 
    : 'Kenuz Syria | Syria Tourism & Historical Guide';

  const homeDescription = language === 'ar'
    ? 'اكتشف معالم سوريا التاريخية، القلاع، المتاحف وأشهر المأكولات والمطاعم مع دليل كنوز سوريا الذكي.'
    : language === 'tr'
    ? 'Suriye’nin binlerce yıllık tarihi mekanlarını, antik kentlerini, kalelerini ve geleneksel lezzetlerini keşfedin.'
    : 'Discover historical landmarks, citadels, museums and traditional cuisine of Syria with Kenuz Syria smart guide.';

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "كنوز سوريا",
    "alternateName": ["Kenuz Syria", "موقع كنوز سوريا"],
    "url": "https://kenuzsyria.com/",
    "description": homeDescription,
    "inLanguage": ["ar", "tr", "en"]
  };

  if (isNative) {
    return (
      <>
        <SEO path="/" title={homeTitle} description={homeDescription} schema={websiteSchema} />
        <MobileHome />
      </>
    );
  }

  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const featuredPlaces = useMemo(() => {
    // Pick places based on the number of days since epoch, ensuring true daily rotation across all items
    const epochDays = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return [
      placesData[epochDays % placesData.length],
      placesData[(epochDays + 5) % placesData.length],
      placesData[(epochDays + 10) % placesData.length]
    ];
  }, []);

  const treasureOfTheDay = featuredPlaces[0];
  const tName = treasureOfTheDay.nameEn && language === 'en' ? treasureOfTheDay.nameEn : (treasureOfTheDay.nameTr && language === 'tr' ? treasureOfTheDay.nameTr : treasureOfTheDay.name);

  // Parallax scroll effects
  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 3000], [0, -800]); // Move constellation up
  const starsY = useTransform(scrollY, [0, 3000], [0, -400]); // Move stars up slightly slower
  // Generate dynamic full-screen constellation (No Repetition)
  const constellationData = useMemo(() => {
    // We want a deterministic but random-looking layout so it doesn't change on every render.
    // Using a simple pseudo-random generator to ensure hydration matches and consistency.
    let seed = 12345;
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    const nodes: { id: number; x: number; y: number; r: number; color: string }[] = [];
    // Performans için node sayısını azalttık (Özellikle mobil cihazlarda kasmayı önlemek için)
    const numNodes = 40;
    const colors = ['rgba(251, 146, 60, 0.7)', 'rgba(52, 211, 153, 0.5)', 'rgba(255, 255, 255, 0.3)'];

    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        id: i,
        x: random() * 100, // % width
        y: random() * 100, // % height (over 200vh)
        r: random() * 2 + 1,
        color: colors[Math.floor(random() * colors.length)]
      });
    }

    const edges: { id: string; x1: number; y1: number; x2: number; y2: number; color: string }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        // Adjust dy distance because the height is much larger than width (200% vh)
        const dy = (nodes[i].y - nodes[j].y) * 2;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Connect if close enough
        if (dist < 12) {
          edges.push({
            id: `${i}-${j}`,
            x1: nodes[i].x,
            y1: nodes[i].y,
            x2: nodes[j].x,
            y2: nodes[j].y,
            color: nodes[i].color.replace('0.7', '0.04').replace('0.5', '0.04').replace('0.3', '0.04')
          });
        }
      }
    }
    return { nodes, edges };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`flex flex-col min-h-screen relative bg-stone-100 dark:bg-gradient-to-br dark:from-[#120d0a] dark:via-[#09120e] dark:to-[#050b10] text-stone-900 dark:text-white transition-colors duration-300 ${language === 'ar' ? "font-['Cairo']" : ""}`}
      dir={dir}
    >
      <SEO path="/" title={homeTitle} description={homeDescription} schema={websiteSchema} />

      {/* Global Constellation Network Background (Fixed) - Mobilde gizlendi */}
      <motion.div
        className="fixed inset-0 z-0 opacity-20 dark:opacity-60 pointer-events-none hidden md:block"
        style={{ y: backgroundY, willChange: 'transform' }}
      >
        <svg className="absolute w-full h-[200%]" xmlns="http://www.w3.org/2000/svg">
          {constellationData.edges.map(edge => (
            <line
              key={edge.id}
              x1={`${edge.x1}%`}
              y1={`${edge.y1}%`}
              x2={`${edge.x2}%`}
              y2={`${edge.y2}%`}
              stroke={edge.color}
              strokeWidth="1"
            />
          ))}
          {constellationData.nodes.map(node => (
            <circle
              key={node.id}
              cx={`${node.x}%`}
              cy={`${node.y}%`}
              r={node.r}
              fill={node.color}
            />
          ))}
        </svg>

        {/* 4-Pointed Stars (Diamond Sparkles) */}
        <motion.div
          className="absolute top-[80vh] right-[10%] w-24 h-24 text-stone-500/20 animate-pulse"
          style={{ y: starsY, willChange: 'transform' }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C12 11.0457 22.9543 12 24 12C12.9543 12 12 12.9543 12 24C12 12.9543 1.04569 12 0 12C1.04569 12 12 11.0457 12 0Z" />
          </svg>
        </motion.div>
        <motion.div
          className="absolute top-[25vh] right-[5%] w-12 h-12 text-orange-400/20"
          style={{ y: starsY, willChange: 'transform' }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C12 11.0457 22.9543 12 24 12C12.9543 12 12 12.9543 12 24C12 12.9543 1.04569 12 0 12C1.04569 12 12 11.0457 12 0Z" />
          </svg>
        </motion.div>
      </motion.div>

      {/* Global Ambient Glowing Orbs - Mobilde Ağır Efektler Kapatıldı */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[130px] hidden md:block transform-gpu will-change-transform"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 15, repeat: Infinity, delay: 2, ease: "easeInOut" }}
          className="absolute top-1/3 -left-40 w-[700px] h-[700px] bg-orange-500/10 rounded-full blur-[150px] hidden md:block transform-gpu will-change-transform"
        />
        <div className="absolute bottom-10 right-1/4 w-[200px] h-[200px] bg-amber-500/10 rounded-full blur-[60px] md:w-[400px] md:h-[400px] md:blur-[120px] transform-gpu" />
      </div>

      {/* 1. Immersive Hero Section (Gemini Premium Constellation Design) */}
      <section id="section-hero" className="relative min-h-screen flex items-center pt-20 pb-12 overflow-hidden bg-transparent transform-gpu">
        <div className="max-w-7xl mx-auto px-6 w-full relative z-10">
          <div className="flex flex-col items-center text-center">

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 glass dark:glass-dark px-4 py-2 rounded-full mb-8 shadow-sm group hover:scale-105 transition-transform"
            >
              <Zap size={16} className="text-orange-500 fill-orange-500 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-800 dark:text-emerald-400">
                {t.presents}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="text-6xl md:text-[110px] font-black leading-[0.9] text-slate-900 dark:text-white mb-8 tracking-tighter"
            >
              {t.hero_title_p1} <span className="text-gradient-emerald">{t.hero_title_p2}</span> <br />
              {t.hero_title_p3} <span className="text-orange-500 dark:text-orange-400 font-serif italic font-normal">{t.hero_title_p4}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="text-xl md:text-2xl text-slate-500 dark:text-stone-400 max-w-3xl mb-12 font-medium leading-relaxed"
            >
              {t.hero_subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-6 mb-20"
            >
              <Link to="/explore" className="group relative bg-emerald-600 text-white px-10 py-5 md:px-14 md:py-6 rounded-2xl font-black text-xl hover:bg-emerald-500 transition-all shadow-[0_0_40px_rgba(16,185,129,0.4)] flex items-center justify-center gap-3 overflow-hidden border border-emerald-400/30">
                <span className="relative z-10 flex items-center gap-3">
                  {t.explore}
                  <Arrow size={24} className="group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity" />
              </Link>
              <Link to="/time-machine" className="group relative bg-[#ff8c00] text-white px-10 py-5 md:px-14 md:py-6 rounded-2xl font-black text-xl hover:bg-[#ff9c2a] transition-all shadow-[0_0_40px_rgba(255,140,0,0.4)] flex items-center justify-center gap-3 overflow-hidden border border-orange-400/30">
                <span className="relative z-10 flex items-center gap-3">
                  {language === 'ar' ? 'آلة الزمن' : language === 'tr' ? 'Zaman Makinesi' : 'Time Machine'}
                  <History size={24} className="group-hover:rotate-12 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-transparent opacity-0 group-hover:opacity-20 transition-opacity" />
              </Link>
              <Link to="/plan" className="glass dark:glass-dark text-slate-900 dark:text-white px-10 py-5 md:px-12 md:py-6 rounded-2xl font-black text-xl hover:scale-[1.02] transition-all shadow-xl flex items-center justify-center gap-3 border border-white/20 hidden md:flex">
                <Compass size={24} className="text-orange-500" />
                {t.plan}
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="flex justify-center w-full mt-12 min-h-[240px]"
            >
              <div className="w-full hidden md:block min-h-[240px]">
                <HomeWeatherWidget variant="web" />
              </div>
              <div className="w-full md:hidden min-h-[260px]">
                <HomeWeatherWidget variant="mobile" />
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 2. Stats Ribbon (Premium Icon Design) */}
      <section id="section-stats" className="py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Landmark, label: language === 'ar' ? 'معلم تاريخي' : 'Landmarks', value: '140+', color: 'text-emerald-400', glow: 'shadow-[0_0_30px_rgba(52,211,153,0.2)]', bg: 'bg-emerald-500/10' },
              { icon: Globe2, label: language === 'ar' ? 'مواقع اليونسكو' : 'UNESCO Sites', value: '6', color: 'text-blue-400', glow: 'shadow-[0_0_30px_rgba(96,165,250,0.2)]', bg: 'bg-blue-500/10' },
              { icon: Languages, label: language === 'ar' ? 'لغات متوفرة' : 'Languages', value: '3', color: 'text-orange-400', glow: 'shadow-[0_0_30px_rgba(251,146,60,0.2)]', bg: 'bg-orange-500/10' },
              { icon: Users, label: language === 'ar' ? 'زوار سنويًا' : 'Virtual Explorers', value: '50K+', color: 'text-purple-400', glow: 'shadow-[0_0_30px_rgba(192,132,252,0.2)]', bg: 'bg-purple-500/10' }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center justify-center text-center group bg-white/70 dark:bg-stone-900/30 backdrop-blur-xl border border-stone-200/80 dark:border-white/5 rounded-3xl p-8 hover:-translate-y-2 transition-all duration-300 hover:bg-white dark:hover:bg-stone-800/40 shadow-sm dark:shadow-none">
                <div className={`mb-6 w-16 h-16 rounded-2xl ${stat.bg} flex items-center justify-center ${stat.glow} group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon size={32} className={stat.color} />
                </div>
                <p className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white mb-2 tracking-tighter drop-shadow-lg">{stat.value}</p>
                <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-stone-500 dark:text-slate-400 group-hover:text-stone-900 dark:group-hover:text-white transition-colors">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Discovery (Editorial Style) */}
      <section id="section-discovery" className="py-24 md:py-40 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16 md:gap-24">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-full lg:w-1/2 relative"
            >
              <div className="relative z-10 aspect-[4/5] bg-stone-200 dark:bg-stone-900 rounded-[3rem] overflow-hidden">
                <img
                  src={treasureOfTheDay.imageUrl}
                  alt={treasureOfTheDay.name}
                  width="600"
                  height="750"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover rounded-[3rem] shadow-[0_30px_60px_rgba(0,0,0,0.5)] border-4 border-white/5 dark:border-stone-800/50"
                />
                <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-orange-500/20 rounded-full blur-[80px] -z-10" />
              </div>
              <div className="absolute top-1/2 -left-12 -translate-y-1/2 w-24 h-24 glass dark:glass-dark rounded-full flex items-center justify-center shadow-2xl z-20 hidden md:flex">
                <Camera size={32} className="text-emerald-500" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-full lg:w-1/2"
            >
              <div className="inline-flex items-center gap-2 bg-orange-500 text-white px-5 py-2 rounded-full mb-8 font-black uppercase tracking-widest text-[10px]">
                <Star size={16} className="fill-current" />
                {language === 'ar' ? 'اكتشاف اليوم' : language === 'tr' ? 'GÜNÜN KEŞFİ' : 'DISCOVERY OF THE DAY'}
              </div>
              <h2 className="text-5xl md:text-7xl font-black mb-8 leading-[0.95] text-slate-900 dark:text-white tracking-tighter">
                {tName}
              </h2>
              <p className="text-slate-500 dark:text-stone-400 text-xl md:text-2xl font-medium leading-relaxed mb-10 italic">
                "{language === 'ar' ? treasureOfTheDay.description : (language === 'tr' ? treasureOfTheDay.descriptionTr : treasureOfTheDay.descriptionEn)}"
              </p>
              <div className="flex flex-wrap gap-4 mb-12">
                {['UNESCO', 'History', 'Cultural Heritage'].map((tag, i) => (
                  <span key={i} className="px-4 py-2 bg-slate-100 dark:bg-stone-800 rounded-full text-xs font-black uppercase tracking-widest text-slate-500 dark:text-stone-400">
                    #{tag}
                  </span>
                ))}
              </div>
              <Link to={`/place/${treasureOfTheDay.id}`} className="inline-flex items-center justify-center gap-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-10 py-5 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-xl">
                {t.details} <ArrowUpRight size={24} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Hover Expand Accordion Gallery */}
      <section id="section-ages" className="py-24 md:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="mb-16 md:mb-24 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 text-orange-500 px-4 py-1.5 rounded-full mb-6 font-bold text-sm">
                <Star size={14} className="fill-current" />
                Discovery of the Day
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white mb-6 tracking-tighter">
                {language === 'ar' ? <>عصور <span className="text-gradient-emerald">الحضارة</span></> : language === 'tr' ? <>Uygarlık <span className="text-gradient-emerald">Çağları</span></> : <>Ages of <span className="text-gradient-emerald">Civilization</span></>}
              </h2>
            </div>
            <Link to="/explore" className="inline-flex items-center gap-2 border border-white/20 text-white px-6 py-3 rounded-full font-bold hover:bg-white/10 transition-colors">
              View All <Arrow size={16} />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row w-full h-[800px] md:h-[600px] gap-4">
            {[
              {
                id: 'History',
                title: t.cat_history,
                desc: t.cat_history_desc,
                icon: History,
                color: 'text-emerald-400',
                bg: 'bg-emerald-500/20',
                img: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1200'
              },
              {
                id: 'Museum',
                title: t.cat_museum,
                desc: t.cat_museum_desc,
                icon: Landmark,
                color: 'text-orange-400',
                bg: 'bg-orange-500/20',
                img: 'https://images.unsplash.com/photo-1544928147-79a2dbc1f389?q=80&w=800'
              },
              {
                id: 'Nature',
                title: t.cat_nature,
                desc: language === 'ar' ? 'جمال الطبيعة الساحر' : 'Natural Beauty',
                icon: Globe,
                color: 'text-blue-400',
                bg: 'bg-blue-500/20',
                img: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=800'
              },
              {
                id: 'City',
                title: language === 'ar' ? 'أقدم المدن' : 'Ancient Cities',
                desc: language === 'ar' ? 'روح المدن الخالدة' : 'Spirit of Eternal Cities',
                icon: MapPin,
                color: 'text-amber-400',
                bg: 'bg-amber-500/20',
                img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800'
              }
            ].map((cat, idx) => (
              <Link
                key={idx}
                to={`/explore?category=${cat.id}`}
                className="group relative flex-1 md:hover:flex-[2.5] transition-all duration-[0.8s] ease-[cubic-bezier(0.25,1,0.5,1)] rounded-[2.5rem] overflow-hidden shadow-2xl min-h-[150px] md:min-h-full cursor-pointer flex flex-col justify-end border-2 border-white/10 dark:border-white/5 md:hover:border-emerald-400/80 md:hover:shadow-[0_0_40px_rgba(52,211,153,0.4)]"
              >
                <img
                  src={cat.img}
                  alt={cat.title}
                  width="800"
                  height="600"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s] ease-out opacity-70 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent md:from-black/90 md:via-black/20" />

                <div className="relative z-20 p-6 md:p-8 flex flex-col items-start h-full justify-end">

                  <h3 className="text-3xl md:text-5xl font-black text-white mb-2 tracking-tight leading-none transform group-hover:-translate-y-2 transition-transform duration-500">
                    {cat.title}
                  </h3>

                  <div className="md:max-h-0 md:opacity-0 md:group-hover:max-h-[200px] md:group-hover:opacity-100 transition-all duration-[0.8s] ease-[cubic-bezier(0.25,1,0.5,1)] overflow-hidden md:max-w-md w-full">
                    <p className="text-stone-300 text-sm md:text-base mb-6 mt-2 line-clamp-2 md:line-clamp-3">
                      {cat.desc}
                    </p>

                    {/* Small Icon Badges at the bottom */}
                    <div className="flex items-center gap-3 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-700 delay-100">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                        <MapPin size={20} className="text-white" />
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
                        <History size={20} className="text-white" />
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-stone-700 flex items-center justify-center">
                        <Globe size={20} className="text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Carousel Dots */}
          <div className="flex items-center justify-center gap-2 mt-8">
            <div className="w-8 h-1.5 rounded-full bg-white"></div>
            <div className="w-8 h-1.5 rounded-full bg-white/20"></div>
            <div className="w-8 h-1.5 rounded-full bg-white/20"></div>
          </div>
        </div>
      </section>

      {/* 5. Restaurants Section (Premium Design) */}
      <section id="section-restaurants" className="py-24 md:py-32 relative bg-stone-50 dark:bg-black/50 overflow-hidden">
        {/* Subtle Background Glow for the Section */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/5 dark:bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-3 bg-white dark:bg-stone-800/50 backdrop-blur-md border border-orange-100 dark:border-orange-900/30 px-5 py-2.5 rounded-full mb-8 shadow-sm"
              >
                <div className="p-1.5 bg-orange-100 dark:bg-orange-500/20 rounded-full text-orange-600 dark:text-orange-400">
                  <Utensils size={20} />
                </div>
                <span className="text-sm font-black uppercase tracking-[0.2em] text-orange-600 dark:text-orange-400">
                  {t.cat_restaurant}
                </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, duration: 0.8, ease: "easeOut" }}
                className="text-5xl md:text-[80px] font-black text-slate-900 dark:text-white leading-[1.1] tracking-tighter"
              >
                {t.home_food_title}
              </motion.h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "200px" }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="h-3 bg-orange-500 mt-4 rounded-full"
                style={{ clipPath: "polygon(0 0, 100% 10%, 95% 100%, 0% 100%)" }}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Link to="/restaurants" className="group relative inline-flex items-center gap-4 bg-gradient-to-r from-orange-500 to-emerald-500 text-white px-8 py-4 rounded-2xl font-black text-lg hover:scale-105 transition-all shadow-[0_0_30px_rgba(251,146,60,0.4)]">
                View All Treasures
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <Arrow size={18} />
                </div>
              </Link>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {placesData.filter(p => p.category === 'Restaurant').slice(0, 2).map((restaurant, i) => (
              <Link
                key={restaurant.id}
                to={`/restaurant/${restaurant.id}`}
                className="group relative h-[450px] rounded-[3.5rem] overflow-hidden shadow-2xl border border-white dark:border-stone-800 bg-stone-900"
              >
                <img
                  src={restaurant.imageUrl}
                  alt={restaurant.name}
                  width="600"
                  height="450"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s] ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                  <div className="flex items-center gap-3 text-orange-400 mb-4 font-black uppercase tracking-[0.2em] text-xs">
                    <MapPin size={16} />
                    {language === 'ar' ? restaurant.location : (language === 'tr' ? restaurant.locationTr : restaurant.locationEn)}
                  </div>
                  <h3 className="text-4xl md:text-6xl font-black text-white mb-4 leading-[0.9] tracking-tight">
                    {language === 'ar' ? restaurant.name : (language === 'tr' ? restaurant.nameTr : restaurant.nameEn)}
                  </h3>
                  <p className="text-stone-300 line-clamp-2 max-w-lg mb-8 text-lg">
                    {language === 'ar' ? restaurant.description : (language === 'tr' ? restaurant.descriptionTr : restaurant.descriptionEn)}
                  </p>
                  <div className="inline-flex items-center gap-3 text-white font-black text-lg group-hover:gap-5 transition-all">
                    {t.details} <Arrow size={24} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. AI Guide Experience */}
      <section id="section-ai" className="py-24 md:py-48 relative overflow-hidden bg-transparent">
        {/* Subtle Emerald Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
          <div className="bg-white/80 dark:bg-stone-900/40 backdrop-blur-2xl border border-stone-200 dark:border-white/5 rounded-[3rem] p-12 md:p-24 shadow-xl dark:shadow-2xl relative overflow-hidden">
            {/* Inner Glow for the Glass Card */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-gradient-to-b from-emerald-500/5 dark:from-white/5 to-transparent pointer-events-none" />

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="w-24 h-24 bg-emerald-500 rounded-full mx-auto mb-12 flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.5)] border-4 border-emerald-400/30"
            >
              <Play size={40} className="text-white fill-current ml-2" />
            </motion.div>

            <h2 className="text-5xl md:text-8xl font-black text-stone-900 dark:text-white mb-8 leading-[0.9] tracking-tighter">
              {language === 'ar' ? <>تحدث مع <span className="text-gradient-emerald">التاريخ.</span></> : language === 'tr' ? <>Tarihle <span className="text-gradient-emerald">Konuşun.</span></> : <>Talk to <span className="text-gradient-emerald">History.</span></>}
            </h2>
            <p className="text-stone-600 dark:text-slate-300 text-xl md:text-2xl mb-16 max-w-3xl mx-auto font-medium leading-relaxed">
              {t.chat_desc}
            </p>

            <div className="flex items-center justify-center">
              <Link to="/plan" className="group bg-white text-slate-900 px-12 py-5 rounded-2xl font-black text-2xl hover:scale-105 transition-transform shadow-xl flex items-center gap-3">
                <Zap size={28} className="text-orange-500 fill-orange-500" />
                Start Journey Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6.5 Sıkça Sorulan Sorular (Google FAQPage Schema Rich Results) */}
      <FAQSection />

      {/* 7. Android App Teaser */}
      <section className="py-12 bg-emerald-600 dark:bg-emerald-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/3"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-6">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shrink-0 border border-white/20 shadow-lg">
              <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.523 15.3414C17.3061 15.3414 17.1303 15.1656 17.1303 14.9487C17.1303 14.7317 17.3061 14.556 17.523 14.556C17.74 14.556 17.9157 14.7317 17.9157 14.9487C17.9157 15.1656 17.74 15.3414 17.523 15.3414ZM6.477 15.3414C6.26006 15.3414 6.08432 15.1656 6.08432 14.9487C6.08432 14.7317 6.26006 14.556 6.477 14.556C6.69394 14.556 6.86968 14.7317 6.86968 14.9487C6.86968 15.1656 6.69394 15.3414 6.477 15.3414ZM17.726 10.3703L19.3402 7.57502C19.421 7.43534 19.3732 7.25624 19.2335 7.1755C19.0938 7.09476 18.9147 7.14251 18.834 7.28221L17.1895 10.1304C15.6563 9.43403 13.8887 9.03052 12 9.03052C10.1113 9.03052 8.34371 9.43403 6.81052 10.1304L5.16595 7.28221C5.08523 7.14251 4.90614 7.09476 4.76646 7.1755C4.62675 7.25624 4.57899 7.43534 4.65975 7.57502L6.27398 10.3703C2.7145 12.3364 0.316886 16.0375 0 20.4079H24C23.6831 16.0375 21.2855 12.3364 17.726 10.3703Z" />
              </svg>
            </div>
            <div className={dir === 'rtl' ? 'text-right' : 'text-left'}>
              <h3 className="text-2xl md:text-3xl font-black mb-1">
                {language === 'ar' ? 'تطبيق الأندرويد قريباً' : language === 'tr' ? 'Android Uygulaması Çok Yakında' : 'Android App Coming Soon'}
              </h3>
              <p className="text-emerald-100 font-medium">
                {language === 'ar' ? 'أعمل على تطوير تطبيق مخصص لتجربة أسرع وأفضل. ابقوا معي!' : language === 'tr' ? 'Daha hızlı ve iyi bir deneyim için özel bir uygulama geliştiriyorum. Beklemede kalın!' : 'I am developing a dedicated app for a faster and better experience. Stay tuned!'}
              </p>
            </div>
          </div>
          <div className="shrink-0 mt-4 md:mt-0">
            <span className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-sm border border-white/20 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-sm hover:bg-black/30 transition-colors cursor-pointer">
              <Sparkles size={18} className="text-orange-300" />
              {language === 'ar' ? 'قيد التطوير 🚀' : language === 'tr' ? 'Geliştirme Aşamasında 🚀' : 'In Development 🚀'}
            </span>
          </div>
        </div>
      </section>

      {/* Footer Decoration */}
      <div className="h-2 bg-gradient-to-r from-emerald-600 via-orange-500 to-blue-600" />
    </motion.div>
  );
};

export default Home;

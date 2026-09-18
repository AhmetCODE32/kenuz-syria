import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import {
   User, Target, Lightbulb, Code2, Globe, Heart, ShieldCheck, Mail, ArrowLeft, ArrowRight,
   Sparkles, BookOpen, Crown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

const About: React.FC = () => {
   const navigate = useNavigate();
   const { t, dir, language } = useLanguage();

   const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

   return (
      <motion.div
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         exit={{ opacity: 0 }}
         className={`bg-[#FAF9F6] dark:bg-stone-950 min-h-screen pb-20 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
         dir={dir}
      >
         <SEO
            path="/about"
            title={`${t.about_me_title} - Ahmet Seyceri | Kenuz Syria`}
            description={t.about_me_desc || 'Kenuz Syria kurucusu ve geliştiricisi Ahmet Seyceri hakkında bilgiler.'}
         />

         {/* Hero Header with Profile */}
         <div className="relative pt-32 pb-20 overflow-hidden">
            <div className="absolute inset-0 bg-stone-900">
               <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=1600')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
               <div className="absolute inset-0 bg-gradient-to-b from-transparent via-stone-900/80 to-[#FAF9F6] dark:to-stone-950"></div>
            </div>

            <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
               <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 px-6 py-2 rounded-full mb-8"
               >
                  <Crown size={16} className="text-emerald-400" />
                  <span className="text-emerald-100 text-xs font-black uppercase tracking-[0.2em]">
                     {language === 'ar' ? 'المؤسس والمطور' : language === 'tr' ? 'Kurucu & Geliştirici' : 'Founder & Developer'}
                  </span>
               </motion.div>

               <motion.h1 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight"
               >
                  Ahmet Seyceri
               </motion.h1>

               <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-xl md:text-2xl text-stone-300 font-medium max-w-2xl mx-auto leading-relaxed mb-10"
               >
                  {t.about_me_subtitle}
               </motion.p>
               
               <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="w-32 h-32 md:w-40 md:h-40 mx-auto bg-gradient-to-br from-emerald-400 to-emerald-700 rounded-[2rem] shadow-2xl shadow-emerald-500/30 p-1 rotate-3 hover:rotate-0 transition-transform duration-500"
               >
                  <div className="w-full h-full bg-stone-900 rounded-[1.8rem] flex items-center justify-center border border-white/10">
                     <User size={64} className="text-emerald-400" />
                  </div>
               </motion.div>
            </div>
         </div>

         <div className="max-w-6xl mx-auto px-6 -mt-10 relative z-20 space-y-8">

            {/* The Story / About Project */}
            <div className="bg-white dark:bg-stone-900 p-10 md:p-14 rounded-[3rem] shadow-xl border border-stone-100 dark:border-stone-800">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 bg-stone-100 dark:bg-stone-800 text-emerald-600 dark:text-emerald-400 rounded-3xl flex items-center justify-center shrink-0">
                     <BookOpen size={32} />
                  </div>
                  <div>
                     <h2 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white mb-1">{t.about_me_title}</h2>
                     <p className="text-emerald-600 dark:text-emerald-500 font-bold">{t.about_me_desc}</p>
                  </div>
               </div>
               
               <div className="prose prose-stone dark:prose-invert max-w-none text-stone-600 dark:text-stone-300 text-lg md:text-xl font-medium leading-relaxed space-y-6">
                  <p>{t.about_intro_paragraph}</p>
               </div>

               <div className={`mt-10 inline-block px-8 py-4 bg-stone-50 dark:bg-stone-800/50 text-stone-700 dark:text-stone-300 font-bold rounded-2xl border-${dir === 'rtl' ? 'r' : 'l'}-4 border-emerald-600`}>
                  "{t.about_quote_attr}"
               </div>
            </div>

            {/* Vision & Mission Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-gradient-to-br from-emerald-600 to-emerald-900 text-white p-10 md:p-12 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-white/20 transition-all duration-700"></div>
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/20">
                     <Target size={32} className="text-white" />
                  </div>
                  <h3 className="text-3xl font-black mb-4">{t.about_vision}</h3>
                  <p className="text-emerald-50/90 leading-relaxed text-lg font-medium">
                     {t.about_vision_desc}
                  </p>
               </div>

               <div className="bg-white dark:bg-stone-900 p-10 md:p-12 rounded-[3rem] shadow-xl border border-stone-100 dark:border-stone-800 relative overflow-hidden group">
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -ml-20 -mb-20"></div>
                  <div className="w-16 h-16 bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 rounded-2xl flex items-center justify-center mb-8">
                     <Lightbulb size={32} />
                  </div>
                  <h3 className="text-3xl font-black text-stone-900 dark:text-white mb-4">{t.about_mission}</h3>
                  <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-lg font-medium">
                     {t.about_mission_desc}
                  </p>
               </div>
            </div>

            {/* Built With Love Section */}
            <div className="bg-stone-950 p-10 md:p-16 rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10">
               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-5"></div>
               
               <div className="relative z-10 max-w-xl text-center md:text-left">
                  <div className="inline-flex items-center gap-2 bg-stone-800 border border-stone-700 px-4 py-1.5 rounded-full mb-6">
                     <Code2 size={16} className="text-emerald-400" />
                     <span className="text-stone-300 text-xs font-bold uppercase tracking-wider">Technology & Culture</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-black text-white mb-6 leading-tight">
                     {language === 'tr' ? 'Teknoloji ile Kültürel Mirası Birleştiriyoruz' : language === 'ar' ? 'نجمع بين التكنولوجيا والتراث الثقافي' : 'Merging Technology with Cultural Heritage'}
                  </h2>
                  <p className="text-stone-400 text-lg mb-8">
                     {t.about_contact_desc}
                  </p>
                  <a
                     href="mailto:abilisimsin9@gmail.com"
                     className="inline-flex items-center gap-3 bg-white text-stone-900 px-8 py-4 rounded-2xl font-black text-lg hover:bg-emerald-50 transition-colors shadow-lg"
                  >
                     <Mail size={22} className="text-emerald-600" />
                     {t.contact_me}
                  </a>
               </div>

               <div className="relative z-10 shrink-0">
                  <div className="w-48 h-48 bg-stone-900 border-2 border-dashed border-stone-700 rounded-full flex items-center justify-center relative">
                     <div className="absolute inset-0 flex items-center justify-center animate-spin-slow">
                        <svg className="w-full h-full text-stone-800" viewBox="0 0 100 100">
                           <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="5,5" />
                        </svg>
                     </div>
                     <Heart size={64} className="text-red-500 animate-pulse" />
                     <div className="absolute -bottom-4 bg-emerald-600 text-white text-xs font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-lg">
                        Made in Syria
                     </div>
                  </div>
               </div>
            </div>

         </div>
      </motion.div>
   );
};

export default About;

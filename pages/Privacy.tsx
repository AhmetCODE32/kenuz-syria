
import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { Shield, Database, Server, Cookie, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Privacy: React.FC = () => {
    const { t, language, dir } = useLanguage();

    // Stable privacy policy update date (No manual maintenance required)
    const formattedDate = '01/07/2026';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`bg-[#FAF9F6] dark:bg-stone-950 min-h-screen pb-20 ${language === 'ar' ? "font-['Cairo']" : ""}`}
            dir={dir}
        >
            <SEO
                path="/privacy"
                title={`${t.privacy_hero_title} | Kenuz Syria`}
                description={t.privacy_hero_desc || 'Kenuz Syria Gizlilik Politikası ve Kullanıcı Hakları'}
            />
            {/* Hero Header */}
            <div className="relative bg-stone-900 text-stone-50 py-20 overflow-hidden rounded-b-[3rem] shadow-xl mb-12">
                {/* Decorative Background */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
                <div className={`absolute -top-24 ${dir === 'rtl' ? '-right-24' : '-left-24'} w-64 h-64 bg-emerald-600 rounded-full blur-3xl opacity-20`}></div>

                <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
                    <div className="inline-flex items-center justify-center p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl mb-6 shadow-lg animate-fade-in">
                        <Shield size={32} className="text-emerald-400" />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
                        {t.privacy_hero_title}
                    </h1>
                    <p className="text-xl text-stone-300 max-w-2xl mx-auto leading-relaxed font-medium">
                        {t.privacy_hero_desc}
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Intro Summary */}
                <div className="text-center mb-12">
                    <p className="text-stone-500 dark:text-stone-400 text-lg font-black italic">
                        {t.privacy_summary}
                    </p>
                </div>

                <div className="grid gap-6">
                    {/* Card 1: Local Storage */}
                    <div className="bg-white dark:bg-stone-900 p-8 rounded-[2rem] shadow-xl shadow-stone-200/40 dark:shadow-black/40 border border-stone-100 dark:border-stone-800 flex flex-col md:flex-row gap-6 items-start group">
                        <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                            <Database size={32} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-stone-900 dark:text-white mb-3">{t.privacy_local_title}</h3>
                            <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-lg font-medium">
                                {t.privacy_local_desc}
                            </p>
                        </div>
                    </div>

                    {/* Card 2: AI Transparency */}
                    <div className="bg-white dark:bg-stone-900 p-8 rounded-[2rem] shadow-xl shadow-stone-200/40 dark:shadow-black/40 border border-stone-100 dark:border-stone-800 flex flex-col md:flex-row gap-6 items-start group">
                        <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                            <Server size={32} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-stone-900 dark:text-white mb-3">{t.privacy_ai_title}</h3>
                            <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-lg mb-4 font-medium">
                                {t.privacy_ai_desc}
                            </p>
                            <ul className="space-y-3">
                                <li className="flex items-start gap-3 text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-800 p-5 rounded-2xl border border-stone-100 dark:border-stone-700">
                                    <AlertCircle className="shrink-0 text-indigo-500 dark:text-indigo-400 mt-1" size={20} />
                                    <span className="font-bold">{t.privacy_ai_item1}</span>
                                </li>
                                <li className="flex items-start gap-3 text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-800 p-5 rounded-2xl border border-stone-100 dark:border-stone-700">
                                    <AlertCircle className="shrink-0 text-indigo-500 dark:text-indigo-400 mt-1" size={20} />
                                    <span className="font-bold">{t.privacy_ai_item2}</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Card 3: Cookies */}
                    <div className="bg-white dark:bg-stone-900 p-8 rounded-[2rem] shadow-xl shadow-stone-200/40 dark:shadow-black/40 border border-stone-100 dark:border-stone-800 flex flex-col md:flex-row gap-6 items-start group">
                        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors duration-300">
                            <Cookie size={32} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-stone-900 dark:text-white mb-3">{t.privacy_cookie_title}</h3>
                            <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-lg font-medium">
                                {t.privacy_cookie_desc}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Note */}
                <div className="mt-12 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-[2rem] p-8 text-center shadow-lg">
                    <div className="flex flex-col items-center gap-3 text-stone-500 dark:text-stone-400">
                        <Shield size={24} className="text-emerald-600 dark:text-emerald-500" />
                        <p className="text-sm font-black text-stone-700 dark:text-stone-300">
                            {t.privacy_last_updated} {formattedDate}
                        </p>
                        <p className="text-xs max-w-lg mx-auto leading-relaxed font-bold opacity-70">
                            {t.privacy_disclaimer}
                        </p>
                    </div>
                </div>

            </div>
        </motion.div>
    );
};

export default Privacy;


import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Globe } from 'lucide-react';

import SyriaFlag from './SyriaFlag';
import TurkeyFlag from './TurkeyFlag';
import EnglishFlag from './EnglishFlag';

interface LanguageSplashProps {
  onSelect?: () => void;
}

const LanguageSplash: React.FC<LanguageSplashProps> = ({ onSelect }) => {
  const { setLanguage } = useLanguage();

  const handleSelect = (lang: 'ar' | 'en' | 'tr') => {
    setLanguage(lang);
    if (onSelect) onSelect();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950">
      <div className="absolute inset-0 bg-gradient-to-br from-stone-900 to-black"></div>
      
      <div className="relative z-10 w-full max-w-lg p-6 animate-fade-in-up">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 text-center shadow-2xl">
          <div className="w-20 h-20 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-emerald-900/40 transform -rotate-3 hover:rotate-0 transition-transform duration-500">
            <Globe size={44} className="text-white" />
          </div>

          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Kenuz Syria</h1>
          <p className="text-stone-400 mb-12 text-lg">Ahmet Seyceri's Project / مبادرة أحمد سيجري</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => handleSelect('ar')}
              className="w-full bg-emerald-600 text-white font-black text-xl py-5 rounded-2xl transition-all hover:bg-emerald-700 hover:scale-[1.03] shadow-lg flex flex-col items-center justify-center gap-3 font-['Cairo']"
            >
              <SyriaFlag className="w-12 h-7 shadow-sm" />
              <span>العربية</span>
            </button>
            <button 
              onClick={() => handleSelect('tr')}
              className="w-full bg-white text-stone-900 font-black text-xl py-5 rounded-2xl transition-all hover:bg-stone-50 hover:scale-[1.03] shadow-lg flex flex-col items-center justify-center gap-3"
            >
              <TurkeyFlag className="w-12 h-7" />
              <span>Türkçe</span>
            </button>
            <button 
              onClick={() => handleSelect('en')}
              className="w-full bg-white/10 text-white border border-white/20 font-black text-xl py-5 rounded-2xl transition-all hover:bg-white/20 hover:scale-[1.03] shadow-lg flex flex-col items-center justify-center gap-3"
            >
              <EnglishFlag className="w-12 h-7" />
              <span>English</span>
            </button>
          </div>

          <p className="mt-12 text-stone-500 text-sm font-medium uppercase tracking-widest">
            The Cradle of Civilizations / مهد الحضارات
          </p>
        </div>
      </div>
    </div>
  );
};

export default LanguageSplash;

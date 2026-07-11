import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Settings as SettingsIcon, Moon, Sun, Languages, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const Settings: React.FC = () => {
  const { t, language, setLanguage, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className={`min-h-screen bg-[#F8FAF9] dark:bg-stone-950 pb-24 font-sans animate-fade-in ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      <Helmet>
        <title>{language === 'tr' ? 'Ayarlar' : language === 'ar' ? 'الإعدادات' : 'Settings'} | Kenuz Syria</title>
      </Helmet>
      
      <div className="bg-white dark:bg-stone-900 px-5 pt-16 pb-6 shadow-sm border-b border-stone-100 dark:border-stone-800">
        <h1 className="text-3xl font-black text-stone-900 dark:text-white flex items-center gap-3">
          <SettingsIcon size={28} className="text-emerald-500" />
          {language === 'tr' ? 'Ayarlar' : language === 'ar' ? 'الإعدادات' : 'Settings'}
        </h1>
      </div>

      <div className="p-5 space-y-6 mt-4 animate-fade-in-up">
        {/* Theme Settings */}
        <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-5 shadow-sm border border-stone-100 dark:border-stone-800">
          <h2 className="text-sm font-bold text-stone-500 dark:text-stone-400 uppercase tracking-widest mb-4">
             {language === 'tr' ? 'Görünüm' : language === 'ar' ? 'المظهر' : 'Appearance'}
          </h2>
          
          <button 
            onClick={toggleTheme}
            className="w-full flex items-center justify-between py-3 group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-500/10 text-orange-500 flex items-center justify-center">
                {theme === 'dark' ? <Moon size={24} /> : <Sun size={24} />}
              </div>
              <div className={`text-${dir === 'rtl' ? 'right' : 'left'}`}>
                <h3 className="font-bold text-stone-900 dark:text-white text-lg">
                  {language === 'tr' ? 'Gece Modu' : language === 'ar' ? 'الوضع الليلي' : 'Dark Mode'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-medium mt-1">
                  {theme === 'dark' 
                    ? (language === 'tr' ? 'Açık temaya geç' : language === 'ar' ? 'التبديل للمظهر الفاتح' : 'Switch to light theme')
                    : (language === 'tr' ? 'Koyu temaya geç' : language === 'ar' ? 'التبديل للمظهر الداكن' : 'Switch to dark theme')
                  }
                </p>
              </div>
            </div>
            <div className={`w-12 h-6 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-emerald-500' : 'bg-stone-200 dark:bg-stone-700'}`}>
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${theme === 'dark' ? (dir === 'rtl' ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'}`} />
            </div>
          </button>
        </div>

        {/* Language Settings */}
        <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-5 shadow-sm border border-stone-100 dark:border-stone-800">
          <h2 className="text-sm font-bold text-stone-500 dark:text-stone-400 uppercase tracking-widest mb-4">
             {language === 'tr' ? 'Dil' : language === 'ar' ? 'اللغة' : 'Language'}
          </h2>
          
          <div className="space-y-2">
            {[
              { code: 'tr', label: 'Türkçe' },
              { code: 'ar', label: 'العربية' },
              { code: 'en', label: 'English' }
            ].map((lang) => (
              <button 
                key={lang.code}
                onClick={() => setLanguage(lang.code as 'tr' | 'ar' | 'en')}
                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-colors ${
                  language === lang.code 
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 border-2 border-emerald-500' 
                    : 'bg-stone-50 dark:bg-stone-800/50 border-2 border-transparent hover:border-emerald-500/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${
                    language === lang.code ? 'bg-emerald-500 text-white' : 'bg-stone-200 dark:bg-stone-700 text-stone-500 dark:text-stone-400'
                  }`}>
                    {lang.code.toUpperCase()}
                  </div>
                  <span className={`font-bold text-lg ${language === lang.code ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-700 dark:text-stone-300'}`}>
                    {lang.label}
                  </span>
                </div>
                {language === lang.code && (
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

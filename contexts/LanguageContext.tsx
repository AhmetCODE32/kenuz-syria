
import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { translations, Language } from '../data/translations';

interface LanguageContextType {
  language: Language;
  t: typeof translations['ar'];
  dir: 'rtl' | 'ltr';
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'kenuz_lang';

const getBrowserLanguage = (): Language => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'en';
  
  const navLangs = navigator.languages && navigator.languages.length > 0 
    ? navigator.languages 
    : [navigator.language || 'en'];

  for (const lang of navLangs) {
    if (!lang) continue;
    const l = lang.toLowerCase();
    if (l.startsWith('tr')) return 'tr';
    if (l.startsWith('ar')) return 'ar';
    if (l.startsWith('en')) return 'en';
  }

  // Default fallback is English
  return 'en';
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      // 1. URL parameter override (?lang=tr / ?lang=ar / ?lang=en)
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang') as Language;
      if (urlLang && (urlLang === 'ar' || urlLang === 'en' || urlLang === 'tr')) {
        localStorage.setItem(STORAGE_KEY, urlLang);
        return urlLang;
      }

      // 2. Previously saved user choice
      const saved = localStorage.getItem(STORAGE_KEY) as Language;
      if (saved && (saved === 'ar' || saved === 'en' || saved === 'tr')) {
        return saved;
      }

      // 3. Automatic browser language detection with English default
      return getBrowserLanguage();
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLangState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  };

  const dir = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = dir;
      document.documentElement.lang = language;
    }
  }, [language, dir]);

  const value: LanguageContextType = {
    language,
    t: translations[language],
    dir,
    setLanguage,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};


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

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang') as Language;
      if (urlLang && (urlLang === 'ar' || urlLang === 'en' || urlLang === 'tr')) {
        localStorage.setItem(STORAGE_KEY, urlLang);
        return urlLang;
      }

      const saved = localStorage.getItem(STORAGE_KEY) as Language;
      if (saved && (saved === 'ar' || saved === 'en' || saved === 'tr')) {
        return saved;
      }
    }
    return 'ar';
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

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Cookie, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { language, dir } = useLanguage();

  useEffect(() => {
    // Check if user has already accepted cookies
    const hasAccepted = localStorage.getItem('kenuz_cookies_accepted');
    if (!hasAccepted) {
      const showConsent = () => {
        setIsVisible(true);
        cleanup();
      };

      const cleanup = () => {
        window.removeEventListener('scroll', showConsent);
        window.removeEventListener('pointerdown', showConsent);
        clearTimeout(timer);
      };

      window.addEventListener('scroll', showConsent, { passive: true, once: true });
      window.addEventListener('pointerdown', showConsent, { passive: true, once: true });
      const timer = setTimeout(showConsent, 5000);

      return cleanup;
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('kenuz_cookies_accepted', 'true');
    setIsVisible(false);
  };

  const getTexts = () => {
    if (language === 'ar') {
      return {
        title: 'نحن نستخدم ملفات تعريف الارتباط',
        desc: 'نستخدم ملفات تعريف الارتباط لتحسين تجربتك على موقعنا، وتحليل حركة المرور، وتخصيص المحتوى. بالاستمرار في تصفح الموقع، فإنك توافق على استخدامنا لملفات تعريف الارتباط.',
        accept: 'أوافق',
        privacy: 'سياسة الخصوصية'
      };
    }
    if (language === 'tr') {
      return {
        title: 'Çerezleri Kullanıyoruz',
        desc: 'Size daha iyi bir deneyim sunabilmek, trafiği analiz etmek ve içeriği kişiselleştirmek için çerezleri (cookies) kullanıyoruz. Sitemizi kullanmaya devam ederek çerez kullanımını kabul etmiş olursunuz.',
        accept: 'Kabul Ediyorum',
        privacy: 'Gizlilik Politikası'
      };
    }
    return {
      title: 'We use cookies',
      desc: 'We use cookies to improve your experience, analyze traffic, and personalize content. By continuing to browse the site, you agree to our use of cookies.',
      accept: 'I Accept',
      privacy: 'Privacy Policy'
    };
  };

  const texts = getTexts();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className={`fixed bottom-0 left-0 right-0 z-[999] p-4 pointer-events-none`}
          dir={dir}
        >
          <div className="max-w-4xl mx-auto bg-stone-900/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] pointer-events-auto flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0 w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
              <Cookie className="text-emerald-400" size={24} />
            </div>
            
            <div className={`flex-grow ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
              <h3 className="text-white font-bold text-lg mb-1">{texts.title}</h3>
              <p className="text-stone-400 text-sm leading-relaxed">
                {texts.desc}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3 shrink-0">
              <Link 
                to="/privacy" 
                onClick={() => setIsVisible(false)}
                className="px-6 py-3 rounded-xl border border-stone-700 text-stone-300 font-bold text-sm hover:bg-stone-800 transition-colors text-center"
              >
                {texts.privacy}
              </Link>
              <button 
                onClick={acceptCookies}
                className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-500/20"
              >
                {texts.accept}
              </button>
            </div>

            <button 
              onClick={() => setIsVisible(false)}
              className="absolute top-4 right-4 md:hidden text-stone-500 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;

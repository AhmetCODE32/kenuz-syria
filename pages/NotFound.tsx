import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { Helmet } from 'react-helmet-async';
import { Home } from 'lucide-react';

const NotFound: React.FC = () => {
  const { language, dir } = useLanguage();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center" dir={dir}>
      <Helmet>
        <title>{language === 'ar' ? '404 - الصفحة غير موجودة | كنوز سوريا' : language === 'tr' ? '404 - Sayfa Bulunamadı | Kenuz Syria' : '404 - Page Not Found | Kenuz Syria'}</title>
        <meta name="description" content={language === 'ar' ? 'عذراً! الصفحة التي تبحث عنها غير موجودة' : language === 'tr' ? 'Üzgünüz! Aradığınız sayfa bulunamadı' : 'Oops! The page you are looking for does not exist'} />
      </Helmet>
      
      <div className="text-emerald-600 dark:text-emerald-500 text-9xl font-black mb-4">404</div>
      <h1 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white mb-6">
        {language === 'ar' ? 'عذراً! الصفحة التي تبحث عنها غير موجودة' : language === 'tr' ? 'Üzgünüz! Aradığınız sayfa bulunamadı' : 'Oops! The page you are looking for does not exist'}
      </h1>
      
      <p className="text-stone-500 dark:text-stone-400 mb-8 max-w-lg">
        {language === 'ar' ? 'ربما تم نقل الصفحة أو حذفها، أو أنك قمت بإدخال الرابط بشكل خاطئ. لا تقلق، يمكنك العودة للاستكشاف.' : language === 'tr' ? 'Sayfa taşınmış veya silinmiş olabilir ya da bağlantıyı yanlış girmiş olabilirsiniz. Merak etmeyin, keşfetmeye geri dönebilirsiniz.' : 'The page might have been moved or deleted, or you might have entered the wrong URL. Do not worry, you can return to exploring.'}
      </p>

      <Link 
        to="/" 
        className="flex items-center gap-3 bg-emerald-600 text-white hover:bg-emerald-700 px-8 py-4 rounded-2xl font-black transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
      >
        <Home size={20} />
        {language === 'ar' ? 'العودة للرئيسية' : language === 'tr' ? 'Ana Sayfaya Dön' : 'Back to Home'}
      </Link>
    </div>
  );
};

export default NotFound;

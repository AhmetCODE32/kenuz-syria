import React, { useEffect, useState } from 'react';
import { Heart, Landmark, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { getSiteRatingStats } from '../services/feedbackService';
import SiteFeedbackModal from './SiteFeedbackModal';

const Footer: React.FC = () => {
  const { t, language, dir } = useLanguage();
  const [stats, setStats] = useState({ average: 5.0, total: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchStats = async () => {
    const data = await getSiteRatingStats();
    setStats(data);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <footer className="bg-stone-950 text-stone-300 py-16 relative z-10 overflow-hidden" dir={dir}>
      <SiteFeedbackModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchStats}
      />
      
      {/* Decorative background element */}
      <div className={`absolute top-0 ${dir === 'rtl' ? 'right-0' : 'left-0'} w-64 h-64 bg-emerald-900/10 rounded-full blur-[100px] -mr-32 -mt-32`}></div>
      
      <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-center mb-4 shadow-2xl">
            <Landmark size={24} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-white mb-2">{language === 'ar' ? 'كنوز سوريا' : 'Kenuz Syria'}</p>
          <p className="text-stone-400 font-medium mb-6">{t.footer_subtitle}</p>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 px-4 py-2 rounded-xl transition-colors group"
          >
            <div className="flex items-center text-orange-400">
              <Star size={16} className="fill-current" />
              <span className="ml-1 font-black" style={{direction: 'ltr'}}>{stats.average.toFixed(1)}</span>
            </div>
            <span className="text-stone-500 text-sm mx-1">({stats.total})</span>
            <span className="text-sm font-bold text-emerald-400 group-hover:text-emerald-300 transition-colors border-l border-stone-800 pl-4 ml-2">
              {(t as any).rate_site}
            </span>
          </button>
        </div>
        
        <div className="flex justify-center flex-wrap gap-8 mb-12 text-sm font-bold">
          <Link to="/" className="hover:text-emerald-400 transition-colors uppercase tracking-widest">{t.home}</Link>
          <Link to="/explore" className="hover:text-emerald-400 transition-colors uppercase tracking-widest">{t.explore}</Link>
          <Link to="/about" className="hover:text-emerald-400 transition-colors uppercase tracking-widest">{t.about}</Link>
          <Link to="/updates" className="hover:text-emerald-400 transition-colors uppercase tracking-widest">{(t as any).updates_nav || 'Yenilikler'}</Link>
          <a href="mailto:abilisimsin9@gmail.com" className="hover:text-emerald-400 transition-colors uppercase tracking-widest">{t.contact_us}</a>
          <Link to="/privacy" className="hover:text-emerald-400 transition-colors uppercase tracking-widest">{t.privacy}</Link>
        </div>

        <div className="max-w-md mx-auto h-px bg-gradient-to-r from-transparent via-stone-800 to-transparent mb-8"></div>

        <div className="flex flex-col items-center gap-4 text-sm text-stone-500">
          <p className="text-sm font-medium text-stone-400">
            &copy; {new Date().getFullYear()} {t.rights}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

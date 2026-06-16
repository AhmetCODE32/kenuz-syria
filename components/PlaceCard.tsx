import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Heart, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Place } from '../types';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { usePlaces } from '../contexts/PlacesContext';
import Skeleton from './Skeleton';

interface PlaceCardProps {
  place: Place;
  onRemove?: () => void;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place, onRemove }) => {
  const navigate = useNavigate();
  const { t, language, dir } = useLanguage();
  const { user, toggleFavoritePlace } = useAuth();
  const { stats } = usePlaces();
  const [imageLoaded, setImageLoaded] = useState(false);

  const isFavorite = user?.favorites?.includes(place.id) || false;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert(language === 'tr' ? 'Favoriye eklemek için giriş yapmalısınız.' : language === 'ar' ? 'يجب تسجيل الدخول للإضافة إلى المفضلة' : 'Please log in to add favorites.');
      return;
    }

    await toggleFavoritePlace(place.id);
    if (onRemove) onRemove();
  };

  const getCategoryLabel = () => {
    switch (place.category) {
      case 'History': return t.cat_history;
      case 'Museum': return t.cat_museum;
      case 'Nature': return t.cat_nature;
      case 'Religious': return (t as any).cat_religious;
      case 'Fortress': return (t as any).cat_fortress;
      default: return t.cat_city;
    }
  };

  const getCategoryStyles = () => {
    switch (place.category) {
      case 'History': return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
      case 'Museum': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
      case 'Nature': return 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20';
      case 'Religious': return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
      case 'Fortress': return 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20';
      default: return 'bg-stone-500/10 text-stone-700 dark:text-stone-400 border-stone-500/20';
    }
  };

  // Improved fallback logic: prioritizing selected language, then English, then Arabic
  const getTranslatedValue = (arVal: string, enVal?: string, trVal?: string) => {
    if (language === 'tr') return trVal || enVal || arVal;
    if (language === 'en') return enVal || arVal;
    return arVal;
  };

  const displayName = getTranslatedValue(place.name, place.nameEn, place.nameTr);
  const displayDescription = getTranslatedValue(place.description, place.descriptionEn, place.descriptionTr);
  const displayLocation = (t.cities as any)[place.location] || place.location;

  const Arrow = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <motion.div
      onClick={() => navigate(`/${place.category === 'Restaurant' ? 'restaurant' : 'place'}/${place.id}?name=${encodeURIComponent(displayName)}`)}
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -12, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      viewport={{ once: true }}
      className="group bg-white dark:bg-stone-900 rounded-[2rem] overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.15)] dark:hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.1)] transition-all duration-[0.6s] ease-[cubic-bezier(0.25,1,0.5,1)] cursor-pointer flex flex-col h-full hover:border-emerald-500/30"
    >
      <div className="relative aspect-video overflow-hidden bg-stone-100 dark:bg-stone-800">
        {!imageLoaded && (
          <Skeleton className="absolute inset-0 !rounded-none" />
        )}
        <img
          src={place.imageUrl}
          alt={displayName}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className={`absolute top-3 md:top-4 ${dir === 'rtl' ? 'right-3 md:right-4' : 'left-3 md:left-4'} z-10`}>
          <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border backdrop-blur-xl ${getCategoryStyles()}`}>
            {getCategoryLabel()}
          </div>
        </div>
        <button
          onClick={handleToggleFavorite}
          className={`absolute top-3 md:top-4 ${dir === 'rtl' ? 'left-3 md:left-4' : 'right-3 md:right-4'} z-10 px-2.5 md:px-3 h-8 md:h-10 bg-white/90 dark:bg-black/60 backdrop-blur-md rounded-full flex items-center gap-1.5 shadow-md dark:shadow-none transition-all hover:bg-white dark:hover:bg-black`}
        >
          <Heart size={16} className={`${isFavorite ? 'fill-red-500 text-red-500' : 'text-stone-400 dark:text-stone-400 group-hover:text-stone-600 dark:group-hover:text-stone-200'}`} />
          <span className="text-[10px] md:text-xs font-bold text-stone-700 dark:text-stone-200">
            {stats[place.id]?.favoriteCount || 0}
          </span>
        </button>
      </div>
      <div className={`p-5 md:p-6 flex flex-col flex-grow ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
        <div className="flex items-center gap-1.5 text-stone-400 dark:text-stone-500 mb-2.5">
          <MapPin size={12} className="text-emerald-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">{displayLocation}</span>
        </div>
        <h3 className="text-xl md:text-2xl font-black text-stone-900 dark:text-white mb-2 line-clamp-1 tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{displayName}</h3>
        <p className="text-stone-500 dark:text-stone-400 text-sm leading-relaxed mb-6 line-clamp-2 font-medium">{displayDescription}</p>
        <div className="mt-auto pt-4 border-t border-stone-100 dark:border-stone-800/50 flex items-center justify-between group-hover:border-emerald-100 dark:group-hover:border-emerald-900/30 transition-colors">
          <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500">
            <Sparkles size={12} />
            <span className="text-[9px] font-black uppercase tracking-widest">{t.recommended}</span>
          </div>
          <div className="flex items-center gap-1 text-stone-900 dark:text-stone-300 font-bold text-[10px] uppercase">
            {t.details} <Arrow size={14} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PlaceCard;

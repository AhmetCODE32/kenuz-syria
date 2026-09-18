import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPlaceDetails } from '../services/geminiService';
import { LoadingState } from '../types';
import { 
  Clock, MapPin, Tag, ArrowRight, ArrowLeft, Loader2, 
  AlertCircle, Star, Heart, Utensils, Soup, 
  Sparkles, Phone, Navigation,
  ChevronRight, Info, Share2
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { usePlaces } from '../contexts/PlacesContext';
import { placesData } from '../data/placesData';
import { restaurantsData } from '../data/restaurantsData';
import { arRestaurantsData } from '../data/seed/restaurants/ar';
import { enRestaurantsData } from '../data/seed/restaurants/en';
import { trRestaurantsData } from '../data/seed/restaurants/tr';
import Skeleton from '../components/Skeleton';
import Reviews from '../components/Reviews';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import ShareCardModal from '../components/ShareCardModal';

const RestaurantDetail: React.FC = () => {
  const { id } = useParams();
  const { t, language, dir } = useLanguage();
  const { user, toggleFavoritePlace } = useAuth();
  const { stats } = usePlaces();

  const [place, setPlace] = useState<any>(null);
  const [status, setStatus] = useState<LoadingState>(LoadingState.LOADING);
  const [error, setError] = useState<string>('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDetails(id, language);
    }
  }, [id, language]);

  const fetchDetails = async (id: string, lang: 'ar' | 'en' | 'tr') => {
    setStatus(LoadingState.LOADING);
    try {
      // 1. If it's a restaurant (ID starts with 'r'), get it directly from local files
      if (id.startsWith('r')) {
        const basicInfo = restaurantsData.find(p => p.id === id);
        const seedSource = lang === 'ar' ? arRestaurantsData : lang === 'en' ? enRestaurantsData : trRestaurantsData;
        const richDetails = seedSource[id];

        if (basicInfo && richDetails) {
          setPlace({ ...basicInfo, ...richDetails, id });
          setStatus(LoadingState.SUCCESS);
          return;
        }
      }

      // 2. Otherwise (Landmarks), use the service (AI/Firebase)
      const data = await getPlaceDetails(id, lang);
      setPlace(data);
      setStatus(LoadingState.SUCCESS);
    } catch (err: any) {
      console.error("Error loading place details:", err);
      setError(t.data_load_failed);
      setStatus(LoadingState.ERROR);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      alert(language === 'tr' ? 'Favoriye eklemek için giriş yapmalısınız.' : language === 'ar' ? 'يجب تسجيل الدخول للإضافة إلى المفضلة' : 'Please log in to add favorites.');
      return;
    }
    await toggleFavoritePlace(place.id);
  };

  const isFavorite = user?.favorites?.includes(id || '') || false;

  const Arrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  if (status === LoadingState.LOADING) {
    return <div className="min-h-screen pt-32 px-6"><Skeleton className="h-[60vh] w-full rounded-[3rem]" /></div>;
  }

  if (status === LoadingState.ERROR || !place) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold">{t.error}</h2>
        <Link to="/restaurants" className="mt-4 text-emerald-600 font-bold underline">Go Back</Link>
      </div>
    );
  }

  const googleMapsUrl = place.lat && place.lng
    ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
    : `https://www.google.com/maps/search/${encodeURIComponent(place.name + ' ' + place.location)}`;

  const restaurantLocation = language === 'ar' ? place.location : language === 'tr' ? place.locationTr : place.locationEn;
  const restaurantSchema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": place.name,
    "image": place.imageUrl,
    "url": `https://kenuzsyria.com/restaurant/${id}`,
    "description": place.fullDescription || place.description || `Traditional Syrian Restaurant ${place.name}`,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": restaurantLocation || "Syria",
      "addressCountry": "SY"
    },
    ...(place.rating ? {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": place.rating,
        "reviewCount": place.reviewsCount || 1
      }
    } : {}),
    "servesCuisine": "Syrian, Middle Eastern"
  };

  return (
    <div 
      className={`bg-stone-50 dark:bg-stone-950 min-h-screen pb-24 ${language === 'ar' ? "font-['Cairo']" : ""}`}
      dir={dir}
    >
      <SEO
        path={`/restaurant/${id}`}
        title={`${place.name} - ${restaurantLocation} | Kenuz Syria`}
        description={place.fullDescription ? place.fullDescription.substring(0, 160) : (place.description || `Discover ${place.name}`)}
        image={place.imageUrl}
        type="restaurant"
        schema={restaurantSchema}
      />

      <AnimatePresence>
        {isShareModalOpen && (
          <ShareCardModal
            placeName={place.name}
            location={language === 'ar' ? place.location : language === 'tr' ? place.locationTr : place.locationEn}
            imageUrl={place.imageUrl}
            onClose={() => setIsShareModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Hero Header */}
      <div className="relative h-[60vh] md:h-[70vh] bg-stone-900 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${place.imageUrl}')` }} role="img" aria-label={place.name || "Restaurant Image"}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-stone-50 dark:from-stone-950 via-transparent to-black/60"></div>
        
        <div className="absolute bottom-0 w-full max-w-7xl mx-auto px-6 pb-12 md:pb-20">
          <Link to="/restaurants" className="inline-flex items-center gap-2 text-white bg-black/40 backdrop-blur-md px-6 py-3 rounded-2xl mb-8 hover:bg-orange-600 transition-all font-black uppercase text-xs tracking-widest group">
            <Arrow size={16} /> {t.nav_restaurants}
          </Link>
          
          <h1 className="text-4xl md:text-[90px] font-black text-stone-900 dark:text-white mb-6 leading-none tracking-tighter">
            {place.name}
          </h1>

          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-3 bg-white/90 dark:bg-black/60 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white dark:border-stone-800 shadow-xl font-black text-stone-800 dark:text-stone-200">
              <Star size={24} className="text-amber-500 fill-amber-500" />
              <span className="text-xl">{place.rating}</span>
              <span className="text-sm text-stone-400 font-bold">({place.reviewsCount})</span>
            </div>
            <div className="flex items-center gap-3 bg-white/90 dark:bg-black/60 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white dark:border-stone-800 shadow-xl font-black text-stone-800 dark:text-stone-200">
              <MapPin size={24} className="text-orange-500" />
              <span className="text-xl">{language === 'ar' ? place.location : language === 'tr' ? place.locationTr : place.locationEn}</span>
            </div>
            <button 
              onClick={handleToggleFavorite}
              className="flex items-center gap-3 bg-white/90 dark:bg-black/60 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white dark:border-stone-800 shadow-xl font-black text-stone-800 dark:text-stone-200 hover:scale-105 transition-transform"
            >
              <Heart size={24} className={`${isFavorite ? 'fill-red-500 text-red-500' : 'text-stone-400'}`} />
              <span className="text-xl">{stats[place.id]?.favoriteCount || 0}</span>
            </button>
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-3 bg-white/90 dark:bg-black/60 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white dark:border-stone-800 shadow-xl font-black text-stone-800 dark:text-stone-200 hover:scale-105 transition-transform"
            >
              <Share2 size={24} className="text-stone-500 dark:text-stone-400" />
            </button>
            <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-orange-600 text-white px-8 py-4 rounded-3xl shadow-xl hover:bg-orange-700 transition-all font-black text-xl">
              <Navigation size={24} />
              {language === 'ar' ? 'الموقع' : 'MAP'}
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          <div className="lg:col-span-8 space-y-10">
            
            {/* About & Audio */}
            <div className="bg-white/70 dark:bg-stone-900/40 backdrop-blur-3xl p-10 md:p-14 rounded-[3.5rem] shadow-2xl border border-white dark:border-stone-800/50">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-orange-600 text-white rounded-3xl flex items-center justify-center shadow-lg shadow-orange-600/20">
                    <Utensils size={32} />
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tighter">
                    {language === 'ar' ? 'عن المطعم' : language === 'tr' ? 'Restoran Hakkında' : 'About Restaurant'}
                  </h2>
                </div>
              </div>
              <p className="text-stone-600 dark:text-stone-300 text-xl md:text-3xl font-medium leading-[1.4] tracking-tight">
                {place.fullDescription}
              </p>
            </div>

            {/* Specialties */}
            <div className="bg-stone-950 p-10 md:p-14 rounded-[3.5rem] shadow-2xl border border-stone-800/50 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/5 rounded-full blur-[100px] group-hover:bg-orange-500/10 transition-all duration-1000" />
              <div className="flex items-center gap-4 mb-12 relative z-10">
                <div className="w-14 h-14 bg-orange-500/20 text-orange-400 rounded-2xl flex items-center justify-center border border-orange-500/20">
                  <Soup size={28} />
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter">
                  {language === 'ar' ? 'أشهر الأطباق' : language === 'tr' ? 'Meşhur Lezzetler' : 'Signature Dishes'}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                {place.specialties?.map((item: string, i: number) => (
                  <div key={i} className="flex items-center gap-5 p-8 bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/5 hover:border-orange-500/30 transition-all hover:translate-y-[-4px] group/item">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover/item:scale-110 transition-transform">
                       <Sparkles size={24} />
                    </div>
                    <span className="text-xl font-black text-stone-200 group-hover/item:text-white transition-colors">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Features / Highlights */}
            {place.features && (
              <div className="flex flex-wrap gap-3 mb-10">
                {place.features.map((feature: string, i: number) => (
                  <div key={i} className="px-5 py-2.5 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-500 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                    {feature}
                  </div>
                ))}
              </div>
            )}

            {/* Menu Preview */}
            {(place.menuPreview && place.menuPreview.length > 0) && (
              <div className="bg-orange-600 p-1 md:p-1 rounded-[4rem] shadow-2xl shadow-orange-600/30">
                <div className="bg-stone-950 p-10 md:p-16 rounded-[3.8rem] relative overflow-hidden">
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-500/20 rounded-full blur-[80px]" />
                  <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-500/10 rounded-full blur-[80px]" />
                  
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 relative z-10">
                    <div>
                      <span className="text-orange-500 font-black text-xs tracking-[0.3em] uppercase mb-4 block">{language === 'ar' ? 'قائمة الطعام' : 'GASTRONOMY'}</span>
                      <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter">
                        {language === 'ar' ? 'لمحة من المنيو' : language === 'tr' ? 'Menüden Seçmeler' : 'Menu Highlights'}
                      </h2>
                    </div>
                    <div className="px-6 py-3 bg-orange-500/20 border border-orange-500/20 rounded-2xl backdrop-blur-md text-orange-400 font-black text-sm uppercase tracking-widest">
                      {place.priceRange} Premium
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-6 md:gap-y-10 relative z-10">
                    {place.menuPreview.map((item: any, i: number) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between group/menu border-b border-white/5 pb-8 hover:border-orange-500/30 transition-all gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-4 mb-2">
                            <div className="w-2 h-2 shrink-0 rounded-full bg-orange-500 opacity-0 group-hover/menu:opacity-100 transition-opacity" />
                            <h4 className="text-xl md:text-2xl font-black text-white group-hover/menu:text-orange-400 transition-colors break-words">
                              {item.name}
                            </h4>
                          </div>
                          {item.description && <p className="text-stone-500 text-sm font-medium pl-6">{item.description}</p>}
                        </div>
                        <div className="shrink-0 sm:text-right">
                          <div className="inline-block px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                            <span className="text-xl font-black text-orange-500">
                              {item.price}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-16 pt-10 border-t border-white/5 flex items-center justify-center">
                    <p className="text-stone-500 font-bold text-sm text-center italic">
                      {language === 'ar' ? '*الأسعار قد تتغير حسب الموسم' : language === 'tr' ? '*Fiyatlar mevsime göre değişiklik gösterebilir' : '*Prices may vary by season'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white/70 dark:bg-stone-900/40 backdrop-blur-3xl p-8 rounded-[3rem] shadow-2xl border border-white dark:border-stone-800/50 sticky top-32">
              <h3 className="text-2xl font-black text-stone-900 dark:text-white mb-10 border-b dark:border-stone-800 pb-6 flex items-center gap-3">
                <div className="w-2 h-8 bg-orange-500 rounded-full" />
                {language === 'ar' ? 'معلومات التواصل' : language === 'tr' ? 'Bilgiler' : 'Information'}
              </h3>
              
                  <div className="space-y-10">
                <div className="flex items-start gap-5 group/info">
                  <div className="w-14 h-14 bg-orange-50 dark:bg-orange-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-orange-100 dark:border-orange-500/20 group-hover/info:bg-orange-500/20 transition-all">
                    <Clock size={24} className="text-orange-600 dark:text-orange-400 group-hover/info:scale-110 transition-transform" />
                  </div>
                  <div>
                    <span className="block text-orange-400 dark:text-orange-500/60 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{language === 'ar' ? 'أيام العمل' : 'Working Days'}</span>
                    <span className="text-lg font-black text-stone-900 dark:text-stone-100 leading-tight">
                      {place.workingDays}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-5 group/info">
                  <div className="w-14 h-14 bg-orange-50 dark:bg-orange-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-orange-100 dark:border-orange-500/20 group-hover/info:bg-orange-500/20 transition-all">
                    <Phone size={24} className="text-orange-600 dark:text-orange-400 group-hover/info:scale-110 transition-transform" />
                  </div>
                  <div>
                    <span className="block text-orange-400 dark:text-orange-500/60 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{language === 'ar' ? 'رقم الهاتف' : 'Phone'}</span>
                    <span className="text-lg font-black text-stone-900 dark:text-stone-100 leading-tight">{place.phoneNumber}</span>
                  </div>
                </div>

                <div className="flex items-start gap-5 group/info">
                  <div className="w-14 h-14 bg-orange-50 dark:bg-orange-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-orange-100 dark:border-orange-500/20 group-hover/info:bg-orange-500/20 transition-all">
                    <Tag size={24} className="text-orange-600 dark:text-orange-400 group-hover/info:scale-110 transition-transform" />
                  </div>
                  <div>
                    <span className="block text-orange-400 dark:text-orange-500/60 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{language === 'ar' ? 'نطاق السعر' : 'Price Range'}</span>
                    <span className="text-3xl font-black text-orange-600 dark:text-orange-500">{place.priceRange}</span>
                  </div>
                </div>

                <div className="flex items-start gap-5 group/info">
                  <div className="w-14 h-14 bg-orange-50 dark:bg-orange-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-orange-100 dark:border-orange-500/20 group-hover/info:bg-orange-500/20 transition-all">
                    <Info size={24} className="text-orange-600 dark:text-orange-400 group-hover/info:scale-110 transition-transform" />
                  </div>
                  <div>
                    <span className="block text-orange-400 dark:text-orange-500/60 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{language === 'ar' ? 'نوع المطبخ' : 'Cuisine'}</span>
                    <span className="text-lg font-black text-stone-900 dark:text-stone-100 leading-tight">
                      {place.cuisine}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tips / Insider Info */}
              <div className="mt-12 bg-stone-950 text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group/tips border border-orange-500/20">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl group-hover/tips:bg-orange-500/20 transition-all" />
                <h4 className="flex items-center gap-3 font-black text-xl mb-8 relative z-10 text-orange-500">
                  <Sparkles size={22} className="text-orange-400" />
                  {t.tips}
                </h4>
                <ul className="space-y-6 relative z-10">
                  {place.tips?.map((tip: string, i: number) => (
                    <li key={i} className="flex gap-4 text-sm font-bold text-stone-400 leading-relaxed hover:text-white transition-colors">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12">
        <Reviews placeId={place.id} />
      </div>
    </div>
  );
};

export default RestaurantDetail;

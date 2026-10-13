import React, { useEffect, useState, useRef } from 'react';
import { useParams, useSearchParams, Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPlaceDetails } from '../services/geminiService';
import { PlaceDetails, LoadingState } from '../types';
import { Clock, Calendar, Info, MapPin, Tag, ArrowRight, ArrowLeft, Loader2, AlertCircle, Sparkles, Zap, Map as MapIcon, Landmark, BookOpen, ScrollText, Heart, Star, Utensils, Soup, Share2, Eye } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { usePlaces } from '../contexts/PlacesContext';
import { useTravelStats } from '../hooks/useTravelStats';
import { placesData } from '../data/placesData';
import Skeleton from '../components/Skeleton';
import Reviews from '../components/Reviews';
import PlaceStory from '../components/PlaceStory';
import ShareCardModal from '../components/ShareCardModal';
import PlaceWeather from '../components/PlaceWeather';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { getCityTheme } from '../utils/themeUtils';
import { Capacitor } from '@capacitor/core';
import MobilePlaceDetail from '../components/MobilePlaceDetail';

const PlaceDetail: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const locationState = useLocation();
  const { t, language, dir } = useLanguage();
  const { user, toggleFavoritePlace } = useAuth();
  const { stats, incrementPlaceView, getPlaceViewCount } = usePlaces();
  const { recordPlaceView } = useTravelStats();

  const nameFromUrl = searchParams.get('name');
  const locationImage = locationState.state?.image;

  const basePlace = placesData.find(p => p.id === id);
  const queryNameOrId = basePlace ? basePlace.id : nameFromUrl;

  const { data: place, isLoading, isError, error: queryError } = useQuery({
    queryKey: ['placeDetails', queryNameOrId, language],
    queryFn: () => {
      if (!queryNameOrId) throw new Error(t.name_not_specified);
      return getPlaceDetails(queryNameOrId, language);
    },
    enabled: !!queryNameOrId,
  });

  // AI Feature States
  const [isStoryOpen, setIsStoryOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Immediately increment view count on mount
  useEffect(() => {
    const targetId = id || basePlace?.id;
    if (targetId) {
      const baseline = basePlace?.viewCount || ((basePlace?.favoriteCount || 0) * 3);
      incrementPlaceView(targetId, baseline);
    }
  }, [id, basePlace?.id, incrementPlaceView]);

  // Record place view for personal stats
  useEffect(() => {
    if (place) {
      recordPlaceView(place.id, place.category);
    }
  }, [place?.id]);

  const handleToggleFavorite = async () => {
    if (!user) {
      alert(language === 'tr' ? 'Favoriye eklemek için giriş yapmalısınız.' : language === 'ar' ? 'يجب تسجيل الدخول للإضافة إلى المفضلة' : 'Please log in to add favorites.');
      return;
    }
    await toggleFavoritePlace(place.id);
  };

  const isFavorite = user?.favorites?.includes(id || '') || false;

  const formatAiContent = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      const cleanLine = line.trim();
      if (!cleanLine) return <div key={idx} className="h-4"></div>;
      if (cleanLine.startsWith('###') || cleanLine.startsWith('##')) {
        return <h4 key={idx} className="text-xl font-black text-stone-900 mt-6 mb-3">{cleanLine.replace(/^#+\s*/, '')}</h4>;
      }
      if (cleanLine.startsWith('*') || cleanLine.startsWith('-')) {
        const content = cleanLine.replace(/^[\*\-]\s*/, '')
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-indigo-700">$1</strong>');
        return (
          <div key={idx} className="flex items-start gap-3 mb-2 ps-2">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-2.5 shrink-0"></span>
            <p className="text-stone-600 leading-relaxed font-medium" dangerouslySetInnerHTML={{ __html: content }} />
          </div>
        );
      }
      const formattedPara = cleanLine.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-stone-800">$1</strong>');
      return <p key={idx} className="text-stone-600 leading-relaxed text-lg mb-3 font-medium" dangerouslySetInnerHTML={{ __html: formattedPara }} />;
    });
  };

  const getHeaderImage = () => {
    if (locationImage) return locationImage;
    if (place?.imageUrl) return place.imageUrl;
    if (basePlace?.imageUrl) return basePlace.imageUrl;
    return 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=1600';
  };

  const Arrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  if (isLoading || (!place && !isError && queryNameOrId)) {
    return (
      <div className={`bg-[#FAF9F6] dark:bg-stone-950 min-h-screen pb-24 ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
        <div className="relative h-[60vh] md:h-[70vh] bg-stone-900 overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${getHeaderImage()}')` }}></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6] dark:from-stone-950 via-transparent to-black/60"></div>
          <div className="absolute bottom-0 w-full max-w-7xl mx-auto px-6 pb-12 md:pb-20">
            <Skeleton className="h-12 w-3/4 md:w-1/2 rounded-2xl mb-4 bg-white/20" />
            <Skeleton className="h-8 w-1/3 rounded-xl bg-white/20" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 -mt-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-12">
              <Skeleton className="h-[40vh] w-full rounded-[3.5rem]" />
              <Skeleton className="h-[30vh] w-full rounded-[3.5rem]" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-[50vh] w-full rounded-[3rem]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !place) {
    const errorMessage = queryError?.message || t.error;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-950 px-4">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold">{t.error}</h2>
        <p className="text-stone-600 mt-2 mb-6">{errorMessage}</p>
        <Link to="/explore" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-black">{t.explore}</Link>
      </div>
    );
  }

  const displayLocation = (t.cities as any)[place.location] || place.location;
  const googleMapsUrl = place.lat && place.lng
    ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
    : `https://www.google.com/maps/search/${encodeURIComponent(place.name + ' ' + place.location)}`;

  const cityTheme = getCityTheme(place.location);
  const isAndroid = Capacitor.getPlatform() === 'android';

  if (isAndroid) {
    const placeSchema = {
      "@context": "https://schema.org",
      "@type": "TouristAttraction",
      "name": place.name,
      "description": place.fullDescription || place.description || `Discover ${place.name} in Syria`,
      "image": getHeaderImage(),
      "url": `https://kenuzsyria.com/place/${id || place.id}`,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": displayLocation || place.location || "Syria",
        "addressCountry": "SY"
      },
      "isAccessibleForFree": true,
      "touristType": place.category || "Historical Landmark"
    };

    return (
      <>
        <SEO
          path={`/place/${id || place.id}`}
          title={`${place.name} - ${displayLocation} | Kenuz Syria`}
          description={place.fullDescription ? place.fullDescription.substring(0, 160) : (place.description || `Discover ${place.name} in Syria`)}
          image={getHeaderImage()}
          type="place"
          schema={placeSchema}
        />
        <AnimatePresence>
          {isStoryOpen && (
            <PlaceStory place={place} language={language} onClose={() => setIsStoryOpen(false)} />
          )}
          {isShareModalOpen && (
            <ShareCardModal placeName={place.name} location={displayLocation} imageUrl={getHeaderImage()} onClose={() => setIsShareModalOpen(false)} />
          )}
        </AnimatePresence>
        <MobilePlaceDetail 
          place={place}
          headerImage={getHeaderImage()}
          isFavorite={isFavorite}
          onToggleFavorite={handleToggleFavorite}
          onOpenStory={() => setIsStoryOpen(true)}
          onOpenShare={() => setIsShareModalOpen(true)}
          formatAiContent={formatAiContent}
          displayLocation={displayLocation}
          googleMapsUrl={googleMapsUrl}
          cityTheme={cityTheme}
          t={t}
          language={language}
          dir={dir}
          stats={stats}
          getPlaceViewCount={getPlaceViewCount}
        />
      </>
    );
  }

  const placeSchema = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    "name": place.name,
    "description": place.fullDescription || place.description || `Discover ${place.name} in Syria`,
    "image": getHeaderImage(),
    "url": `https://kenuzsyria.com/place/${id || place.id}`,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": displayLocation || place.location || "Syria",
      "addressCountry": "SY"
    },
    "isAccessibleForFree": true,
    "touristType": place.category || "Historical Landmark"
  };

  return (
    <div
      className={`bg-[#FAF9F6] dark:bg-stone-950 min-h-screen pb-24 ${language === 'ar' ? "font-['Cairo']" : ""}`}
      dir={dir}
    >
      <SEO
        path={`/place/${id || place.id}`}
        title={`${place.name} - ${displayLocation} | Kenuz Syria`}
        description={place.fullDescription ? place.fullDescription.substring(0, 160) : (place.description || `Discover ${place.name} in Syria`)}
        image={getHeaderImage()}
        type="place"
        schema={placeSchema}
      />
      <AnimatePresence>
        {isStoryOpen && (
          <PlaceStory
            place={place}
            language={language}
            onClose={() => setIsStoryOpen(false)}
          />
        )}
        {isShareModalOpen && (
          <ShareCardModal
            placeName={place.name}
            location={displayLocation}
            imageUrl={getHeaderImage()}
            onClose={() => setIsShareModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="relative h-[60vh] md:h-[70vh] bg-stone-900 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${getHeaderImage()}')` }} role="img" aria-label={place.name || "Hero Image"}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6] dark:from-stone-950 via-transparent to-black/60"></div>
        <div className={`absolute inset-0 bg-gradient-to-b ${cityTheme.gradient} opacity-40`}></div>
        <div className="absolute bottom-0 w-full max-w-7xl mx-auto px-6 pb-12 md:pb-20">
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <Link to="/explore" className="inline-flex items-center gap-2 text-white bg-black/40 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-2xl hover:bg-emerald-600 transition-all font-black uppercase text-xs tracking-widest group">
              <Arrow size={16} /> {t.explore}
            </Link>
            <button
              onClick={() => setIsStoryOpen(true)}
              className="inline-flex items-center gap-2 text-white bg-orange-500/90 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-2xl hover:bg-orange-600 transition-all font-black uppercase text-xs tracking-widest animate-pulse shadow-lg shadow-orange-500/40"
            >
              <Sparkles size={16} /> {language === 'tr' ? 'HİKAYEYİ İZLE' : language === 'ar' ? 'شاهد القصة' : 'WATCH STORY'}
            </button>
          </div>
          <h1 className="text-4xl md:text-[80px] font-black text-white mb-4 leading-tight tracking-tighter drop-shadow-xl">{place.name}</h1>
          <div className="flex flex-wrap gap-4 mt-4">
            <div className="flex items-center text-stone-900 dark:text-white text-xl font-black bg-white/90 dark:bg-black/60 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/40 dark:border-stone-800 shadow-lg">
              <MapPin size={24} className={`${dir === 'rtl' ? 'ml-2' : 'mr-2'} text-${cityTheme.primary}`} />
              {displayLocation}
            </div>
            <button
              onClick={handleToggleFavorite}
              className="flex items-center text-stone-900 dark:text-white text-xl font-black bg-white/90 dark:bg-black/60 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/40 dark:border-stone-800 shadow-lg hover:scale-105 transition-transform"
            >
              <Heart size={24} className={`${dir === 'rtl' ? 'ml-2' : 'mr-2'} ${isFavorite ? 'fill-red-500 text-red-500' : 'text-stone-400 dark:text-stone-400'}`} />
              {stats[place.id]?.favoriteCount || 0}
            </button>
            <div 
              className="flex items-center text-stone-900 dark:text-white text-xl font-black bg-white/90 dark:bg-black/60 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/40 dark:border-stone-800 shadow-lg"
              title={`${place.name} - ${getPlaceViewCount(place.id, (place as any).viewCount || basePlace?.viewCount).toLocaleString()} ${(t as any).views || 'Görüntülenme'}`}
            >
              <Eye size={24} className={`${dir === 'rtl' ? 'ml-2' : 'mr-2'} text-emerald-500`} />
              <span>{getPlaceViewCount(place.id, (place as any).viewCount || basePlace?.viewCount).toLocaleString()}</span>
              <span className="text-xs font-bold text-stone-400 ms-2">{(t as any).views || 'Görüntülenme'}</span>
            </div>
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center text-stone-900 dark:text-white text-xl font-black bg-white/90 dark:bg-black/60 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/40 dark:border-stone-800 shadow-lg hover:scale-105 transition-transform"
            >
              <Share2 size={24} className={`${dir === 'rtl' ? 'ml-2' : 'mr-2'} text-stone-600 dark:text-stone-400`} />
            </button>
            <div className="flex items-center bg-white/90 dark:bg-black/60 backdrop-blur-md px-4 rounded-3xl border border-white/40 dark:border-stone-800 shadow-lg hover:scale-105 transition-transform">
              <PlaceWeather locationName={place.location} />
            </div>
            <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center text-white text-xl font-black ${cityTheme.button} px-8 py-4 rounded-3xl shadow-lg transition-all`}>
              <MapIcon size={24} className={`${dir === 'rtl' ? 'ml-2' : 'mr-2'}`} />
              {language === 'ar' ? 'الموقع' : 'LOCATION'}
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-12">

            {/* About Section */}
            <div className="bg-white dark:bg-stone-900 p-10 md:p-14 rounded-[3.5rem] shadow-xl border border-stone-100 dark:border-stone-800">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 ${cityTheme.cardBg.replace('/60', '/30')} text-${cityTheme.primary} rounded-3xl flex items-center justify-center`}>
                    <Info size={28} />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white">{t.about}</h2>
                </div>
              </div>
              <div className="prose prose-stone dark:prose-invert max-w-none text-stone-600 dark:text-stone-300 text-xl md:text-2xl font-medium leading-relaxed">
                {formatAiContent(place.fullDescription)}
              </div>
            </div>

            {/* Architecture */}
            {place.architecture && (
              <div className="bg-white dark:bg-stone-900 p-10 md:p-14 rounded-[3.5rem] shadow-xl border border-stone-100 dark:border-stone-800">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center">
                    <Landmark size={28} />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-stone-900 dark:text-white">{language === 'tr' ? 'Mimari Analiz' : 'Architectural Analysis'}</h2>
                </div>
                <div className="text-stone-600 dark:text-stone-300 text-lg md:text-xl font-medium">
                  {formatAiContent(place.architecture)}
                </div>
              </div>
            )}

            {/* Cultural Significance */}
            {place.culturalSignificance && (
              <div className="bg-indigo-900 text-white p-10 md:p-14 rounded-[3.5rem] shadow-xl relative overflow-hidden">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center">
                    <BookOpen size={28} className="text-indigo-200" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black">{language === 'tr' ? 'Kültürel Miras' : 'Cultural Heritage'}</h2>
                </div>
                <p className="text-indigo-50 text-lg md:text-xl leading-relaxed opacity-90">{place.culturalSignificance}</p>
              </div>
            )}

            {/* Legend Section */}
            {place.legendOrSecret && (
              <div className="bg-amber-50 dark:bg-amber-950/20 p-10 md:p-14 rounded-[3.5rem] border-2 border-amber-200 dark:border-amber-900/30">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-amber-600 text-white rounded-full flex items-center justify-center">
                    <ScrollText size={28} />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-amber-950 dark:text-amber-500">{language === 'tr' ? 'Sırlar ve Efsaneler' : 'Secrets & Legends'}</h2>
                </div>
                <p className="text-amber-900 dark:text-amber-200/80 text-lg md:text-xl font-bold italic border-l-4 border-amber-300 ps-8">{place.legendOrSecret}</p>
              </div>
            )}

            {/* Food Section */}
            {(place.localFoodDescription || place.localFood?.length > 0) && (
              <div className={`${cityTheme.cardBg} p-10 md:p-14 rounded-[3.5rem] border-2 border-${cityTheme.primary}/20 shadow-lg`}>
                <div className="flex items-center gap-4 mb-8">
                  <div className={`w-14 h-14 ${cityTheme.button} text-white rounded-full flex items-center justify-center`}>
                    <Soup size={28} />
                  </div>
                  <h2 className={`text-2xl md:text-4xl font-black ${cityTheme.text}`}>{t.food_title}</h2>
                </div>
                <p className={`${cityTheme.text} opacity-80 text-lg md:text-xl font-bold italic mb-8 ps-8 border-l-4 border-${cityTheme.primary}/30`}>{place.localFoodDescription}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {place.localFood?.map((food: string, idx: number) => (
                    <div key={idx} className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-white/20 flex items-center gap-3 font-black text-stone-800 dark:text-stone-200">
                      <Sparkles size={16} className={`text-${cityTheme.accent}`} /> {food}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4">
            <PlaceWeather locationName={place.location} variant="card" />
            <div className="bg-white dark:bg-stone-900 p-8 rounded-[3rem] shadow-xl border border-stone-100 dark:border-stone-800 sticky top-32">
              <h3 className="text-xl font-black text-stone-900 dark:text-white mb-8 border-b pb-4">{t.visit_info}</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-stone-50 dark:bg-stone-800 rounded-xl flex items-center justify-center shrink-0"><Clock size={20} className="text-stone-600 dark:text-stone-300" /></div>
                  <div>
                    <span className="block font-black text-stone-400 text-[10px] uppercase tracking-widest">{t.opening_hours}</span>
                    <span className="text-stone-900 dark:text-stone-200 font-black">{place.openingHours || '-'}</span>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-stone-50 dark:bg-stone-800 rounded-xl flex items-center justify-center shrink-0"><Tag size={20} className="text-stone-600 dark:text-stone-300" /></div>
                  <div>
                    <span className="block font-black text-stone-400 text-[10px] uppercase tracking-widest">{t.tickets}</span>
                    <span className="text-stone-900 dark:text-stone-200 font-black">{place.ticketPrice || '-'}</span>
                  </div>
                </div>
              </div>
              <div className="mt-8 bg-emerald-950 text-white p-8 rounded-[2.5rem]">
                <h4 className="flex items-center gap-2 font-black mb-4"><Sparkles size={18} className="text-amber-400" /> {t.tips}</h4>
                <ul className="space-y-3">
                  {place.tips?.map((tip: string, idx: number) => (
                    <li key={idx} className="flex gap-3 text-sm font-bold text-emerald-50/80">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-2 shrink-0"></span> {tip}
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

export default PlaceDetail;

import React, { useState, useRef, useCallback } from 'react';
import { PlaceDetails } from '../types';
import {
  MapPin, Heart, Share2, Sparkles, Map as MapIcon, Clock,
  Tag, Landmark, BookOpen, ScrollText, Soup, ChevronLeft, ChevronRight, Eye
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Reviews from './Reviews';
import PlaceWeather from './PlaceWeather';

interface MobilePlaceDetailProps {
  place: PlaceDetails;
  headerImage: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpenStory: () => void;
  onOpenShare: () => void;
  formatAiContent: (text: string) => React.ReactNode;
  displayLocation: string;
  googleMapsUrl: string;
  cityTheme: any;
  t: any;
  language: string;
  dir: string;
  stats: any;
  getPlaceViewCount?: (placeId: string, fallback?: number) => number;
}

const GALLERY_FALLBACKS = [
  'https://images.unsplash.com/photo-1580237072617-771c3ecc4a24?q=80&w=1600',
  'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=1600',
];

const MobilePlaceDetail: React.FC<MobilePlaceDetailProps> = ({
  place, headerImage, isFavorite, onToggleFavorite, onOpenStory, onOpenShare,
  formatAiContent, displayLocation, googleMapsUrl, cityTheme, t, language, dir, stats, getPlaceViewCount
}) => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'about' | 'history' | 'tips' | 'food'>('about');
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);

  // Use real place image + 2 contextual fallbacks
  const gallery = [headerImage, ...GALLERY_FALLBACKS];

  // Track scroll position to update active dot
  const handleGalleryScroll = useCallback(() => {
    if (!galleryRef.current) return;
    const { scrollLeft, clientWidth } = galleryRef.current;
    const idx = Math.round(scrollLeft / clientWidth);
    setActiveGalleryIdx(idx);
  }, []);

  // Theme-aware accent color (avoid Tailwind JIT dynamic class issues)
  const accentColor = cityTheme?.accentHex || '#10b981';

  const tabDef = [
    { key: 'about' as const, label: t.about },
    { key: 'history' as const, label: language === 'ar' ? 'التاريخ' : language === 'tr' ? 'Tarih' : 'History' },
    { key: 'tips' as const, label: t.visit_info },
    ...(place.localFoodDescription || (place.localFood && place.localFood.length > 0)
      ? [{ key: 'food' as const, label: t.food_title }]
      : []),
  ];

  return (
    <div
      className={`bg-stone-50 dark:bg-stone-950 min-h-screen pb-32 font-sans ${language === 'ar' ? "font-['Cairo']" : ""}`}
      dir={dir}
    >

      {/* ── 1. Hero Gallery ── */}
      <div className="relative bg-stone-900 z-0 overflow-hidden" style={{ height: '48vh', minHeight: 300 }}>

        {/* Swipeable scroll-gallery */}
        <div
          ref={galleryRef}
          className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
          onScroll={handleGalleryScroll}
        >
          {gallery.map((img, idx) => (
            <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
                style={{ backgroundImage: `url('${img}')`, transform: activeGalleryIdx === idx ? 'scale(1)' : 'scale(1.05)' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-50 dark:from-stone-950 via-black/5 to-black/45" />
            </div>
          ))}
        </div>

        {/* ── Dots indicator ── */}
        <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-1.5 z-20 pointer-events-none">
          {gallery.map((_, idx) => (
            <div
              key={idx}
              className="rounded-full transition-all duration-300"
              style={{
                width: activeGalleryIdx === idx ? 18 : 6,
                height: 6,
                background: activeGalleryIdx === idx ? '#fff' : 'rgba(255,255,255,0.4)',
              }}
            />
          ))}
        </div>

        {/* ── Top floating controls ── */}
        <div
          className="absolute top-0 left-0 right-0 flex justify-between items-center z-20 px-4"
          style={{ paddingTop: `max(env(safe-area-inset-top, 0px), 16px)`, marginTop: 10 }}
        >
          {/* Back */}
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center text-white border border-white/20 active-press"
          >
            {dir === 'rtl' ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
          </button>

          {/* Right actions */}
          <div className="flex items-center gap-2.5">
            <PlaceWeather locationName={place.location} />
            <button
              onClick={onOpenShare}
              className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center text-white border border-white/20 active-press"
            >
              <Share2 size={18} />
            </button>
            <button
              onClick={onToggleFavorite}
              className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center border border-white/20 active-press"
              style={{ color: isFavorite ? '#ef4444' : 'white' }}
            >
              <Heart size={18} className={isFavorite ? 'fill-red-500' : ''} />
            </button>
          </div>
        </div>
      </div>

      {/* ── 2. Bottom Sheet Content ── */}
      <div className="relative bg-stone-50 dark:bg-stone-950 rounded-t-[2rem] -mt-10 px-5 pt-5 z-10 shadow-[0_-12px_40px_rgba(0,0,0,0.12)]">

        {/* Drag handle */}
        <div className="w-10 h-1 bg-stone-200 dark:bg-stone-700 rounded-full mx-auto mb-5 opacity-80" />

        {/* ── Title & meta ── */}
        <div className="mb-5">
          {/* Location badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full mb-3 border text-xs font-black uppercase tracking-wider"
            style={{
              background: `${accentColor}15`,
              borderColor: `${accentColor}30`,
              color: accentColor
            }}
          >
            <MapPin size={12} />
            {displayLocation}
          </div>

          <h1 className="text-[1.85rem] font-black text-stone-900 dark:text-white leading-tight tracking-tight mb-2">
            {place.name}
          </h1>

          <div className="flex items-center gap-4 text-stone-400 dark:text-stone-500 text-sm font-semibold">
            <span className="flex items-center gap-1.5">
              <Heart size={13} className="text-red-500 fill-red-500" />
              {stats[place.id]?.favoriteCount ?? place.favoriteCount ?? 0} {t.favorites}
            </span>
            <span className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300">
              <Eye size={13} className="text-emerald-500" />
              {(getPlaceViewCount ? getPlaceViewCount(place.id, place.viewCount) : (stats[place.id]?.viewCount || 0)).toLocaleString()} {(t as any).views || 'Görüntülenme'}
            </span>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
          {tabDef.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="flex-shrink-0 px-4 py-2.5 rounded-xl font-black text-sm whitespace-nowrap transition-all duration-200 active-press"
                style={isActive
                  ? { background: accentColor, color: '#fff', boxShadow: `0 4px 14px ${accentColor}40` }
                  : { background: 'transparent', color: '#78716c', border: '1.5px solid #e7e5e4' }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── Tab Contents ── */}
        <div className="min-h-[40vh]">

          {/* About */}
          {activeTab === 'about' && (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-300">
              <PlaceWeather locationName={place.location} variant="card" />
              <div className="text-stone-600 dark:text-stone-300 text-[15px] font-medium leading-relaxed">
                {formatAiContent(place.fullDescription)}
              </div>
            </div>
          )}

          {/* History */}
          {activeTab === 'history' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
              {place.architecture && (
                <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl shadow-sm border border-stone-100 dark:border-stone-800">
                  <h3 className="flex items-center gap-2 text-base font-black text-stone-900 dark:text-white mb-3">
                    <Landmark size={18} className="text-blue-500" />
                    {language === 'tr' ? 'Mimari' : language === 'ar' ? 'العمارة' : 'Architecture'}
                  </h3>
                  <div className="text-stone-600 dark:text-stone-300 text-sm font-medium leading-relaxed">
                    {formatAiContent(place.architecture)}
                  </div>
                </div>
              )}
              {place.culturalSignificance && (
                <div className="bg-indigo-50 dark:bg-indigo-950/30 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900/50">
                  <h3 className="flex items-center gap-2 text-base font-black text-indigo-900 dark:text-indigo-400 mb-3">
                    <BookOpen size={18} />
                    {language === 'tr' ? 'Kültürel Miras' : language === 'ar' ? 'التراث الثقافي' : 'Cultural Heritage'}
                  </h3>
                  <p className="text-indigo-800 dark:text-indigo-200 text-sm leading-relaxed">{place.culturalSignificance}</p>
                </div>
              )}
              {place.legendOrSecret && (
                <div className="bg-amber-50 dark:bg-amber-950/20 p-5 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                  <h3 className="flex items-center gap-2 text-base font-black text-amber-900 dark:text-amber-500 mb-3">
                    <ScrollText size={18} />
                    {language === 'tr' ? 'Sırlar & Efsaneler' : language === 'ar' ? 'الأساطير' : 'Legends'}
                  </h3>
                  <p className="text-amber-800 dark:text-amber-200/90 text-sm font-bold italic leading-relaxed">{place.legendOrSecret}</p>
                </div>
              )}
            </div>
          )}

          {/* Tips */}
          {activeTab === 'tips' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl shadow-sm border border-stone-100 dark:border-stone-800 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-stone-50 dark:bg-stone-800 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock size={17} className="text-stone-500 dark:text-stone-400" />
                  </div>
                  <div>
                    <span className="block font-black text-stone-400 text-[10px] uppercase tracking-widest mb-0.5">{t.opening_hours}</span>
                    <span className="text-stone-900 dark:text-stone-100 font-bold text-sm">{place.openingHours || '-'}</span>
                  </div>
                </div>
                <div className="h-px bg-stone-100 dark:bg-stone-800" />
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-stone-50 dark:bg-stone-800 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Tag size={17} className="text-stone-500 dark:text-stone-400" />
                  </div>
                  <div>
                    <span className="block font-black text-stone-400 text-[10px] uppercase tracking-widest mb-0.5">{t.tickets}</span>
                    <span className="text-stone-900 dark:text-stone-100 font-bold text-sm">{place.ticketPrice || '-'}</span>
                  </div>
                </div>
              </div>

              {place.tips && place.tips.length > 0 && (
                <div className="bg-emerald-950 text-white p-5 rounded-2xl">
                  <h4 className="flex items-center gap-2 font-black mb-4 text-sm">
                    <Sparkles size={15} className="text-amber-400" />
                    {t.tips}
                  </h4>
                  <ul className="space-y-3">
                    {place.tips.map((tip: string, idx: number) => (
                      <li key={idx} className="flex gap-3 text-[13px] font-semibold text-emerald-50/90 leading-relaxed">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-2 shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Food */}
          {activeTab === 'food' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
              <div
                className="p-5 rounded-2xl text-white shadow-lg"
                style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)` }}
              >
                <h3 className="flex items-center gap-2 text-base font-black mb-3">
                  <Soup size={18} /> {t.food_title}
                </h3>
                <p className="text-sm font-medium italic opacity-90 mb-4 leading-relaxed">{place.localFoodDescription}</p>
                <div className="flex flex-wrap gap-2">
                  {place.localFood?.map((food: string, idx: number) => (
                    <span key={idx} className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-black">
                      {food}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Reviews — always shown below tabs */}
          <div className="mt-8 mb-4">
            <Reviews placeId={place.id} />
          </div>
        </div>
      </div>

      {/* ── 3. Sticky Bottom Actions (safe area aware) ── */}
      <div
        className="fixed bottom-0 inset-x-0 z-50 bg-stone-50/95 dark:bg-stone-950/95 backdrop-blur-xl border-t border-stone-100 dark:border-white/8 px-4 pt-3"
        style={{ paddingBottom: `max(env(safe-area-inset-bottom, 0px), 12px)` }}
      >
        <div className="flex gap-3 max-w-lg mx-auto">
          <button
            onClick={onOpenStory}
            className="flex-1 bg-stone-900 dark:bg-white text-white dark:text-stone-900 rounded-2xl py-[14px] flex items-center justify-center gap-2 font-black shadow-lg active-press"
          >
            <Sparkles size={16} className="text-amber-400 dark:text-amber-500" />
            {language === 'tr' ? 'Hikayesi' : language === 'ar' ? 'القصة' : 'Story'}
          </button>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-2xl py-[14px] flex items-center justify-center gap-2 font-black shadow-lg active-press text-white"
            style={{ background: accentColor, boxShadow: `0 8px 20px ${accentColor}40` }}
          >
            <MapIcon size={16} />
            {language === 'ar' ? 'الموقع' : language === 'tr' ? 'Konum' : 'Location'}
          </a>
        </div>
      </div>

    </div>
  );
};

export default MobilePlaceDetail;

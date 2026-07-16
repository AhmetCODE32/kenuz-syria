import React, { useState } from 'react';
import { PlaceDetails } from '../types';
import { ArrowLeft, ArrowRight, MapPin, Heart, Share2, Sparkles, Map as MapIcon, Info, Clock, Tag, Landmark, BookOpen, ScrollText, Soup, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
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
}

const MobilePlaceDetail: React.FC<MobilePlaceDetailProps> = ({
  place, headerImage, isFavorite, onToggleFavorite, onOpenStory, onOpenShare,
  formatAiContent, displayLocation, googleMapsUrl, cityTheme, t, language, dir, stats
}) => {
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'about' | 'history' | 'tips' | 'food'>('about');
  
  // Simulated gallery (using headerImage and high quality fallback images)
  const gallery = [
    headerImage,
    'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=1600',
    'https://images.unsplash.com/photo-1585060544812-6b45742d762f?q=80&w=1600'
  ];

  return (
    <div className={`bg-stone-50 dark:bg-stone-950 min-h-screen pb-28 font-sans ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      
      {/* 1. Header Image Gallery (Carousel) & Top Nav */}
      <div className="relative h-[45vh] w-full bg-stone-900 z-0 overflow-hidden">
        
        {/* Swipeable Gallery */}
        <div className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar">
          {gallery.map((img, idx) => (
            <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative">
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${img}')` }}></div>
              <div className="absolute inset-0 bg-gradient-to-t from-stone-50 dark:from-stone-950 via-black/10 to-black/50"></div>
            </div>
          ))}
        </div>

        {/* Gallery Dots Indicator */}
        <div className="absolute bottom-16 left-0 right-0 flex justify-center gap-1.5 z-20 pointer-events-none">
          {gallery.map((_, idx) => (
            <div key={idx} className={`w-1.5 h-1.5 rounded-full ${idx === 0 ? 'bg-white' : 'bg-white/40'}`}></div>
          ))}
        </div>
        
        {/* Floating Action Buttons */}
        <div className="absolute top-12 left-4 right-4 flex justify-between items-center z-20">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/20 active:scale-95 transition-transform"
          >
            {dir === 'rtl' ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
          </button>
          
          <div className="flex items-center gap-3">
            <PlaceWeather locationName={place.location} />
            <button 
              onClick={onOpenShare}
              className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/20 active:scale-95 transition-transform"
            >
              <Share2 size={20} />
            </button>
            <button onClick={onToggleFavorite} className="w-10 h-10 bg-black/30 backdrop-blur-xl rounded-full flex items-center justify-center text-white border border-white/20 active:scale-95 transition-transform shadow-lg">
              <Heart size={18} className={isFavorite ? 'fill-red-500 text-red-500' : 'text-white'} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Bottom Sheet Content Container */}
      <div className="relative bg-stone-50 dark:bg-stone-950 rounded-t-[2.5rem] -mt-12 px-6 pt-6 z-10 shadow-[0_-15px_40px_rgba(0,0,0,0.15)] border-t border-white/10">
        
        {/* Drag Handle */}
        <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto mb-6 opacity-70"></div>
        
        {/* Title & Basic Info */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-${cityTheme.primary}/10 text-${cityTheme.primary} border border-${cityTheme.primary}/20`}>
              <MapPin size={14} /> {displayLocation}
            </span>
          </div>
          <h1 className="text-3xl font-black text-stone-900 dark:text-white leading-tight mb-2">{place.name}</h1>
          <p className="text-stone-500 dark:text-stone-400 font-medium text-sm flex items-center gap-4">
             <span className="flex items-center gap-1"><Heart size={14} className="text-red-500 fill-red-500" /> {stats[place.id]?.favoriteCount || 0} {t.favorites}</span>
          </p>
        </div>

        {/* 3. Horizontal Tabs */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 mb-6 border-b border-stone-200 dark:border-stone-800 pb-2">
          <button 
            onClick={() => setActiveTab('about')}
            className={`px-5 py-2.5 rounded-2xl font-black text-sm whitespace-nowrap transition-colors ${activeTab === 'about' ? `bg-${cityTheme.primary} text-white` : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400'}`}
          >
            {t.about}
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-5 py-2.5 rounded-2xl font-black text-sm whitespace-nowrap transition-colors ${activeTab === 'history' ? `bg-${cityTheme.primary} text-white` : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400'}`}
          >
            {language === 'ar' ? 'التاريخ' : language === 'tr' ? 'Tarih' : 'History'}
          </button>
          <button 
            onClick={() => setActiveTab('tips')}
            className={`px-5 py-2.5 rounded-2xl font-black text-sm whitespace-nowrap transition-colors ${activeTab === 'tips' ? `bg-${cityTheme.primary} text-white` : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400'}`}
          >
            {t.visit_info}
          </button>
          {(place.localFoodDescription || (place.localFood && place.localFood.length > 0)) && (
            <button 
              onClick={() => setActiveTab('food')}
              className={`px-5 py-2.5 rounded-2xl font-black text-sm whitespace-nowrap transition-colors ${activeTab === 'food' ? `bg-${cityTheme.primary} text-white` : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400'}`}
            >
              {t.food_title}
            </button>
          )}
        </div>

        {/* 4. Tab Contents */}
        <div className="min-h-[40vh]">
          {activeTab === 'about' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <PlaceWeather locationName={place.location} variant="card" />
              <div className="prose prose-stone dark:prose-invert max-w-none text-stone-600 dark:text-stone-300 text-base font-medium leading-relaxed">
                {formatAiContent(place.fullDescription)}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              {place.architecture && (
                <div className="bg-white dark:bg-stone-900 p-6 rounded-3xl shadow-sm border border-stone-100 dark:border-stone-800">
                  <h3 className="flex items-center gap-2 text-lg font-black text-stone-900 dark:text-white mb-3">
                    <Landmark size={20} className="text-blue-500" /> {language === 'tr' ? 'Mimari' : 'Architecture'}
                  </h3>
                  <div className="text-stone-600 dark:text-stone-300 text-sm font-medium">{formatAiContent(place.architecture)}</div>
                </div>
              )}
              {place.culturalSignificance && (
                <div className="bg-indigo-50 dark:bg-indigo-950/30 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-900/50">
                  <h3 className="flex items-center gap-2 text-lg font-black text-indigo-900 dark:text-indigo-400 mb-3">
                    <BookOpen size={20} /> {language === 'tr' ? 'Kültürel Miras' : 'Cultural Heritage'}
                  </h3>
                  <p className="text-indigo-800 dark:text-indigo-200 text-sm leading-relaxed">{place.culturalSignificance}</p>
                </div>
              )}
              {place.legendOrSecret && (
                <div className="bg-amber-50 dark:bg-amber-950/20 p-6 rounded-3xl border border-amber-100 dark:border-amber-900/30">
                  <h3 className="flex items-center gap-2 text-lg font-black text-amber-900 dark:text-amber-500 mb-3">
                    <ScrollText size={20} /> {language === 'tr' ? 'Sırlar & Efsaneler' : 'Legends'}
                  </h3>
                  <p className="text-amber-800 dark:text-amber-200/90 text-sm font-bold italic">{place.legendOrSecret}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tips' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="bg-white dark:bg-stone-900 p-6 rounded-3xl shadow-sm border border-stone-100 dark:border-stone-800 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-stone-50 dark:bg-stone-800 rounded-xl flex items-center justify-center shrink-0"><Clock size={18} className="text-stone-600 dark:text-stone-300" /></div>
                  <div>
                    <span className="block font-black text-stone-400 text-[10px] uppercase tracking-widest">{t.opening_hours}</span>
                    <span className="text-stone-900 dark:text-stone-200 font-black text-sm">{place.openingHours || '-'}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-stone-50 dark:bg-stone-800 rounded-xl flex items-center justify-center shrink-0"><Tag size={18} className="text-stone-600 dark:text-stone-300" /></div>
                  <div>
                    <span className="block font-black text-stone-400 text-[10px] uppercase tracking-widest">{t.tickets}</span>
                    <span className="text-stone-900 dark:text-stone-200 font-black text-sm">{place.ticketPrice || '-'}</span>
                  </div>
                </div>
              </div>

              {place.tips && place.tips.length > 0 && (
                <div className="bg-emerald-950 text-white p-6 rounded-3xl">
                  <h4 className="flex items-center gap-2 font-black mb-4 text-sm"><Sparkles size={16} className="text-amber-400" /> {t.tips}</h4>
                  <ul className="space-y-3">
                    {place.tips.map((tip: string, idx: number) => (
                      <li key={idx} className="flex gap-3 text-xs font-bold text-emerald-50/90 leading-relaxed">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-1.5 shrink-0"></span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'food' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
               <div className={`bg-gradient-to-br ${cityTheme.gradient} p-6 rounded-3xl text-white shadow-lg`}>
                  <h3 className="flex items-center gap-2 text-lg font-black mb-3">
                    <Soup size={20} /> {t.food_title}
                  </h3>
                  <p className="text-sm font-medium italic opacity-90 mb-4">{place.localFoodDescription}</p>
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

          {/* Review Section */}
          <div className="mt-10 mb-8">
            <Reviews placeId={place.id} />
          </div>
        </div>

      </div>

      {/* Sticky Bottom Actions */}
      <div className="fixed bottom-0 inset-x-0 p-4 bg-gradient-to-t from-stone-50 via-stone-50 to-transparent dark:from-stone-950 dark:via-stone-950 z-50">
         <div className="flex gap-3 max-w-lg mx-auto">
           <button 
             onClick={onOpenStory}
             className="flex-1 bg-stone-900 dark:bg-white text-white dark:text-stone-900 rounded-2xl py-4 flex items-center justify-center gap-2 font-black shadow-xl active:scale-95 transition-transform"
           >
             <Sparkles size={18} className="text-amber-400 dark:text-amber-500" />
             {language === 'tr' ? 'Hikayesi' : language === 'ar' ? 'القصة' : 'Story'}
           </button>
           <a 
             href={googleMapsUrl} 
             target="_blank" 
             rel="noopener noreferrer"
             className={`flex-1 ${cityTheme.button} text-white rounded-2xl py-4 flex items-center justify-center gap-2 font-black shadow-xl active:scale-95 transition-transform`}
           >
             <MapIcon size={18} />
             {language === 'ar' ? 'الموقع' : 'Location'}
           </a>
         </div>
      </div>

    </div>
  );
};

export default MobilePlaceDetail;

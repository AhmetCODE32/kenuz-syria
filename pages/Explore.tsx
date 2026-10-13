import React, { useState, useEffect } from 'react';
import { Search, MapPin, Map as MapIcon, LayoutGrid, ChevronRight, ChevronLeft, Database, Eye } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import PlaceCard from '../components/PlaceCard';
import InteractiveMap from '../components/InteractiveMap';
import { useLanguage } from '../contexts/LanguageContext';
import { usePlaces } from '../contexts/PlacesContext';
import { placesData } from '../data/placesData';

const CITIES_LIST_KEY = "all";
const ITEMS_PER_PAGE = 12;

const Explore: React.FC = () => {
  const { t, language, dir } = useLanguage();
  const { userLocation, requestLocation, isRequestingLocation, calculateDistance, locationError, stats, getPlaceViewCount } = usePlaces();
  const [searchParams, setSearchParams] = useSearchParams();
  const scrollRefCats = React.useRef<HTMLDivElement>(null);
  const scrollRefCities = React.useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [sortBy, setSortBy] = useState<'default' | 'views'>('default');
  const scroll = (ref: React.RefObject<HTMLDivElement>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = 300;
      const finalDirection = dir === 'rtl' ? (direction === 'left' ? 1 : -1) : (direction === 'left' ? -1 : 1);
      ref.current.scrollBy({ left: scrollAmount * finalDirection, behavior: 'smooth' });
    }
  };
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
  const [filter, setFilter] = useState<'All' | 'History' | 'Museum' | 'Nature' | 'City' | 'Restaurant'>(() => {
    const cat = searchParams.get('category');
    return ['History', 'Museum', 'Nature', 'City', 'Restaurant'].includes(cat || '') ? (cat as any) : 'All';
  });
  const [cityFilter, setCityFilter] = useState<string>(() => searchParams.get('city') || CITIES_LIST_KEY);
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const p = parseInt(searchParams.get('page') || '1', 10);
    return isNaN(p) || p < 1 ? 1 : p;
  });

  const cityKeys = Object.keys(t.cities);

  const isNearMe = searchParams.get('nearMe') === 'true';

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam && ['History', 'Museum', 'Nature', 'City', 'Restaurant'].includes(categoryParam)) {
      setFilter(categoryParam as any);
    }

    const pageParam = parseInt(searchParams.get('page') || '1', 10);
    if (!isNaN(pageParam) && pageParam >= 1) {
      setCurrentPage(pageParam);
    }
    
    if (isNearMe && !userLocation && !isRequestingLocation && !locationError) {
      requestLocation();
    }
  }, [searchParams, isNearMe, userLocation, isRequestingLocation, locationError, requestLocation]);

  // Update URL params whenever state changes
  const updateUrlParams = (newFilter: string, newCity: string, newSearch: string, newPage: number) => {
    const params: Record<string, string> = {};
    if (newFilter !== 'All') params.category = newFilter;
    if (newCity !== CITIES_LIST_KEY) params.city = newCity;
    if (newSearch) params.search = newSearch;
    if (newPage > 1) params.page = String(newPage);
    if (isNearMe) params.nearMe = 'true';
    setSearchParams(params, { replace: true });
  };

  useEffect(() => {
    setCurrentPage(1);
    updateUrlParams(filter, cityFilter, searchTerm, 1);
  }, [searchTerm, filter, cityFilter]);

  const filteredPlaces = placesData.filter(place => {
    const s = searchTerm.toLowerCase();

    // Check multiple language fields for search
    const matchesSearch =
      place.name.toLowerCase().includes(s) ||
      (place.nameEn && place.nameEn.toLowerCase().includes(s)) ||
      (place.nameTr && place.nameTr.toLowerCase().includes(s)) ||
      place.description.toLowerCase().includes(s) ||
      (place.descriptionEn && place.descriptionEn.toLowerCase().includes(s)) ||
      (place.descriptionTr && place.descriptionTr.toLowerCase().includes(s)) ||
      place.location.toLowerCase().includes(s);

    const matchesFilter = filter === 'All' || place.category === filter;
    const matchesCity = cityFilter === CITIES_LIST_KEY || place.location === cityFilter;

    return matchesSearch && matchesFilter && matchesCity;
  });

  if (isNearMe && userLocation) {
    filteredPlaces.sort((a, b) => {
      // Fallback to Infinity if lat/lng is missing so they appear at the bottom
      const latA = a.lat !== undefined ? a.lat : Infinity;
      const lngA = a.lng !== undefined ? a.lng : Infinity;
      const latB = b.lat !== undefined ? b.lat : Infinity;
      const lngB = b.lng !== undefined ? b.lng : Infinity;
      
      if (latA === Infinity || latB === Infinity) {
         if (latA === Infinity && latB !== Infinity) return 1;
         if (latA !== Infinity && latB === Infinity) return -1;
         return 0;
      }

      const distA = calculateDistance(userLocation.latitude, userLocation.longitude, latA, lngA);
      const distB = calculateDistance(userLocation.latitude, userLocation.longitude, latB, lngB);
      return distA - distB;
    });
  } else if (sortBy === 'views') {
    filteredPlaces.sort((a, b) => {
      const viewsA = getPlaceViewCount(a.id, a.viewCount);
      const viewsB = getPlaceViewCount(b.id, b.viewCount);
      return viewsB - viewsA;
    });
  }

  const totalPages = Math.ceil(filteredPlaces.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentPlaces = filteredPlaces.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    updateUrlParams(filter, cityFilter, searchTerm, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ArrowPrev = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const ArrowNext = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const scrollAmount = e.deltaY;
    container.scrollTo({
      left: container.scrollLeft + (dir === 'rtl' ? -scrollAmount : scrollAmount),
      behavior: 'auto'
    });
  };

  return (
    <div
      className={`bg-[#FAF9F6] dark:bg-stone-950 min-h-screen py-12 px-4 pb-24 animate-fade-in ${language === 'ar' ? "font-['Cairo']" : ""}`}
      dir={dir}
    >
      <SEO 
        path="/explore" 
        title={`${t.explore} - ${t.explore_title} | Kenuz Syria`} 
        description={`${t.explore_subtitle_p1} ${placesData.length} ${t.explore_subtitle_p2}`} 
      />
      <div className="max-w-7xl mx-auto pt-20">
        <div className={`mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
          <div>
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-500 mb-4">
              <LayoutGrid size={20} />
              <span className="text-xs font-black uppercase tracking-[0.2em]">{t.explore}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white mb-4">
              {t.explore_title}
            </h1>
            <p className="text-stone-500 dark:text-stone-400 max-w-2xl text-lg">
              {t.explore_subtitle_p1} {placesData.length} {t.explore_subtitle_p2}
            </p>
          </div>
          </div>


        </div>

        {isRequestingLocation && (
          <div className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400 p-4 rounded-2xl mb-8 flex items-center justify-center gap-3 animate-pulse shadow-sm">
            <MapPin className="animate-bounce" />
            <span className="font-bold">{language === 'ar' ? 'جاري تحديد موقعك...' : language === 'tr' ? 'Konumunuz bulunuyor...' : 'Finding your location...'}</span>
          </div>
        )}
        {locationError && isNearMe && (
          <div className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 p-4 rounded-2xl mb-8 flex items-center justify-center gap-3 shadow-sm">
            <span className="font-bold">{locationError}</span>
          </div>
        )}

        <div className="bg-white dark:bg-stone-900 p-6 rounded-[2.5rem] shadow-xl shadow-stone-200/40 dark:shadow-black/20 border border-stone-100 dark:border-stone-800 mb-12">
          <div className="flex flex-col lg:flex-row gap-6 items-center">
            <div className="flex-[2] min-w-0 lg:min-w-[300px] w-full relative">
              <input
                type="text"
                placeholder={t.search_placeholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full bg-stone-50 dark:bg-stone-950 border-none ${dir === 'rtl' ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-5 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-stone-800 dark:text-stone-100 text-lg shadow-inner`}
              />
              <Search className={`absolute ${dir === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500`} size={24} />
            </div>
            
            <div className="flex-[1] min-w-0 w-full relative">
              <select
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className={`w-full bg-stone-50 dark:bg-stone-950 border-none px-6 py-5 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-stone-800 dark:text-stone-100 text-lg shadow-inner cursor-pointer appearance-none ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
              >
                <option value={CITIES_LIST_KEY}>{t.filter_all || 'Tüm Şehirler'}</option>
                {cityKeys.map(city => (
                  <option key={city} value={city}>{t.cities[city as keyof typeof t.cities]}</option>
                ))}
              </select>
              <div className={`absolute ${dir === 'rtl' ? 'left-6' : 'right-6'} top-1/2 -translate-y-1/2 pointer-events-none`}>
                <MapPin className="text-stone-400 dark:text-stone-500" size={24} />
              </div>
            </div>
            <div className="flex-[3] min-w-0 w-full overflow-hidden relative group/filters">
              <button 
                onClick={() => scroll(scrollRefCats, 'left')}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-full shadow-lg border border-stone-100 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all opacity-0 group-hover/filters:opacity-100 hidden lg:flex`}
              >
                <ChevronLeft size={18} />
              </button>
              <div 
                ref={scrollRefCats}
                className="flex gap-2 overflow-x-auto pb-4 emerald-scrollbar scroll-smooth w-full items-center px-2"
                onWheel={handleWheel}
              >
                {['All', 'History', 'Museum', 'Nature', 'Restaurant'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilter(cat as any)}
                    className={`px-6 py-4 rounded-2xl text-xs font-black whitespace-nowrap transition-all uppercase tracking-widest ${filter === cat
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 dark:shadow-none'
                      : 'bg-stone-50 dark:bg-stone-800 text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-700'
                      }`}
                  >
                    {cat === 'All' ? t.filter_all :
                      cat === 'History' ? t.filter_history :
                        cat === 'Museum' ? t.filter_museum : 
                          cat === 'Nature' ? t.filter_nature : t.filter_restaurant}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => scroll(scrollRefCats, 'right')}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-full shadow-lg border border-stone-100 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all opacity-0 group-hover/filters:opacity-100 hidden lg:flex`}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            
            {/* Sort by Most Viewed */}
            <button
              onClick={() => {
                setSortBy(prev => prev === 'views' ? 'default' : 'views');
                setCurrentPage(1);
              }}
              className={`px-5 py-3.5 rounded-2xl text-xs font-black whitespace-nowrap transition-all uppercase tracking-wider flex items-center gap-2 shrink-0 border ${
                sortBy === 'views'
                  ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-500/25'
                  : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:border-amber-400'
              }`}
              title={language === 'tr' ? 'En çok görüntülenen yerlere göre sırala' : language === 'ar' ? 'ترتيب حسب الأكثر مشاهدة' : 'Sort by most viewed'}
            >
              <Eye size={16} className={sortBy === 'views' ? 'text-white' : 'text-amber-500'} />
              <span className="hidden sm:inline">{(t as any).most_viewed || 'En Çok Görüntülenenler'}</span>
            </button>

            {/* View Mode Toggle */}
            <div className="flex bg-stone-100 dark:bg-stone-950 p-1.5 rounded-2xl shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 rounded-xl flex items-center justify-center transition-all ${
                  viewMode === 'grid' 
                    ? 'bg-white dark:bg-stone-800 text-emerald-600 dark:text-emerald-400 shadow-md' 
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                }`}
                title={language === 'tr' ? 'Kart Görünümü' : 'Grid View'}
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-3 rounded-xl flex items-center justify-center transition-all ${
                  viewMode === 'map' 
                    ? 'bg-white dark:bg-stone-800 text-emerald-600 dark:text-emerald-400 shadow-md' 
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                }`}
                title={language === 'tr' ? 'Harita Görünümü' : 'Map View'}
              >
                <MapIcon size={20} />
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'map' && (
          <div className="w-full relative mb-16 bg-stone-50 dark:bg-stone-900/40 rounded-[2.5rem] overflow-hidden shadow-2xl border border-stone-100 dark:border-stone-800 p-2 animate-fade-in-up">
            <InteractiveMap 
              places={filteredPlaces}
              selectedCity={cityFilter}
            />
          </div>
        )}

        {viewMode === 'grid' && currentPlaces.length > 0 && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8 mb-16">
              {currentPlaces.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex flex-col items-center gap-4 mt-12">
                <div className="flex items-center justify-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => goToPage(currentPage - 1)}
                    className="p-3 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-emerald-50 dark:hover:bg-emerald-900 hover:text-emerald-600 dark:hover:text-emerald-400 disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-stone-800 transition-all shadow-sm"
                  >
                    <ArrowPrev size={20} />
                  </button>
                  <div className="flex gap-2">
                    {[...Array(totalPages)].map((_, i) => {
                      const pageNum = i + 1;
                      if (
                        totalPages > 7 &&
                        pageNum !== 1 &&
                        pageNum !== totalPages &&
                        Math.abs(pageNum - currentPage) > 2
                      ) {
                        if (pageNum === 2 || pageNum === totalPages - 1) return <span key={pageNum} className="px-2 self-center">...</span>;
                        return null;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => goToPage(pageNum)}
                          className={`w-12 h-12 rounded-xl text-sm font-black transition-all ${currentPage === pageNum
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 dark:shadow-none'
                            : 'bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => goToPage(currentPage + 1)}
                    className="p-3 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-emerald-50 dark:hover:bg-emerald-900 hover:text-emerald-600 dark:hover:text-emerald-400 disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-stone-800 transition-all shadow-sm"
                  >
                    <ArrowNext size={20} />
                  </button>
                </div>
                <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">
                  {t.page} {currentPage} / {totalPages} • {filteredPlaces.length} {t.destination}
                </p>
              </div>
            )}
          </div>
        )}
        
        {viewMode === 'grid' && currentPlaces.length === 0 && (
          <div className="text-center py-32 bg-white dark:bg-stone-900 rounded-[3rem] border border-stone-100 dark:border-stone-800">
            <div className="w-20 h-20 bg-stone-50 dark:bg-stone-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search size={32} className="text-stone-300 dark:text-stone-600" />
            </div>
            <h3 className="text-2xl font-black text-stone-900 dark:text-white mb-2">{t.no_results}</h3>
            <button
              onClick={() => { setFilter('All'); setCityFilter(CITIES_LIST_KEY); setSearchTerm('') }}
              className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all"
            >
              {t.reset_filters}
            </button>
          </div>
        )}
      </div>
      <style>{`
      /* Custom Premium Scrollbars */
      .emerald-scrollbar::-webkit-scrollbar {
        display: block !important;
        height: 5px !important;
      }
      .emerald-scrollbar::-webkit-scrollbar-track {
        background: rgba(16, 185, 129, 0.05) !important;
        border-radius: 10px !important;
      }
      .emerald-scrollbar::-webkit-scrollbar-thumb {
        background: #10b981 !important;
        border-radius: 10px !important;
      }

      .orange-scrollbar::-webkit-scrollbar {
        display: block !important;
        height: 5px !important;
      }
      .orange-scrollbar::-webkit-scrollbar-track {
        background: rgba(249, 115, 22, 0.05) !important;
        border-radius: 10px !important;
      }
      .orange-scrollbar::-webkit-scrollbar-thumb {
        background: #f97316 !important;
        border-radius: 10px !important;
      }

      .no-scrollbar::-webkit-scrollbar { display: none; }
      .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Explore;

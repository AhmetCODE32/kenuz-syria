
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { restaurantsData } from '../data/restaurantsData';
import PlaceCard from '../components/PlaceCard';
import MapView from '../components/MapView';
import { Utensils, Search, MapPin, Star, Filter, ChevronLeft, ChevronRight, LayoutGrid, Map as MapIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';

const Restaurants: React.FC = () => {
  const { t, dir } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      const finalDirection = dir === 'rtl' ? (direction === 'left' ? 1 : -1) : (direction === 'left' ? -1 : 1);
      scrollRef.current.scrollBy({ left: scrollAmount * finalDirection, behavior: 'smooth' });
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const scrollAmount = e.deltaY;
    container.scrollTo({
      left: container.scrollLeft + (dir === 'rtl' ? -scrollAmount : scrollAmount),
      behavior: 'auto'
    });
  };

  // Filter only restaurants
  const allRestaurants = restaurantsData.filter(place => place.category === 'Restaurant');
  
  // Use all cities from translations, avoiding duplicates for 'All'
  const cityKeys = ['All', ...Object.keys(t.cities).filter(key => key.toLowerCase() !== 'all')];

  const filteredRestaurants = allRestaurants.filter(r => {
    const matchesSearch = 
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.nameEn?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.nameTr?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCity = selectedCity === 'All' || r.locationEn === selectedCity || r.location === selectedCity;
    
    return matchesSearch && matchesCity;
  });

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 pt-32 pb-20">
      <SEO 
        path="/restaurants" 
        title={`${t.cat_restaurant} - أفضل مطاعم سوريا | Kenuz Syria`} 
        description={t.cat_restaurant_desc || "Suriye'nin en meşhur restoranları ve lezzet durakları"} 
        type="website"
      />
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 text-orange-500 mb-4"
            >
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-2xl">
                <Utensils size={28} />
              </div>
              <span className="text-sm font-black uppercase tracking-[0.3em]">{t.cat_restaurant}</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-6xl font-black text-stone-900 dark:text-white tracking-tighter"
            >
              {t.home_food_title}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-stone-500 dark:text-stone-400 mt-4 max-w-2xl"
            >
              {t.cat_restaurant_desc}
            </motion.p>
          </div>

          <div className="bg-white dark:bg-stone-900 p-1.5 rounded-2xl border border-stone-200 dark:border-stone-800 flex shadow-sm">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black transition-all ${viewMode === 'grid' ? 'bg-orange-500 text-white shadow-lg' : 'text-stone-400 hover:text-stone-900 dark:hover:text-white'}`}
            >
              <LayoutGrid size={16} />
              {t.grid_view || 'Grid'}
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black transition-all ${viewMode === 'map' ? 'bg-orange-500 text-white shadow-lg' : 'text-stone-400 hover:text-stone-900 dark:hover:text-white'}`}
            >
              <MapIcon size={16} />
              {t.view_on_map || 'Map'}
            </button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-[2.5rem] shadow-xl shadow-stone-200/40 dark:shadow-black/20 border border-stone-100 dark:border-stone-800 mb-12">
          <div className="flex flex-col lg:flex-row gap-6 items-center">
            <div className="flex-[2] min-w-0 lg:min-w-[450px] w-full relative">
              <input
                type="text"
                placeholder={t.search_placeholder || "Search restaurants..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full bg-stone-50 dark:bg-stone-950 border-none ${dir === 'rtl' ? 'pr-14 pl-6' : 'pl-14 pr-6'} py-5 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold text-stone-800 dark:text-stone-100 text-lg shadow-inner`}
              />
              <Search className={`absolute ${dir === 'rtl' ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500`} size={24} />
            </div>
            
            <div className="flex-[3] min-w-0 w-full overflow-hidden relative group/cities">
              <button 
                onClick={() => scroll('left')}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-full shadow-lg border border-stone-100 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:text-orange-600 dark:hover:text-orange-400 transition-all opacity-0 group-hover/cities:opacity-100 hidden lg:flex`}
              >
                <ChevronLeft size={18} />
              </button>
              <div 
                ref={scrollRef}
                className="flex gap-2 overflow-x-auto pb-4 orange-scrollbar scroll-smooth w-full items-center px-2"
                onWheel={handleWheel}
              >
                <div className="flex items-center gap-2 mr-2 text-stone-400 shrink-0">
                  <MapPin size={18} />
                  <span className="text-xs font-black uppercase tracking-widest whitespace-nowrap">{t.filter_city_label}</span>
                </div>
                {cityKeys.map((cityKey) => (
                  <button
                    key={cityKey}
                    onClick={() => setSelectedCity(cityKey)}
                    className={`px-6 py-4 rounded-2xl text-xs font-black whitespace-nowrap transition-all uppercase tracking-widest ${selectedCity === cityKey
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-200 dark:shadow-none'
                      : 'bg-stone-50 dark:bg-stone-800 text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-700'
                      }`}
                  >
                    {cityKey === 'All' ? t.filter_all : (t.cities as any)[cityKey] || cityKey}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => scroll('right')}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-full shadow-lg border border-stone-100 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:text-orange-600 dark:hover:text-orange-400 transition-all opacity-0 group-hover/cities:opacity-100 hidden lg:flex`}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Map View */}
        {viewMode === 'map' && (
          <div className="mb-20 animate-fade-in relative z-0">
            <MapView places={filteredRestaurants} />
          </div>
        )}

        {/* Results Grid */}
        {filteredRestaurants.length > 0 ? (
          viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRestaurants.map((restaurant, index) => (
                <motion.div
                  key={restaurant.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <PlaceCard place={restaurant} />
                </motion.div>
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-20 bg-white dark:bg-stone-900 rounded-[3rem] border-2 border-dashed border-stone-200 dark:border-stone-800">
            <Utensils className="mx-auto text-stone-200 dark:text-stone-800 mb-6" size={80} />
            <h3 className="text-2xl font-black text-stone-800 dark:text-stone-200">{t.no_results}</h3>
            <button 
              onClick={() => { setSearchTerm(''); setSelectedCity('All'); }}
              className="mt-6 text-orange-500 font-bold hover:underline"
            >
              {t.reset_filters}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Restaurants;

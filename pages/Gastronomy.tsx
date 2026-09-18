
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { Utensils, History, MapPin, X, Info, Search, ChevronRight, ChevronLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { foodData, Food } from '../data/foodData';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';

const Gastronomy: React.FC = () => {
  const { language, t, dir } = useLanguage();
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'All' | 'Main' | 'Sweet'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;
  const navigate = useNavigate();

  const handleFoodClick = (food: Food) => {
    if (Capacitor.isNativePlatform()) {
      navigate(`/food/${food.id}`);
    } else {
      setSelectedFood(food);
    }
  };

  const filteredFood = foodData.filter(food => {
    const s = searchTerm.toLowerCase();
    const name = language === 'tr' ? food.nameTr : language === 'en' ? food.nameEn : food.name;
    const desc = language === 'tr' ? food.descriptionTr : language === 'en' ? food.descriptionEn : food.description;
    
    const matchesSearch = name.toLowerCase().includes(s) || desc.toLowerCase().includes(s);
    const matchesFilter = filter === 'All' || food.category === filter;
    
    return matchesSearch && matchesFilter;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filter]);

  const totalPages = Math.ceil(filteredFood.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentFoods = filteredFood.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ArrowPrev = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const ArrowNext = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const getTranslated = (food: Food) => {
    if (language === 'tr') return { name: food.nameTr, desc: food.descriptionTr, history: food.historyTr };
    if (language === 'en') return { name: food.nameEn, desc: food.descriptionEn, history: food.historyEn };
    return { name: food.name, desc: food.description, history: food.history };
  };

  const pageTitle = language === 'ar' ? 'فن الطهي السوري - المأكولات الشعبية والحلويات' : language === 'tr' ? 'Suriye Gastronomisi ve Geleneksel Mutfağı' : 'Syrian Gastronomy & Traditional Food';
  const pageDesc = language === 'ar' ? 'المطبخ السوري هو سجل حي للحضارات. اكتشف أشهى المأكولات والحلويات الشامية والحلبية.' : language === 'tr' ? 'Suriye mutfağının geleneksel lezzetleri, Halep ve Şam yemekleri, tatlıları ve tarifleri.' : 'Discover traditional Syrian food, Aleppo and Damascus specialties and sweets.';

  return (
    <div className={`min-h-screen bg-[#FAF9F6] dark:bg-stone-950 pt-32 pb-20 ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      <SEO 
        path="/gastronomy" 
        title={`${pageTitle} | Kenuz Syria`} 
        description={pageDesc} 
        type="website"
      />
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Hero Section */}
        <div className="relative mb-20">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full mb-6">
              <Utensils size={18} />
              <span className="text-xs font-black uppercase tracking-widest">{language === 'ar' ? 'فن الطهي السوري' : language === 'tr' ? 'Suriye Gastronomisi' : 'Syrian Gastronomy'}</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-stone-900 dark:text-white tracking-tighter mb-8">
              {language === 'ar' ? 'رحلة في المذاق والتاريخ' : language === 'tr' ? 'Lezzet ve Tarih Yolculuğu' : 'A Journey of Taste & History'}
            </h1>
            <p className="text-xl text-stone-500 dark:text-stone-400 max-w-3xl leading-relaxed">
              {language === 'ar' ? 'المطبخ السوري هو سجل حي للحضارات التي مرت على هذه الأرض. كل طبق يحمل في طياته حكاية عشرة آلاف عام من الثقافة والضيافة.' : 
               language === 'tr' ? 'Suriye mutfağı, bu topraklardan geçen medeniyetlerin canlı bir kaydıdır. Her yemek, on bin yıllık kültür ve misafirperverliğin hikayesini taşır.' : 
               'Syrian cuisine is a living record of the civilizations that passed through this land. Every dish carries a story of ten thousand years of culture and hospitality.'}
            </p>
          </motion.div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
          <div className="flex gap-2">
            {['All', 'Main', 'Sweet'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat as any)}
                className={`px-8 py-4 rounded-2xl text-xs font-black transition-all uppercase tracking-widest ${filter === cat
                  ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-xl'
                  : 'bg-white dark:bg-stone-900 text-stone-400 hover:text-stone-900 dark:hover:text-white border border-stone-100 dark:border-stone-800'
                }`}
              >
                {cat === 'All' ? t.filter_all : cat === 'Main' ? (language === 'ar' ? 'أطباق رئيسية' : language === 'tr' ? 'Ana Yemekler' : 'Main Dishes') : (language === 'ar' ? 'حلويات' : language === 'tr' ? 'Tatlılar' : 'Sweets')}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder={t.search_placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-stone-900 border border-stone-100 dark:border-stone-800 px-12 py-4 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold"
            />
            <Search className={`absolute ${dir === 'rtl' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-stone-400`} size={20} />
          </div>
        </div>

        {/* Food Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {currentFoods.map((food) => {
            const { name, desc } = getTranslated(food);
            return (
              <motion.div
                key={food.id}
                layoutId={`food-${food.id}`}
                onClick={() => handleFoodClick(food)}
                className="group cursor-pointer bg-white dark:bg-stone-900 rounded-[3rem] overflow-hidden border border-stone-100 dark:border-stone-800 shadow-xl shadow-stone-200/50 dark:shadow-black/20 hover:shadow-2xl transition-all"
              >
                {food.imageUrl && food.imageUrl.trim() ? (
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img 
                      src={food.imageUrl} 
                      alt={name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-transparent to-transparent opacity-60" />
                    <div className="absolute top-6 right-6">
                      <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
                        <MapPin size={14} className="text-orange-500" />
                        <span className="text-[10px] font-black text-stone-900 uppercase">{(t.cities as any)[food.city]}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-amber-500/10 via-orange-500/20 to-stone-900/40 dark:from-stone-900 dark:to-orange-950/40 flex items-center justify-center p-8 border-b border-stone-100 dark:border-stone-800">
                    <div className="w-20 h-20 rounded-3xl bg-orange-500/10 dark:bg-orange-500/20 flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform shadow-inner">
                      <Utensils size={36} />
                    </div>
                    <div className="absolute top-6 right-6">
                      <div className="bg-white/90 dark:bg-stone-800/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 shadow-lg border border-stone-100 dark:border-stone-700">
                        <MapPin size={14} className="text-orange-500" />
                        <span className="text-[10px] font-black text-stone-900 dark:text-white uppercase">{(t.cities as any)[food.city]}</span>
                      </div>
                    </div>
                  </div>
                )}
                <div className="p-8">
                  <h3 className="text-2xl font-black text-stone-900 dark:text-white mb-3 group-hover:text-orange-500 transition-colors">{name}</h3>
                  <p className="text-stone-500 dark:text-stone-400 text-sm leading-relaxed mb-6 line-clamp-2">{desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-orange-500">{food.category}</span>
                    <div className="flex items-center gap-2 text-stone-900 dark:text-white font-black text-xs">
                      {language === 'ar' ? 'اقرأ التاريخ' : language === 'tr' ? 'Tarihçeyi Oku' : 'Read History'}
                      <ChevronRight size={16} className={dir === 'rtl' ? 'rotate-180' : ''} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col items-center gap-4 mb-16">
            <div className="flex items-center justify-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
                className="p-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-orange-50 dark:hover:bg-orange-900 hover:text-orange-600 dark:hover:text-orange-400 disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-stone-900 transition-all shadow-sm"
              >
                <ArrowPrev size={20} />
              </button>
              <div className="flex gap-2">
                {[...Array(totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`w-12 h-12 rounded-xl text-sm font-black transition-all ${currentPage === pageNum
                        ? 'bg-orange-600 text-white shadow-lg shadow-orange-200 dark:shadow-none'
                        : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800'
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
                className="p-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-orange-50 dark:hover:bg-orange-900 hover:text-orange-600 dark:hover:text-orange-400 disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-stone-900 transition-all shadow-sm"
              >
                <ArrowNext size={20} />
              </button>
            </div>
            <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">
              {language === 'ar' ? `صفحة ${currentPage} من ${totalPages}` : language === 'tr' ? `Sayfa ${currentPage} / ${totalPages}` : `Page ${currentPage} of ${totalPages}`} • {filteredFood.length} {language === 'ar' ? 'طبق' : language === 'tr' ? 'Yemek' : 'Dishes'}
            </p>
          </div>
        )}

        {/* Detail Modal */}
        <AnimatePresence>
          {selectedFood && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedFood(null)}
                className="absolute inset-0 bg-stone-950/80 backdrop-blur-xl"
              />
              <motion.div
                layoutId={`food-${selectedFood.id}`}
                className={`relative w-full ${selectedFood.imageUrl && selectedFood.imageUrl.trim() ? 'max-w-5xl flex flex-col lg:flex-row' : 'max-w-2xl flex flex-col'} bg-white dark:bg-stone-900 rounded-[4rem] overflow-hidden shadow-2xl`}
              >
                <button 
                  onClick={() => setSelectedFood(null)}
                  className="absolute top-8 right-8 z-10 p-4 bg-stone-100 dark:bg-white/20 hover:bg-stone-200 dark:hover:bg-white/40 backdrop-blur-md rounded-full text-stone-800 dark:text-white transition-all shadow-md"
                >
                  <X size={24} />
                </button>

                {selectedFood.imageUrl && selectedFood.imageUrl.trim() && (
                  <div className="lg:w-1/2 h-[400px] lg:h-auto relative">
                    <img 
                      src={selectedFood.imageUrl} 
                      alt={selectedFood.name} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 to-transparent" />
                  </div>
                )}

                <div className={`${selectedFood.imageUrl && selectedFood.imageUrl.trim() ? 'lg:w-1/2' : 'w-full'} p-8 md:p-16 overflow-y-auto max-h-[80vh] lg:max-h-none`}>
                  <div className="flex items-center gap-3 text-orange-500 mb-6">
                    <History size={24} />
                    <span className="text-xs font-black uppercase tracking-[0.3em]">{language === 'ar' ? 'حكاية الطبق' : language === 'tr' ? 'Yemeğin Hikayesi' : 'The Dish\'s Story'}</span>
                  </div>
                  
                  <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white mb-6 tracking-tighter">
                    {getTranslated(selectedFood).name}
                  </h2>
                  
                  <div className="flex items-center gap-4 mb-10">
                    <div className="flex items-center gap-2 px-4 py-2 bg-stone-100 dark:bg-stone-800 rounded-2xl text-stone-600 dark:text-stone-300">
                      <MapPin size={16} />
                      <span className="text-xs font-bold">{(t.cities as any)[selectedFood.city]}</span>
                    </div>
                    <div className="px-4 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-2xl text-xs font-bold">
                      {selectedFood.category}
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-stone-400 mb-3">{language === 'ar' ? 'الوصف' : language === 'tr' ? 'Açıklama' : 'Description'}</h4>
                      <p className="text-lg text-stone-600 dark:text-stone-300 leading-relaxed font-medium">
                        {getTranslated(selectedFood).desc}
                      </p>
                    </div>

                    <div className="p-8 bg-stone-50 dark:bg-stone-800/50 rounded-[2.5rem] border border-stone-100 dark:border-stone-800">
                      <div className="flex items-center gap-3 mb-4 text-stone-900 dark:text-white">
                        <Info size={20} className="text-orange-500" />
                        <h4 className="text-sm font-black uppercase tracking-widest">{language === 'ar' ? 'التاريخ والمنشأ' : language === 'tr' ? 'Tarih ve Köken' : 'History & Origin'}</h4>
                      </div>
                      <p className="text-stone-500 dark:text-stone-400 leading-relaxed italic">
                        "{getTranslated(selectedFood).history}"
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Gastronomy;

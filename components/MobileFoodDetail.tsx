import React, { useState } from 'react';
import { ArrowLeft, MapPin, History as HistoryIcon, Utensils, Info, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Food } from '../data/foodData';
import { useLanguage } from '../contexts/LanguageContext';

interface MobileFoodDetailProps {
  food: Food;
}

const MobileFoodDetail: React.FC<MobileFoodDetailProps> = ({ food }) => {
  const navigate = useNavigate();
  const { language, t, dir } = useLanguage();
  const [activeTab, setActiveTab] = useState<'about' | 'history'>('about');

  const getTranslated = (f: Food) => {
    if (language === 'tr') return { name: f.nameTr, desc: f.descriptionTr, history: f.historyTr };
    if (language === 'en') return { name: f.nameEn, desc: f.descriptionEn, history: f.historyEn };
    return { name: f.name, desc: f.description, history: f.history };
  };

  const { name, desc, history } = getTranslated(food);

  return (
    <div className={`bg-stone-50 dark:bg-stone-950 min-h-screen pb-28 font-sans ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      
      {/* Header */}
      <div className="relative h-[38vh] w-full bg-stone-900 z-0 overflow-hidden flex items-center justify-center">
        {food.imageUrl && food.imageUrl.trim() ? (
          <div className="w-full h-full relative">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${food.imageUrl}')` }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-stone-900/60 via-transparent to-stone-900/80"></div>
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-amber-600/20 via-orange-500/30 to-stone-950 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 shadow-xl">
              <Utensils size={44} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-stone-950"></div>
          </div>
        )}

        {/* Top Floating Actions */}
        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-20">
          <button 
            onClick={() => navigate(-1)}
            className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20 shadow-lg text-white"
          >
            <ArrowLeft size={24} className={dir === 'rtl' ? 'rotate-180' : ''} />
          </button>
        </div>
      </div>

      {/* Main Content Area - overlaps header */}
      <div className="relative z-10 bg-stone-50 dark:bg-stone-950 rounded-t-[2.5rem] -mt-10 px-6 pt-10 min-h-[60vh] shadow-[-10px_-10px_30px_rgba(0,0,0,0.1)]">
        
        {/* Title and Badge */}
        <div className="flex flex-col gap-3 mb-8">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500/10 dark:bg-orange-500/20 px-3 py-1.5 rounded-full border border-orange-500/20 flex items-center gap-1.5 w-fit">
              <MapPin size={12} className="text-orange-500" />
              <span className="text-[10px] font-black tracking-widest uppercase text-orange-600 dark:text-orange-400">
                {(t.cities as any)[food.city] || food.city}
              </span>
            </div>
            <div className="bg-stone-200/50 dark:bg-stone-800/50 px-3 py-1.5 rounded-full border border-stone-200 dark:border-stone-800 flex items-center gap-1.5 w-fit">
              <Tag size={12} className="text-stone-500 dark:text-stone-400" />
              <span className="text-[10px] font-black tracking-widest uppercase text-stone-600 dark:text-stone-300">
                {food.category}
              </span>
            </div>
          </div>
          
          <h1 className="text-4xl font-black tracking-tight text-stone-900 dark:text-white leading-none">
            {name}
          </h1>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 border-b border-stone-200 dark:border-stone-800 pb-2 mb-8 sticky top-0 bg-stone-50/80 dark:bg-stone-950/80 backdrop-blur-md z-10 pt-2">
          <button 
            onClick={() => setActiveTab('about')}
            className={`pb-2 px-1 relative transition-colors ${activeTab === 'about' ? 'text-stone-900 dark:text-white font-black' : 'text-stone-400 font-bold'}`}
          >
            {language === 'ar' ? 'الوصف' : language === 'tr' ? 'Hakkında' : 'Description'}
            {activeTab === 'about' && (
              <div className="absolute bottom-[-9px] left-0 right-0 h-1 bg-orange-500 rounded-t-full shadow-[0_-2px_10px_rgba(249,115,22,0.5)]"></div>
            )}
          </button>
          
          <button 
            onClick={() => setActiveTab('history')}
            className={`pb-2 px-1 relative transition-colors ${activeTab === 'history' ? 'text-stone-900 dark:text-white font-black' : 'text-stone-400 font-bold'}`}
          >
            {language === 'ar' ? 'التاريخ' : language === 'tr' ? 'Tarihçe' : 'History'}
            {activeTab === 'history' && (
              <div className="absolute bottom-[-9px] left-0 right-0 h-1 bg-orange-500 rounded-t-full shadow-[0_-2px_10px_rgba(249,115,22,0.5)]"></div>
            )}
          </button>
        </div>

        {/* Tab Contents */}
        <div className="min-h-[40vh]">
          {activeTab === 'about' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              
              <div className="bg-white dark:bg-stone-900 p-6 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-800">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                    <Info size={20} className="text-orange-500" />
                  </div>
                  <h3 className="text-base font-black text-stone-900 dark:text-white uppercase tracking-wider">
                    {language === 'ar' ? 'لمحة عن الطبق' : language === 'tr' ? 'Yemeğe Bakış' : 'About the Dish'}
                  </h3>
                </div>
                <p className="text-stone-600 dark:text-stone-300 text-base font-medium leading-relaxed">
                  {desc}
                </p>
              </div>

            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              
              <div className="bg-white dark:bg-stone-900 p-6 rounded-[2rem] shadow-sm border border-stone-100 dark:border-stone-800">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                    <HistoryIcon size={20} className="text-blue-500" />
                  </div>
                  <h3 className="text-base font-black text-stone-900 dark:text-white uppercase tracking-wider">
                    {language === 'ar' ? 'الجذور التاريخية' : language === 'tr' ? 'Tarihsel Kökenler' : 'Historical Roots'}
                  </h3>
                </div>
                <p className="text-stone-600 dark:text-stone-300 text-base font-medium leading-relaxed">
                  {history}
                </p>
              </div>

            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default MobileFoodDetail;

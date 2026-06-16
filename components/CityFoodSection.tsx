
import React from 'react';
import { motion } from 'framer-motion';
import { Utensils } from 'lucide-react';
import { foodData, Food } from '../data/foodData';
import { useLanguage } from '../contexts/LanguageContext';

interface CityFoodSectionProps {
  cityKey: string;
}

const CityFoodSection: React.FC<CityFoodSectionProps> = ({ cityKey }) => {
  const { language, t, dir } = useLanguage();
  
  const cityFoods = foodData.filter(food => food.city === cityKey);

  if (cityFoods.length === 0) return null;

  const getTranslatedValue = (food: Food) => {
    if (language === 'tr') return { name: food.nameTr, desc: food.descriptionTr };
    if (language === 'en') return { name: food.nameEn, desc: food.descriptionEn };
    return { name: food.name, desc: food.description };
  };

  const cityName = (t.cities as any)[cityKey];

  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-16 mt-8"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl">
          <Utensils size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-black text-stone-900 dark:text-white tracking-tight">
            {language === 'ar' ? `نكهات ${cityName} التقليدية` : language === 'tr' ? `${cityName} Geleneksel Lezzetleri` : `Traditional Flavors of ${cityName}`}
          </h2>
          <p className="text-stone-500 dark:text-stone-400 font-medium">
            {language === 'ar' ? 'أشهر الأطباق والحلويات التي تميز هذه المدينة' : language === 'tr' ? 'Bu şehri tanımlayan en meşhur yemekler ve tatlılar' : 'The most famous dishes and sweets that define this city'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cityFoods.map((food) => {
          const { name, desc } = getTranslatedValue(food);
          return (
            <motion.div 
              key={food.id}
              whileHover={{ y: -5 }}
              className="glass dark:glass-dark rounded-[2.5rem] overflow-hidden border border-white/50 dark:border-stone-800 shadow-xl shadow-stone-200/50 dark:shadow-black/20"
            >
              <div className="relative aspect-video">
                <img 
                  src={food.imageUrl} 
                  alt={name} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-6 right-6">
                  <h3 className="text-xl font-black text-white">{name}</h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed line-clamp-3 font-medium">
                  {desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
};

export default CityFoodSection;

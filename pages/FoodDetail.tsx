import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { foodData } from '../data/foodData';
import MobileFoodDetail from '../components/MobileFoodDetail';
import SEO from '../components/SEO';
import { useLanguage } from '../contexts/LanguageContext';

const FoodDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const food = foodData.find(f => f.id === id);

  if (!food) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-950">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-4">Food not found</h2>
          <button onClick={() => navigate(-1)} className="px-6 py-2 bg-orange-500 text-white rounded-full">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const foodName = language === 'ar' ? food.nameAr : language === 'tr' ? food.nameTr : food.nameEn;
  const foodDesc = language === 'ar' ? food.descriptionAr : language === 'tr' ? food.descriptionTr : food.descriptionEn;

  const foodSchema = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    "name": foodName || food.nameAr,
    "image": food.imageUrl,
    "description": foodDesc || "Traditional Syrian Cuisine",
    "recipeCuisine": "Syrian",
    "url": `https://kenuzsyria.com/food/${id}`
  };

  return (
    <>
      <SEO
        path={`/food/${id}`}
        title={`${foodName} - المطبخ السوري | Kenuz Syria`}
        description={foodDesc ? foodDesc.substring(0, 160) : 'Suriye geleneksel lezzeti'}
        image={food.imageUrl}
        type="food"
        schema={foodSchema}
      />
      <MobileFoodDetail food={food} />
    </>
  );
};

export default FoodDetail;

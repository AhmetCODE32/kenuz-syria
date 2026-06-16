import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import PlaceCard from '../components/PlaceCard';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { placesData } from '../data/placesData';
import { restaurantsData } from '../data/restaurantsData';
import { useLanguage } from '../contexts/LanguageContext';

const Favorites: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const allPlaces = [...placesData, ...restaurantsData];
  const favorites = allPlaces.filter(place => user?.favorites?.includes(place.id));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-stone-50 dark:bg-stone-950 min-h-screen py-12"
    >
      <Helmet>
        <title>{t.favorites_page_title} | Kenuz Syria</title>
        <meta name="description" content={t.favorites_page_desc} />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-red-100 text-red-600 rounded-full mb-4">
            <Heart size={24} className="fill-current" />
          </div>
          <h1 className="text-4xl font-bold text-stone-900 dark:text-white mb-4">{t.favorites_page_title}</h1>
          <p className="text-stone-500 dark:text-stone-400 max-w-2xl mx-auto">{t.favorites_page_desc}</p>
        </div>

        {favorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {favorites.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
            <Heart size={48} className="mx-auto text-stone-300 dark:text-stone-600 mb-4" />
            <h3 className="text-xl font-bold text-stone-700 dark:text-stone-300 mb-2">{t.favorites_empty_title}</h3>
            <p className="text-stone-500 dark:text-stone-400 mb-6">{t.favorites_empty_desc}</p>
            <Link
              to="/explore"
              className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white rounded-full font-semibold hover:bg-emerald-700 transition"
            >
              {t.favorites_explore_btn}
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Favorites;
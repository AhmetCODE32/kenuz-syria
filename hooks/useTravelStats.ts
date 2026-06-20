import { useState, useEffect } from 'react';

const STATS_KEY = 'kenuz_travel_stats';
const VIEWED_PLACES_KEY = 'kenuz_viewed_places';

export type CategoryKey = 'History' | 'Museum' | 'Nature' | 'City' | 'Religious' | 'Fortress' | 'Restaurant';

export interface TravelStats {
  History: number;
  Museum: number;
  Nature: number;
  City: number;
  Religious: number;
  Fortress: number;
  Restaurant: number;
}

const initialStats: TravelStats = {
  History: 0,
  Museum: 0,
  Nature: 0,
  City: 0,
  Religious: 0,
  Fortress: 0,
  Restaurant: 0,
};

export const useTravelStats = () => {
  const [stats, setStats] = useState<TravelStats>(initialStats);
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    // Load stats from localStorage on mount
    const savedStats = localStorage.getItem(STATS_KEY);
    if (savedStats) {
      try {
        const parsed = JSON.parse(savedStats);
        setStats({ ...initialStats, ...parsed });
        setTotalViews(Object.values(parsed as Record<string, number>).reduce((a, b) => a + b, 0));
      } catch (e) {
        console.error("Failed to parse travel stats", e);
      }
    }
  }, []);

  const recordPlaceView = (placeId: string, category: string) => {
    // 1. Spam Protection: Check if place was already viewed
    const savedViewed = localStorage.getItem(VIEWED_PLACES_KEY);
    let viewedPlaces: string[] = [];
    if (savedViewed) {
      try {
        viewedPlaces = JSON.parse(savedViewed);
      } catch (e) {}
    }

    if (viewedPlaces.includes(placeId)) {
      // Place already viewed, do not count again
      return;
    }

    // Mark as viewed
    viewedPlaces.push(placeId);
    localStorage.setItem(VIEWED_PLACES_KEY, JSON.stringify(viewedPlaces));

    // 2. Increment Category Score
    setStats(prevStats => {
      const validCategory = (category in prevStats) ? (category as CategoryKey) : 'History';
      const newStats = {
        ...prevStats,
        [validCategory]: prevStats[validCategory] + 1
      };
      
      localStorage.setItem(STATS_KEY, JSON.stringify(newStats));
      setTotalViews(Object.values(newStats).reduce((a, b) => a + b, 0));
      return newStats;
    });
  };

  const getPersona = (language: string) => {
    if (totalViews === 0) return language === 'tr' ? 'Yeni Başlayan' : language === 'ar' ? 'مبتدئ' : 'Beginner';

    let maxCat = 'History';
    let maxVal = -1;

    for (const [cat, val] of Object.entries(stats)) {
      if (val > maxVal) {
        maxVal = val;
        maxCat = cat;
      }
    }

    if (maxVal < 3) return language === 'tr' ? 'Gezgin Adayı' : language === 'ar' ? 'رحالة مبتدئ' : 'Aspiring Traveler';

    switch (maxCat) {
      case 'History':
      case 'Fortress':
      case 'Museum':
        return language === 'tr' ? 'Tarih Kaşifi' : language === 'ar' ? 'مستكشف التاريخ' : 'History Explorer';
      case 'Nature':
        return language === 'tr' ? 'Doğa Tutkunu' : language === 'ar' ? 'عاشق الطبيعة' : 'Nature Enthusiast';
      case 'Religious':
        return language === 'tr' ? 'Kültürel Gezgin' : language === 'ar' ? 'مسافر روحي' : 'Spiritual Traveler';
      case 'City':
        return language === 'tr' ? 'Şehir Gezgini' : language === 'ar' ? 'مستكشف المدن' : 'Urban Explorer';
      case 'Restaurant':
        return language === 'tr' ? 'Gurme Gezgin' : language === 'ar' ? 'رحالة ذواقة' : 'Gourmet Traveler';
      default:
        return language === 'tr' ? 'Evrensel Gezgin' : language === 'ar' ? 'رحالة عالمي' : 'Universal Nomad';
    }
  };

  return { stats, totalViews, recordPlaceView, getPersona };
};

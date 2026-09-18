import { seedPlacesToFirebase, seedFoodToFirebase } from './firebase';
import { placesData } from '../data/placesData';
import { foodData } from '../data/foodData';
import { seedAllRestaurants } from '../data/seedRestaurants';
import { arSeedData } from '../data/seed/ar';
import { enSeedData } from '../data/seed/en';
import { trSeedData } from '../data/seed/tr';

export const syncPlacesToFirebase = async () => {
  const enrichedPlaces = placesData.map((place) => {
    const p = place as any;
    const ar = arSeedData[place.id] || {};
    const en = enSeedData[place.id] || {};
    const tr = trSeedData[place.id] || {};

    return {
      ...place,
      fullDescription: ar.fullDescription || p.description,
      history: ar.history || p.history || '',
      architecture: ar.architecture || p.architecture || '',
      culturalSignificance: ar.culturalSignificance || p.culturalHeritage || '',
      legendOrSecret: ar.legendOrSecret || p.legends || '',
      tips: ar.tips || [],
      localFoodDescription: ar.localFoodDescription || '',
      translations: {
        ar: {
          name: ar.name || p.name,
          fullDescription: ar.fullDescription || p.description,
          history: ar.history || p.history || '',
          architecture: ar.architecture || p.architecture || '',
          culturalSignificance: ar.culturalSignificance || p.culturalHeritage || '',
          legendOrSecret: ar.legendOrSecret || p.legends || '',
          tips: ar.tips || [],
          localFoodDescription: ar.localFoodDescription || '',
        },
        en: {
          name: en.name || p.nameEn,
          fullDescription: en.fullDescription || p.descriptionEn,
          history: en.history || p.historyEn || '',
          architecture: en.architecture || p.architectureEn || '',
          culturalSignificance: en.culturalSignificance || p.culturalHeritageEn || '',
          legendOrSecret: en.legendOrSecret || p.legendsEn || '',
          tips: en.tips || [],
          localFoodDescription: en.localFoodDescription || '',
        },
        tr: {
          name: tr.name || p.nameTr,
          fullDescription: tr.fullDescription || p.descriptionTr,
          history: tr.history || p.historyTr || '',
          architecture: tr.architecture || p.architectureTr || '',
          culturalSignificance: tr.culturalSignificance || p.culturalHeritageTr || '',
          legendOrSecret: tr.legendOrSecret || p.legendsTr || '',
          tips: tr.tips || [],
          localFoodDescription: tr.localFoodDescription || '',
        },
      },
    };
  });

  await seedPlacesToFirebase(enrichedPlaces);
};

export const syncFoodToFirebase = async () => {
  await seedFoodToFirebase(foodData);
};

export const syncRestaurantsToFirebase = async () => {
  await seedAllRestaurants();
};

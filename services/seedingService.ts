import { seedPlacesToFirebase, seedFoodToFirebase } from './firebase';
import { placesData } from '../data/placesData';
import { foodData } from '../data/foodData';
import { seedAllRestaurants } from '../data/seedRestaurants';
import { arSeedData } from '../data/seed/ar';
import { enSeedData } from '../data/seed/en';
import { trSeedData } from '../data/seed/tr';

export const syncPlacesToFirebase = async () => {
  const enrichedPlaces = placesData.map((place) => {
    const ar = arSeedData[place.id] || {};
    const en = enSeedData[place.id] || {};
    const tr = trSeedData[place.id] || {};

    return {
      ...place,
      fullDescription: ar.fullDescription || place.description,
      history: ar.history || place.history,
      architecture: ar.architecture || place.architecture,
      culturalSignificance: ar.culturalSignificance || place.culturalHeritage,
      legendOrSecret: ar.legendOrSecret || place.legends,
      tips: ar.tips || [],
      localFoodDescription: ar.localFoodDescription || '',
      translations: {
        ar: {
          name: ar.name || place.name,
          fullDescription: ar.fullDescription || place.description,
          history: ar.history || place.history,
          architecture: ar.architecture || place.architecture,
          culturalSignificance: ar.culturalSignificance || place.culturalHeritage,
          legendOrSecret: ar.legendOrSecret || place.legends,
          tips: ar.tips || [],
          localFoodDescription: ar.localFoodDescription || '',
        },
        en: {
          name: en.name || place.nameEn,
          fullDescription: en.fullDescription || place.descriptionEn,
          history: en.history || place.historyEn,
          architecture: en.architecture || place.architectureEn,
          culturalSignificance: en.culturalSignificance || place.culturalHeritageEn,
          legendOrSecret: en.legendOrSecret || place.legendsEn,
          tips: en.tips || [],
          localFoodDescription: en.localFoodDescription || '',
        },
        tr: {
          name: tr.name || place.nameTr,
          fullDescription: tr.fullDescription || place.descriptionTr,
          history: tr.history || place.historyTr,
          architecture: tr.architecture || place.architectureTr,
          culturalSignificance: tr.culturalSignificance || place.culturalHeritageTr,
          legendOrSecret: tr.legendOrSecret || place.legendsTr,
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

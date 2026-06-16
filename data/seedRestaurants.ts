
import { db } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { arRestaurantsData } from './seed/restaurants/ar';
import { enRestaurantsData } from './seed/restaurants/en';
import { trRestaurantsData } from './seed/restaurants/tr';
import { placesData } from './placesData';

export const seedAllRestaurants = async () => {
  console.log("Starting restaurant seeding...");
  
  const restaurantIds = Object.keys(arRestaurantsData);
  
  for (const id of restaurantIds) {
    try {
      const basicInfo = placesData.find(p => p.id === id);
      const ar = arRestaurantsData[id];
      const en = enRestaurantsData[id];
      const tr = trRestaurantsData[id];

      if (!ar || !en || !tr) {
        console.warn(`Missing translations for restaurant ${id}`);
        continue;
      }

      const docRef = doc(db, 'restaurants_details', id);
      await setDoc(docRef, {
        id,
        imageUrl: basicInfo?.imageUrl || "",
        lat: basicInfo?.lat || 0,
        lng: basicInfo?.lng || 0,
        location: basicInfo?.location || "",
        category: 'Restaurant',
        rating: basicInfo?.rating || 0,
        reviewsCount: basicInfo?.reviewsCount || 0,
        priceRange: basicInfo?.priceRange || "$$",
        phoneNumber: basicInfo?.phoneNumber || "",
        workingDays: ar.workingDays,
        updatedAt: new Date().toISOString(),
        translations: {
          ar: {
            name: ar.name,
            fullDescription: ar.fullDescription,
            cuisine: ar.cuisine,
            address: ar.address,
            specialties: ar.specialties,
            features: ar.features,
            tips: ar.tips,
            menuPreview: ar.menuPreview
          },
          en: {
            name: en.name,
            fullDescription: en.fullDescription,
            cuisine: en.cuisine,
            address: en.address,
            specialties: en.specialties,
            features: en.features,
            tips: en.tips,
            menuPreview: en.menuPreview
          },
          tr: {
            name: tr.name,
            fullDescription: tr.fullDescription,
            cuisine: tr.cuisine,
            address: tr.address,
            specialties: tr.specialties,
            features: tr.features,
            tips: tr.tips,
            menuPreview: tr.menuPreview
          }
        }
      }, { merge: true });

      console.log(`Successfully seeded restaurant: ${id} (${en.name})`);
    } catch (error) {
      console.error(`Error seeding restaurant ${id}:`, error);
    }
  }
  
  console.log("Restaurant seeding completed!");
};

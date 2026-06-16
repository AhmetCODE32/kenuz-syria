import { seedPlacesToFirebase, seedFoodToFirebase } from './firebase';
import { placesData } from '../data/placesData';
import { foodData } from '../data/foodData';
import { seedAllRestaurants } from '../data/seedRestaurants';

export const syncPlacesToFirebase = async () => {
  await seedPlacesToFirebase(placesData);
};

export const syncFoodToFirebase = async () => {
  await seedFoodToFirebase(foodData);
};

export const syncRestaurantsToFirebase = async () => {
  await seedAllRestaurants();
};

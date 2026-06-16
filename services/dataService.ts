
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { placesData } from '../data/placesData';
import { foodData, Food } from '../data/foodData';

// Fetch Places (Landmarks) from Firestore
export const fetchPlaces = async () => {
  try {
    const q = query(collection(db, 'places_details'), orderBy('updatedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return placesData; // Fallback to local data if Firestore is empty
    }
    
    const places: any[] = [];
    querySnapshot.forEach((doc) => {
      places.push({ id: doc.id, ...doc.data() });
    });
    return places;
  } catch (error) {
    console.error("Error fetching places:", error);
    return placesData; // Fallback to local
  }
};

// Fetch Gastronomy (Food) from Firestore
export const fetchGastronomy = async () => {
  try {
    const q = query(collection(db, 'gastronomy'), orderBy('updatedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return foodData; // Fallback to local
    }
    
    const foods: Food[] = [];
    querySnapshot.forEach((doc) => {
      foods.push({ id: doc.id, ...doc.data() } as Food);
    });
    return foods;
  } catch (error) {
    console.error("Error fetching food:", error);
    return foodData; // Fallback to local
  }
};

// Fetch Restaurants from Firestore
export const fetchRestaurants = async () => {
  try {
    const q = query(collection(db, 'restaurants_details'), orderBy('updatedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return []; 
    }
    
    const res: any[] = [];
    querySnapshot.forEach((doc) => {
      res.push({ id: doc.id, ...doc.data() });
    });
    return res;
  } catch (error) {
    console.error("Error fetching restaurants:", error);
    return [];
  }
};

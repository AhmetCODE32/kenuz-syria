export interface Place {
  id: string;
  name: string;
  nameEn?: string;
  nameTr?: string;
  category: 'History' | 'Museum' | 'Nature' | 'City' | 'Religious' | 'Fortress' | 'Restaurant';
  description: string;
  descriptionEn?: string;
  descriptionTr?: string;
  imageUrl: string;
  location: string;
  locationEn?: string;
  locationTr?: string;
  lat?: number;
  lng?: number;
  favoriteCount?: number;
  viewCount?: number;
  rating?: number;
  reviewsCount?: number;
  cuisine?: string;
  cuisineEn?: string;
  cuisineTr?: string;
  priceRange?: '$' | '$$' | '$$$' | '$$$$';
  address?: string;
  addressEn?: string;
  addressTr?: string;
  phoneNumber?: string;
  workingDays?: string;
  specialties?: string[];
  specialtiesAr?: string[];
  specialtiesTr?: string[];
  fullDescription?: string;
  fullDescriptionEn?: string;
  fullDescriptionTr?: string;
  tips?: string[];
  tipsAr?: string[];
  tipsTr?: string[];
  menuPreview?: { name: string; price: string }[];
  videoUrl?: string;
  
  // Detailed deep-dive fields
  architecture?: string;
  architectureEn?: string;
  architectureTr?: string;
  culturalHeritage?: string;
  culturalHeritageEn?: string;
  culturalHeritageTr?: string;
  legends?: string;
  legendsEn?: string;
  legendsTr?: string;
  openingHours?: string;
  openingHoursEn?: string;
  openingHoursTr?: string;
  ticketPrice?: string;
  ticketPriceEn?: string;
  ticketPriceTr?: string;
}

export interface PlaceDetails extends Place {
  openingHours: string;
  bestTime: string;
  ticketPrice?: string;
  nearby?: string[];
  localFood?: string[];
  culturalSignificance?: string;
  legendOrSecret?: string;
  localFoodDescription?: string;
  translations: {
    [langCode: string]: {
      name: string;
      fullDescription: string;
      history: string;
      architecture?: string;
      culturalSignificance?: string;
      legendOrSecret?: string;
      tips: string[];
      localFoodDescription?: string;
    }
  }
}

export interface DayPlan {
  day: string;
  title: string;
  activities: string[];
}

export interface ItineraryResult {
  tripTitle: string;
  intro: string;
  days: DayPlan[];
  closing: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  location: string;
  joinDate: string;
  favorites?: string[];
}

export interface Review {
  id: string;
  placeId: string;
  placeName?: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  text: string;
  createdAt: number;
  reply?: {
    text: string;
    createdAt: number;
  };
}

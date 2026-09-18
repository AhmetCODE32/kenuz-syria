import { GoogleGenAI, Type, Chat, FunctionDeclaration } from "@google/genai";
import { PlaceDetails } from "../types";
import { placesData } from "../data/placesData";
import { arRestaurantsData } from "../data/seed/restaurants/ar";
import { enRestaurantsData } from "../data/seed/restaurants/en";
import { trRestaurantsData } from "../data/seed/restaurants/tr";
import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyDummyGeminiKeyForDevOnly1234567";
const ai = new GoogleGenAI({ apiKey });

const showLandmarkDetailsFunction: FunctionDeclaration = {
  name: 'show_landmark_details',
  parameters: {
    type: Type.OBJECT,
    description: 'Call this function ONLY if the user explicitly asks "where is it?", "show me the map", "show me a photo", or "details of this place". NEVER call this for mentioning a place inside an itinerary.',
    properties: {
      landmarkId: {
        type: Type.STRING,
        description: 'The ID of the landmark (e.g., p1, p31, p62).',
      },
      landmarkName: {
        type: Type.STRING,
        description: 'The exact name of the place mentioned by the user.',
      }
    },
    required: ['landmarkName'],
  },
};

export const getPlaceDetails = async (placeName: string, lang: 'ar' | 'en' | 'tr' = 'ar'): Promise<any> => {
  const cacheKey = `place_details_v3_${placeName}_${lang}`;
  const cachedData = localStorage.getItem(cacheKey);
  
  if (cachedData) {
    try {
      return JSON.parse(cachedData);
    } catch (e) {
      localStorage.removeItem(cacheKey);
    }
  }

  // --- 1. Try Firebase First ---
  try {
    const docRef = doc(db, 'places_details', placeName); // Assuming placeName matches ID or we find it
    // Check if placeName is an ID (p1, p2...)
    let finalId = placeName;
    const found = placesData.find(p =>
      p.id === placeName ||
      p.name.includes(placeName) ||
      p.nameTr?.includes(placeName) ||
      p.nameEn?.includes(placeName) ||
      placeName.includes(p.name) ||
      placeName.includes(p.nameEn || '')
    );
    if (found) finalId = found.id;

    const collectionName = finalId.startsWith('r') ? 'restaurants_details' : 'places_details';
    const fireDoc = await getDoc(doc(db, collectionName, finalId));
    if (fireDoc.exists()) {
      const fireData: any = fireDoc.data();
      
      // Select the correct localized fields from the new nested structure
      const translations = fireData.translations || {};
      const langData = translations[lang] || translations['en'] || translations['ar'] || {};

      const foundLocal = placesData.find(p => p.id === finalId);

      // Helper to ensure a value is always an array
      const toArray = (val: any): string[] => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        if (typeof val === 'string') return val.split(',').map((s: string) => s.trim()).filter(Boolean);
        return [];
      };

      const localizedData = {
        ...fireData,
        id: finalId,
        imageUrl: foundLocal?.imageUrl || fireData.imageUrl,
        lat: foundLocal?.lat || fireData.lat,
        lng: foundLocal?.lng || fireData.lng,
        location: foundLocal?.location || fireData.location,
        category: foundLocal?.category || fireData.category,
        // Resolve name for current language
        name: langData.name || 
              (lang === 'en' ? foundLocal?.nameEn : lang === 'tr' ? foundLocal?.nameTr : undefined) ||
              fireData.name || 
              foundLocal?.name,
        fullDescription: langData.fullDescription || 
              (lang === 'en' ? foundLocal?.descriptionEn : lang === 'tr' ? foundLocal?.descriptionTr : undefined) ||
              fireData.fullDescription || 
              foundLocal?.description,
        history: langData.history || fireData.history,
        architecture: langData.architecture || 
              (lang === 'en' ? foundLocal?.architectureEn : lang === 'tr' ? foundLocal?.architectureTr : undefined) ||
              fireData.architecture || 
              foundLocal?.architecture,
        culturalSignificance: langData.culturalSignificance || 
              (lang === 'en' ? foundLocal?.culturalHeritageEn : lang === 'tr' ? foundLocal?.culturalHeritageTr : undefined) ||
              fireData.culturalSignificance || 
              foundLocal?.culturalHeritage,
        legendOrSecret: langData.legendOrSecret || 
              (lang === 'en' ? foundLocal?.legendsEn : lang === 'tr' ? foundLocal?.legendsTr : undefined) ||
              fireData.legendOrSecret || 
              foundLocal?.legends,
        openingHours: langData.openingHours ||
              (lang === 'en' ? foundLocal?.openingHoursEn : lang === 'tr' ? foundLocal?.openingHoursTr : undefined) ||
              fireData.openingHours || 
              foundLocal?.openingHours,
        ticketPrice: langData.ticketPrice ||
              (lang === 'en' ? foundLocal?.ticketPriceEn : lang === 'tr' ? foundLocal?.ticketPriceTr : undefined) ||
              fireData.ticketPrice || 
              foundLocal?.ticketPrice,
        tips: toArray(langData.tips || (lang === 'tr' ? foundLocal?.tipsTr : lang === 'ar' ? foundLocal?.tipsAr : undefined) || fireData.tips || foundLocal?.tips),
        tipsAr: foundLocal?.tipsAr,
        tipsTr: foundLocal?.tipsTr,
        specialties: toArray(langData.specialties || fireData.specialties || fireData.localFood || foundLocal?.specialties),
        specialtiesAr: foundLocal?.specialtiesAr,
        specialtiesTr: foundLocal?.specialtiesTr,
        cuisine: langData.cuisine || (lang === 'tr' ? foundLocal?.cuisineTr : lang === 'en' ? foundLocal?.cuisineEn : undefined) || fireData.cuisine || foundLocal?.cuisine,
        priceRange: fireData.priceRange || foundLocal?.priceRange,
        phoneNumber: fireData.phoneNumber || foundLocal?.phoneNumber,
        workingDays: fireData.workingDays || foundLocal?.workingDays,
        localFoodDescription: langData.localFoodDescription || fireData.localFoodDescription,
      };

      localStorage.setItem(cacheKey, JSON.stringify(localizedData));
      return localizedData;
    }
  } catch (error) {
    console.error("Firebase fetch error:", error);
  }

  // --- 2. Check Local Restaurant Data ---
  if (placeName.startsWith('r')) {
    const restaurantSource = lang === 'ar' ? arRestaurantsData : lang === 'en' ? enRestaurantsData : trRestaurantsData;
    const restDetails = restaurantSource[placeName];
    if (restDetails) {
      const basicInfo = placesData.find(p => p.id === placeName);
      return {
        ...basicInfo,
        ...restDetails,
        id: placeName,
        category: 'Restaurant'
      };
    }
  }
  const foundLocalFallback = placesData.find(p => 
    p.id === placeName || 
    p.id === (placesData.find(pl => pl.name.includes(placeName) || pl.nameTr?.includes(placeName))?.id)
  );

  if (foundLocalFallback) {
      const basicData = {
          id: foundLocalFallback.id,
          name: lang === 'tr' ? (foundLocalFallback.nameTr || foundLocalFallback.name) : lang === 'en' ? (foundLocalFallback.nameEn || foundLocalFallback.name) : foundLocalFallback.name,
          imageUrl: foundLocalFallback.imageUrl,
          location: foundLocalFallback.location,
          lat: foundLocalFallback.lat,
          lng: foundLocalFallback.lng,
          category: foundLocalFallback.category,
          fullDescription: lang === 'tr' ? foundLocalFallback.descriptionTr : lang === 'en' ? foundLocalFallback.descriptionEn : foundLocalFallback.description,
          history: "",
          architecture: lang === 'tr' ? foundLocalFallback.architectureTr : lang === 'en' ? foundLocalFallback.architectureEn : foundLocalFallback.architecture,
          culturalSignificance: lang === 'tr' ? foundLocalFallback.culturalHeritageTr : lang === 'en' ? foundLocalFallback.culturalHeritageEn : foundLocalFallback.culturalHeritage,
          legendOrSecret: lang === 'tr' ? foundLocalFallback.legendsTr : lang === 'en' ? foundLocalFallback.legendsEn : foundLocalFallback.legends,
          openingHours: lang === 'tr' ? foundLocalFallback.openingHoursTr : lang === 'en' ? foundLocalFallback.openingHoursEn : foundLocalFallback.openingHours,
          ticketPrice: lang === 'tr' ? foundLocalFallback.ticketPriceTr : lang === 'en' ? foundLocalFallback.ticketPriceEn : foundLocalFallback.ticketPrice,
          tips: lang === 'tr' ? foundLocalFallback.tipsTr : lang === 'ar' ? foundLocalFallback.tipsAr : foundLocalFallback.tips || [],
          workingDays: foundLocalFallback.workingDays,
          phoneNumber: foundLocalFallback.phoneNumber,
          priceRange: foundLocalFallback.priceRange,
          cuisine: lang === 'tr' ? foundLocalFallback.cuisineTr : lang === 'en' ? foundLocalFallback.cuisineEn : foundLocalFallback.cuisine
      };
      return basicData;
  }

  // If not in Firebase and not in local data, return a graceful fallback
  return {
    id: placeName,
    name: placeName,
    fullDescription: lang === 'tr' ? "Bu yer hakkında detaylı bilgi bulunamadı." : lang === 'ar' ? "لم يتم العثور على معلومات مفصلة عن هذا المكان." : "Detailed information about this place could not be found.",
    imageUrl: 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=1600',
    history: "", architecture: "", culturalSignificance: "", legendOrSecret: "", tips: []
  };
};

export const getLiveInsights = async (placeName: string, lang: 'ar' | 'en' | 'tr' = 'ar') => {
  const cacheKey = `live_insights_${placeName}_${lang}`;
  const cachedData = localStorage.getItem(cacheKey);
  
  if (cachedData) {
    try {
      const { data, timestamp } = JSON.parse(cachedData);
      // Cache for 24 hours
      if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
        return data;
      }
    } catch (e) {
      localStorage.removeItem(cacheKey);
    }
  }

  const model = "gemini-1.5-flash";
  const langName = lang === 'ar' ? 'Arabic' : lang === 'tr' ? 'Turkish' : 'English';
  const prompt = `Find recent 2024-2025 news/status for "${placeName}" in Syria. Language: ${langName}.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] }
    });
    const result = { text: response.text, sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
    localStorage.setItem(cacheKey, JSON.stringify({ data: result, timestamp: Date.now() }));
    return result;
  } catch (error) { return null; }
};

export const getNearbySpots = async (placeName: string, lang: 'ar' | 'en' | 'tr' = 'ar', lat?: number, lng?: number) => {
  const model = "gemini-1.5-flash";
  const langName = lang === 'ar' ? 'Arabic' : lang === 'tr' ? 'Turkish' : 'English';
  const prompt = `Recommend local spots within walking distance of "${placeName}" in Syria. Language: ${langName}.`;
  try {
    const config: any = { tools: [{ googleMaps: {} }] };
    if (lat && lng) config.toolConfig = { retrievalConfig: { latLng: { latitude: lat, longitude: lng } } };
    const response = await ai.models.generateContent({ model: model, contents: prompt, config: config });
    return { text: response.text, spots: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
  } catch (error) { return null; }
};

export const createTourGuideChat = (lang: 'ar' | 'en' | 'tr' = 'ar'): Chat => {
  return ai.chats.create({
    model: "gemini-1.5-flash",
    config: {
      systemInstruction: `You are the specialized AI guide for "Kenuz Syria".
            
            STRICT CONSTRAINTS:
            1. 2-DAY LIMIT: If a user asks for any number of days (e.g. 6 days, a week), you MUST provide a plan for ONLY TWO (2) DAYS. No exceptions. Mention that you've selected the absolute highlights for a premium 2-day experience.
            2. NO AUTOMATIC VISUALS: Do NOT call the 'show_landmark_details' tool just for mentioning a landmark in a plan. 
            3. ON-DEMAND CARDS: ONLY call 'show_landmark_details' if the user asks for a photo, map, location, coordinates, or "where is it?". 
            4. TONE: Professional, welcoming, and concise. No politics. Use the user's language (${lang === 'tr' ? 'Turkish' : lang === 'ar' ? 'Arabic' : 'English'}).`,
      tools: [{ functionDeclarations: [showLandmarkDetailsFunction] }]
    }
  });
};

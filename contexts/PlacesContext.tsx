import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { db } from '../services/firebase';
import { collection, onSnapshot, query, doc, getDoc, setDoc, increment } from 'firebase/firestore';
import { Geolocation, Position } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { placesData } from '../data/placesData';

const LOCAL_VIEWS_STORAGE_KEY = 'kenuz_place_views_store';
const VIEW_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes anti-spam cooldown
const VIEW_TIMESTAMPS_KEY = 'kenuz_place_view_timestamps';

const getStoredLocalViews = (): Record<string, number> => {
  try {
    const raw = localStorage.getItem(LOCAL_VIEWS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveStoredLocalViews = (data: Record<string, number>) => {
  try {
    localStorage.setItem(LOCAL_VIEWS_STORAGE_KEY, JSON.stringify(data));
  } catch {}
};

const getStoredTimestamps = (): Record<string, number> => {
  try {
    const raw = localStorage.getItem(VIEW_TIMESTAMPS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveStoredTimestamps = (data: Record<string, number>) => {
  try {
    localStorage.setItem(VIEW_TIMESTAMPS_KEY, JSON.stringify(data));
  } catch {}
};

export const getBasePlaceViews = (placeId: string): number => {
  const p = placesData.find(item => item.id === placeId);
  if (p?.viewCount) return p.viewCount;
  if (p?.favoriteCount) return p.favoriteCount * 3;
  return 150;
};

export interface PlaceStats {
  [placeId: string]: {
    favoriteCount: number;
    viewCount?: number;
    lastViewedAt?: string;
  };
}

interface LocationData {
  latitude: number;
  longitude: number;
}

interface PlacesContextType {
  stats: PlaceStats;
  isLoading: boolean;
  userLocation: LocationData | null;
  locationError: string | null;
  isRequestingLocation: boolean;
  requestLocation: () => Promise<void>;
  calculateDistance: (lat1: number, lon1: number, lat2: number, lon2: number) => number;
  incrementPlaceView: (placeId: string, initialBaseline?: number) => Promise<void>;
  getPlaceViewCount: (placeId: string, fallback?: number) => number;
}

const PlacesContext = createContext<PlacesContextType | undefined>(undefined);

export const PlacesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<PlaceStats>(() => {
    // Initial state populated with base + local stored views
    const initial: PlaceStats = {};
    const localMap = getStoredLocalViews();
    for (const p of placesData) {
      const base = p.viewCount || (p.favoriteCount ? p.favoriteCount * 3 : 150);
      const added = localMap[p.id] || 0;
      initial[p.id] = {
        favoriteCount: p.favoriteCount || 0,
        viewCount: base + added
      };
    }
    return initial;
  });

  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<LocationData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const lastIncrementRef = useRef<{ [placeId: string]: number }>({});

  useEffect(() => {
    // Real-time listener for global favorite & view counts
    const q = query(collection(db, 'place_stats'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newStats: PlaceStats = {};
      const localViews = getStoredLocalViews();

      snapshot.forEach((doc) => {
        const data = doc.data();
        const baseViews = getBasePlaceViews(doc.id);
        const localIncrement = localViews[doc.id] || 0;
        const firestoreViews = typeof data.viewCount === 'number' && data.viewCount > 0 ? data.viewCount : 0;

        newStats[doc.id] = {
          favoriteCount: typeof data.favoriteCount === 'number' ? data.favoriteCount : 0,
          viewCount: Math.max(firestoreViews, baseViews + localIncrement),
          lastViewedAt: data.lastViewedAt
        };
      });

      setStats(prev => ({ ...prev, ...newStats }));
      setIsLoading(false);
    }, (error) => {
      console.warn("Listening to place stats (offline/cache):", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const incrementPlaceView = useCallback(async (placeId: string, customBaseline = 0) => {
    if (!placeId) return;

    const now = Date.now();
    const timestamps = getStoredTimestamps();
    const lastViewedAt = timestamps[placeId] || 0;

    // 30 Dakika Anti-Spam Kuralı: Aynı mekana son 30 dakika içinde girilmişse tekrar sayma
    if (now - lastViewedAt < VIEW_COOLDOWN_MS) {
      return;
    }

    // Son izlenme zamanını güncelle
    timestamps[placeId] = now;
    saveStoredTimestamps(timestamps);

    // 1. Save to LocalStorage immediately
    const localMap = getStoredLocalViews();
    const newLocalCount = (localMap[placeId] || 0) + 1;
    localMap[placeId] = newLocalCount;
    saveStoredLocalViews(localMap);

    const base = customBaseline || getBasePlaceViews(placeId);

    // 2. Optimistically update React State
    setStats(prev => {
      const current = prev[placeId] || { favoriteCount: 0 };
      const currentViews = typeof current.viewCount === 'number' && current.viewCount > 0
        ? current.viewCount
        : base;
      const nextViews = Math.max(currentViews + 1, base + newLocalCount);
      return {
        ...prev,
        [placeId]: {
          ...current,
          viewCount: nextViews
        }
      };
    });

    // 3. Write to Firestore with atomic increment
    try {
      const statsRef = doc(db, 'place_stats', placeId);
      const snap = await getDoc(statsRef);
      if (!snap.exists()) {
        await setDoc(statsRef, {
          viewCount: base + newLocalCount,
          favoriteCount: 0,
          lastViewedAt: new Date().toISOString()
        }, { merge: true });
      } else {
        await setDoc(statsRef, {
          viewCount: increment(1),
          lastViewedAt: new Date().toISOString()
        }, { merge: true });
      }
    } catch (error) {
      console.warn("Firestore sync skipped (stored locally):", error);
    }
  }, []);

  const getPlaceViewCount = useCallback((placeId: string, fallback = 0): number => {
    const fromStats = stats[placeId]?.viewCount;
    const localMap = getStoredLocalViews();
    const localIncrement = localMap[placeId] || 0;
    const base = fallback || getBasePlaceViews(placeId);

    if (typeof fromStats === 'number' && fromStats > 0) {
      return Math.max(fromStats, base + localIncrement);
    }
    return base + localIncrement;
  }, [stats]);

  const requestLocation = useCallback(async () => {
    setIsRequestingLocation(true);
    setLocationError(null);
    try {
      if (Capacitor.isNativePlatform()) {
        const permission = await Geolocation.checkPermissions();
        if (permission.location !== 'granted') {
          const request = await Geolocation.requestPermissions();
          if (request.location !== 'granted') {
            throw new Error('Location permission denied');
          }
        }
      }
      
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      });
      
      setUserLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      });
    } catch (error: any) {
      console.error('Error getting location:', error);
      setLocationError(error.message || 'Could not get location');
    } finally {
      setIsRequestingLocation(false);
    }
  }, []);

  // Haversine formula to calculate distance in km
  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }, []);

  return (
    <PlacesContext.Provider value={{ 
      stats, 
      isLoading, 
      userLocation, 
      locationError, 
      isRequestingLocation, 
      requestLocation,
      calculateDistance,
      incrementPlaceView,
      getPlaceViewCount
    }}>
      {children}
    </PlacesContext.Provider>
  );
};

export const usePlaces = () => {
  const context = useContext(PlacesContext);
  if (context === undefined) {
    throw new Error('usePlaces must be used within a PlacesProvider');
  }
  return context;
};

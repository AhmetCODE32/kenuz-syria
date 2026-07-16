import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { db } from '../services/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { Geolocation, Position } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

interface PlaceStats {
  [placeId: string]: {
    favoriteCount: number;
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
}

const PlacesContext = createContext<PlacesContextType | undefined>(undefined);

export const PlacesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<PlaceStats>({});
  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<LocationData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);

  useEffect(() => {
    // Real-time listener for global favorite counts
    const q = query(collection(db, 'place_stats'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newStats: PlaceStats = {};
      snapshot.forEach((doc) => {
        newStats[doc.id] = doc.data() as { favoriteCount: number };
      });
      setStats(newStats);
      setIsLoading(false);
    }, (error) => {
      console.error("Error listening to place stats:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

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
      calculateDistance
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

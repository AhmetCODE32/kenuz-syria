import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { db } from '../services/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';

interface PlaceStats {
  [placeId: string]: {
    favoriteCount: number;
  };
}

interface PlacesContextType {
  stats: PlaceStats;
  isLoading: boolean;
}

const PlacesContext = createContext<PlacesContextType | undefined>(undefined);

export const PlacesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<PlaceStats>({});
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <PlacesContext.Provider value={{ stats, isLoading }}>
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

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile } from '../types';
import { translations } from '../data/translations';
import { auth, googleProvider, db } from '../services/firebase';
import { signInWithPopup, signInWithCredential, GoogleAuthProvider, signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

interface AuthContextType {
  user: UserProfile | null;
  login: () => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  toggleFavoritePlace: (placeId: string) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch custom user data from Firestore if exists
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);

        let userData: any = {};
        let favorites: string[] = [];
        if (userSnap.exists()) {
          userData = userSnap.data();
          favorites = userData.favorites || [];
        } else {
          // Create initial document
          await setDoc(userRef, { favorites: [], joinDate: new Date().toLocaleDateString() }, { merge: true });
        }

        setUser({
          id: firebaseUser.uid,
          name: userData.name || firebaseUser.displayName || 'Explorer',
          email: firebaseUser.email || '',
          avatar: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200',
          bio: userData.bio || '',
          location: userData.location || '',
          joinDate: userData.joinDate || new Date().toLocaleDateString(),
          favorites
        });
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        const result = await FirebaseAuthentication.signInWithGoogle();
        if (result.credential?.idToken) {
          const credential = GoogleAuthProvider.credential(result.credential.idToken);
          await signInWithCredential(auth, credential);
        } else {
          alert("Giriş yapıldı ama idToken alınamadı! Dönen Veri: " + JSON.stringify(result));
        }
      } else {
        if (auth && googleProvider) {
          await signInWithPopup(auth, googleProvider);
        }
      }
    } catch (error: any) {
      console.error("Firebase Login Error:", error);
      if (Capacitor.isNativePlatform()) {
        alert("Giriş Hatası: " + (error.message || JSON.stringify(error)));
      }
    }
  };

  const logout = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        try {
          await FirebaseAuthentication.signOut();
        } catch (nativeErr) {
          console.warn("Native SignOut issue:", nativeErr);
        }
      }
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Firebase Logout Error:", error);
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const updatedUser = { ...user, ...data };
    
    try {
      const userRef = doc(db, 'users', user.id);
      await setDoc(userRef, data, { merge: true });
      setUser(updatedUser);
    } catch (error) {
      console.error("Error updating profile in Firestore:", error);
    }
  };

  const toggleFavoritePlace = async (placeId: string) => {
    if (!user) return false;
    const userRef = doc(db, 'users', user.id);
    const statsRef = doc(db, 'place_stats', placeId);
    const isFav = user.favorites?.includes(placeId);
    let newFavs = [];
    
    try {
      // 1. Update Global Stats
      const statsSnap = await getDoc(statsRef);
      if (!statsSnap.exists()) {
        // Initialize if doesn't exist
        await setDoc(statsRef, { favoriteCount: isFav ? 0 : 1 });
      } else {
        // Increment or Decrement safely
        const currentCount = statsSnap.data()?.favoriteCount || 0;
        const newCount = isFav ? Math.max(0, currentCount - 1) : currentCount + 1;
        await updateDoc(statsRef, { favoriteCount: newCount });
      }

      // 2. Update User Data
      if (isFav) {
        newFavs = (user.favorites || []).filter(id => id !== placeId);
      } else {
        newFavs = [...(user.favorites || []), placeId];
      }

      await setDoc(userRef, { favorites: newFavs }, { merge: true });
      setUser({ ...user, favorites: newFavs });
      
      // Dispatch event for any legacy listeners
      window.dispatchEvent(new Event('favoritesUpdated'));
      return !isFav;
    } catch (error) {
      console.error("Error toggling favorite:", error);
      return isFav;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, toggleFavoritePlace, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

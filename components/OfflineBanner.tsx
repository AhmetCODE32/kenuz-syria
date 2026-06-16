import React, { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Network } from '@capacitor/network';

const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const { language } = useLanguage();

  useEffect(() => {
    let nativeListener: any;

    const initNetworkTracking = async () => {
      // Get current true native status
      const status = await Network.getStatus();
      setIsOffline(!status.connected);

      // Listen for changes
      nativeListener = await Network.addListener('networkStatusChange', status => {
        setIsOffline(!status.connected);
      });
    };

    initNetworkTracking().catch((error) => {
       console.log("Not running in native capacitor environment, falling back to Web API: ", error);
       
       // Fallback for purely web usage
       const handleOffline = () => setIsOffline(true);
       const handleOnline = () => setIsOffline(false);
       
       window.addEventListener('offline', handleOffline);
       window.addEventListener('online', handleOnline);
    });

    return () => {
      if (nativeListener && nativeListener.remove) {
        nativeListener.remove();
      }
      // Cleanup Web fallbacks (using generic inline or we can just ignore as it unmounts mostly during reload)
      window.removeEventListener('offline', () => setIsOffline(true));
      window.removeEventListener('online', () => setIsOffline(false));
    };
  }, []);

  if (!isOffline) return null;

  const messages = {
    en: 'No internet connection. You are viewing cached data.',
    tr: 'İnternet bağlantısı yok. Çevrimdışı moda geçildi.',
    ar: 'لا يوجد اتصال بالإنترنت. أنت تستخدم وضع عدم الاتصال.',
  };

  const message = messages[language as keyof typeof messages] || messages.en;

  return (
    <div className="bg-orange-500/90 backdrop-blur text-white px-4 py-3 flex items-center justify-center gap-3 text-sm font-bold z-[1000] sticky top-0 drop-shadow-md animate-fade-in-down w-full">
      <WifiOff size={18} className="animate-pulse" />
      <span>{message}</span>
    </div>
  );
};

export default OfflineBanner;

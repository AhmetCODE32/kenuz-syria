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
    en: { title: 'Offline Mode Active', desc: 'You are currently using Kenuz without an internet connection. Most maps and places are still available from your cache.' },
    tr: { title: 'Çevrimdışı Mod Aktif', desc: 'Şu anda internet bağlantınız yok. Haritalar ve mekanlar önbellekten yüklenmeye devam ediyor.' },
    ar: { title: 'وضع عدم الاتصال نشط', desc: 'أنت حالياً لا تتصل بالإنترنت. معظم الخرائط والأماكن لا تزال متاحة من الذاكرة المؤقتة.' },
  };

  const content = messages[language as keyof typeof messages] || messages.en;

  return (
    <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white px-5 py-4 w-full z-[1000] sticky top-0 shadow-lg animate-fade-in-down border-b border-orange-400/30">
      <div className="max-w-7xl mx-auto flex items-start sm:items-center gap-4">
        <div className="p-2 bg-white/20 rounded-full shrink-0">
          <WifiOff size={24} className="animate-pulse" />
        </div>
        <div className="flex-1">
          <h4 className="font-black text-sm md:text-base leading-tight mb-1">{content.title}</h4>
          <p className="text-xs md:text-sm text-white/90 font-medium leading-snug">{content.desc}</p>
        </div>
      </div>
    </div>
  );
};

export default OfflineBanner;

import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';

const BackButtonHandler = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let listenerRef: any;

    const setupListener = async () => {
      listenerRef = await CapacitorApp.addListener('backButton', () => {
        // Eğer kullanıcı ana sayfadaysa ve geri basarsa, uygulamadan tamamen çık
        if (location.pathname === '/') {
          CapacitorApp.exitApp();
        } else {
          // Diğer yönlendirmelerde (Örn: Detay sayfasından çıkarken) sadece bir öncekine geri dön
          navigate(-1);
        }
      });
    };

    setupListener().catch((e) => {
      console.log('Not running in native mobile environment: ', e);
    });

    return () => {
      if (listenerRef && listenerRef.remove) {
        listenerRef.remove();
      }
    };
  }, [location, navigate]);

  return null;
};

export default BackButtonHandler;

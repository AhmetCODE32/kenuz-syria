import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Geolocation } from '@capacitor/geolocation';
import 'leaflet/dist/leaflet.css';
import { Place } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { MapPin, Navigation, Crosshair, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Custom Map Updater Component to handle flyTo when city or places change
const MapUpdater: React.FC<{ places: Place[]; selectedCity: string }> = ({ places, selectedCity }) => {
  const map = useMap();

  useEffect(() => {
    if (selectedCity === 'all' || places.length === 0) {
      // Default center for Syria
      map.flyTo([34.8, 38.5], 6, { duration: 1.5 });
    } else {
      // Calculate bounds of filtered places
      const validPlaces = places.filter(p => p.lat && p.lng);
      if (validPlaces.length > 0) {
        const bounds = L.latLngBounds(validPlaces.map(p => [p.lat!, p.lng!]));
        map.flyToBounds(bounds, { padding: [50, 50], duration: 1.5, maxZoom: 12 });
      }
    }
  }, [places, selectedCity, map]);

  return null;
};

const iconCache: Record<string, L.DivIcon> = {};

const createCustomIcon = (category: string) => {
  if (iconCache[category]) return iconCache[category];

  let colorClass = 'bg-emerald-500';
  if (category === 'History') colorClass = 'bg-amber-500';
  if (category === 'Nature') colorClass = 'bg-green-500';
  if (category === 'Museum') colorClass = 'bg-purple-500';
  if (category === 'City') colorClass = 'bg-blue-500';
  if (category === 'Restaurant') colorClass = 'bg-orange-500';

  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `
      <div class="relative flex items-center justify-center w-8 h-8 group">
        <div class="relative flex items-center justify-center w-6 h-6 ${colorClass} rounded-full shadow-lg border-2 border-white dark:border-stone-900">
          <div class="w-2 h-2 bg-white rounded-full"></div>
        </div>
        <div class="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-r-[4px] border-t-[6px] border-l-transparent border-r-transparent ${colorClass.replace('bg-', 'border-t-')}"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
  iconCache[category] = icon;
  return icon;
};

const userIconBase = L.divIcon({
  className: 'custom-leaflet-icon',
  html: `
    <div class="relative flex items-center justify-center w-8 h-8 group">
      <div class="absolute inset-0 bg-blue-500 rounded-full opacity-40 animate-ping"></div>
      <div class="relative flex items-center justify-center w-5 h-5 bg-blue-600 rounded-full border-[3px] border-white shadow-lg"></div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const UserLocationMarker: React.FC<{
  userLocation: [number, number] | null;
  triggerLocate: number;
  onLocationFound: (lat: number, lng: number) => void;
  onError: () => void;
}> = ({ userLocation, triggerLocate, onLocationFound, onError }) => {
  const map = useMap();

  useEffect(() => {
    if (triggerLocate > 0) {
      map.locate({ setView: false, enableHighAccuracy: true });
    }
  }, [triggerLocate, map]);

  useEffect(() => {
    const onFound = (e: L.LocationEvent) => {
      onLocationFound(e.latlng.lat, e.latlng.lng);
      map.flyTo(e.latlng, 12, { duration: 1.5 });
    };
    const onErr = () => {
      onError();
    };

    map.on('locationfound', onFound);
    map.on('locationerror', onErr);

    return () => {
      map.off('locationfound', onFound);
      map.off('locationerror', onErr);
    };
  }, [map, onLocationFound, onError]);

  if (!userLocation) return null;

  return (
    <Marker position={userLocation} icon={userIconBase} zIndexOffset={1000}>
    </Marker>
  );
};

interface InteractiveMapProps {
  places: Place[];
  selectedCity: string;
}

const InteractiveMap: React.FC<InteractiveMapProps> = ({ places, selectedCity }) => {
  const { t, language, dir } = useLanguage();
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [triggerLocate, setTriggerLocate] = useState(0);
  const [isLocating, setIsLocating] = useState(false);

  const handleLocateClick = async () => {
    setIsLocating(true);
    
    try {
      // First, request native permissions via Capacitor
      const permission = await Geolocation.requestPermissions();
      if (permission.location !== 'granted') {
        throw new Error('Permission denied');
      }
      
      // If native permission is granted, we trigger Leaflet's HTML5 geolocation
      setTriggerLocate(prev => prev + 1);
    } catch (e) {
      setIsLocating(false);
      alert(language === 'tr' ? 'GPS izni reddedildi. Lütfen cihaz ayarlarından uygulamaya konum izni verin.' : language === 'ar' ? 'تم رفض إذن GPS. يرجى منح إذن الموقع للتطبيق من إعدادات الجهاز.' : 'GPS permission denied. Please grant location permission to the app from device settings.');
    }
  };

  const handleLocationFound = (lat: number, lng: number) => {
    setUserLocation([lat, lng]);
    setIsLocating(false);
  };

  const handleLocationError = () => {
    setIsLocating(false);
    alert(language === 'tr' ? 'Konumunuz bulunamadı. Lütfen GPS izinlerinizi kontrol edin.' : language === 'ar' ? 'تعذر العثور على موقعك. يرجى التحقق من أذونات GPS.' : 'Could not find your location. Please check GPS permissions.');
  };

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setIsDarkMode(isDark);

    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Using CartoDB tiles which look premium and support dark mode elegantly
  const tileUrl = isDarkMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  const validPlaces = places.filter(p => p.lat !== undefined && p.lng !== undefined);

  return (
    <div className="w-full h-[500px] md:h-[600px] z-0 relative rounded-3xl overflow-hidden shadow-2xl ring-1 ring-stone-900/5 dark:ring-white/10">
      <MapContainer
        center={[34.8, 38.5]}
        zoom={6}
        minZoom={6}
        maxBounds={[[32.0, 35.0], [37.5, 43.0]]}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', zIndex: 10 }}
        attributionControl={false}
      >
        <TileLayer url={tileUrl} />
        
        <MapUpdater places={validPlaces} selectedCity={selectedCity} />

        {validPlaces.map((place) => {
          const name = language === 'ar' ? place.name : language === 'tr' && place.nameTr ? place.nameTr : place.nameEn || place.name;
          const locName = language === 'ar' ? place.location : language === 'tr' && place.locationTr ? place.locationTr : place.locationEn || place.location;

          return (
            <Marker
              key={place.id}
              position={[place.lat!, place.lng!]}
              icon={createCustomIcon(place.category)}
            >
              <Popup className="custom-popup" closeButton={false}>
                <div 
                  className="w-48 overflow-hidden rounded-xl bg-white dark:bg-stone-900 shadow-xl cursor-pointer"
                  onClick={() => navigate(`/place/${place.id}`)}
                  dir={dir}
                >
                  <div className="h-24 w-full relative">
                    <img src={place.imageUrl} alt={name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                    <div className="absolute bottom-2 left-2 right-2 text-white">
                      <h3 className="font-bold text-sm truncate">{name}</h3>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center text-xs text-stone-500 dark:text-stone-400 mb-2">
                      <MapPin size={12} className="mr-1" />
                      <span>{locName}</span>
                    </div>
                    <button className="w-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 hover:bg-emerald-100 transition-colors">
                      <Navigation size={12} />
                      {t.view_details || 'View Details'}
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
        
        <UserLocationMarker 
          userLocation={userLocation} 
          triggerLocate={triggerLocate} 
          onLocationFound={handleLocationFound} 
          onError={handleLocationError} 
        />
      </MapContainer>
      
      {/* Floating GPS Button */}
      <div className={`absolute bottom-6 ${dir === 'rtl' ? 'left-6' : 'right-6'} z-[400]`}>
        <button
          onClick={handleLocateClick}
          disabled={isLocating}
          className="bg-white dark:bg-stone-800 text-stone-900 dark:text-white p-4 rounded-full shadow-2xl hover:bg-stone-50 dark:hover:bg-stone-700 transition-all focus:outline-none border border-stone-200 dark:border-stone-700 group"
          title="Find My Location"
        >
          {isLocating ? (
            <Loader2 size={24} className="animate-spin text-blue-500" />
          ) : (
            <Crosshair size={24} className={`${userLocation ? 'text-blue-500' : 'text-stone-500 dark:text-stone-400'} group-hover:scale-110 transition-transform`} />
          )}
        </button>
      </div>

      {/* Custom styles to override Leaflet defaults for a cleaner look */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-container {
          background: ${isDarkMode ? '#1a1a1a' : '#f8f9fa'} !important;
          font-family: inherit;
        }
        .custom-popup .leaflet-popup-content-wrapper {
          padding: 0;
          overflow: hidden;
          border-radius: 0.75rem;
          background: transparent;
          box-shadow: none;
        }
        .custom-popup .leaflet-popup-content {
          margin: 0;
          width: 192px !important;
        }
        .custom-popup .leaflet-popup-tip {
          background: ${isDarkMode ? '#1c1917' : '#ffffff'};
        }
      `}} />
    </div>
  );
};

export default InteractiveMap;

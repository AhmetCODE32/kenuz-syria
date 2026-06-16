import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Place } from '../types';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

// Fix for default Leaflet marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png?url';
import iconShadow from 'leaflet/dist/images/marker-shadow.png?url';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapViewProps {
  places: Place[];
}

const MapUpdater: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => {
  const map = useMap();
  useEffect(() => {
    // Optionally we can invalidate size when theme changes if needed, 
    // or change tile layer based on theme visually
    map.invalidateSize();
  }, [theme, map]);
  return null;
};

const MapView: React.FC<MapViewProps> = ({ places }) => {
  const { language } = useLanguage();
  const { actualTheme } = useTheme();

  // Center of Syria approximately
  const defaultCenter: [number, number] = [34.8021, 38.9968];
  const defaultZoom = 6;

  // Define bounds for Syria to restrict panning
  const syriaBounds: L.LatLngBoundsExpression = [
    [32.3, 35.5], // South-West corner
    [37.4, 42.4]  // North-East corner
  ];

  // Function to get localized string helper
  const getLocalizedMapText = (place: Place, key: 'name' | 'location') => {
      if (key === 'name') {
          return place.nameEn && language === 'en' ? place.nameEn : (place.nameTr && language === 'tr' ? place.nameTr : place.name);
      } else {
        return place.locationEn && language === 'en' ? place.locationEn : (place.locationTr && language === 'tr' ? place.locationTr : place.location);
      }
  }

  // Choose tile layer based on theme. 
  // CartoDB has good free basemaps. 'light_all' for light mode, 'dark_all' for dark mode.
  const tileUrl = actualTheme === 'dark' 
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden shadow-sm border border-stone-200 dark:border-stone-800 isolate">
      <MapContainer 
        center={defaultCenter} 
        zoom={defaultZoom} 
        minZoom={6}
        maxBounds={syriaBounds}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <MapUpdater theme={actualTheme} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={tileUrl}
        />
        
        {places.map((place) => {
          // Only render marker if lat, lng are available
          if (!place.lat || !place.lng) return null;

          // Create a beautiful custom HTML marker with the place's image
          const customMarkerIcon = L.divIcon({
            className: 'bg-transparent border-none',
            html: `
              <div class="relative group cursor-pointer hover:z-[1000] transition-transform duration-300 hover:scale-110">
                <div class="w-14 h-14 rounded-full border-4 border-white shadow-xl overflow-hidden bg-stone-100 relative z-10 flex items-center justify-center">
                  <img src="${place.imageUrl}" class="w-full h-full object-cover" alt="marker" onerror="this.src='https://images.unsplash.com/photo-1544928147-79a2dbc1f389?q=80&w=200';" />
                </div>
                <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 shadow-xl rounded-sm z-0"></div>
                <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] font-bold px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none z-20">
                  ${getLocalizedMapText(place, 'name')}
                </div>
              </div>
            `,
            iconSize: [56, 64],
            iconAnchor: [28, 60],
            popupAnchor: [0, -64],
          });

          return (
            <Marker key={place.id} position={[place.lat, place.lng]} icon={customMarkerIcon}>
              <Popup className="custom-popup border-none rounded-2xl overflow-hidden shadow-2xl">
                <div className="p-0 m-0 min-w-[220px]" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                  <div className="relative w-full h-36">
                    <img 
                      src={place.imageUrl} 
                      alt={getLocalizedMapText(place, 'name')} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="font-black text-base leading-tight mb-0.5 drop-shadow-md">
                        {getLocalizedMapText(place, 'name')}
                      </h3>
                      <p className="text-[10px] text-stone-200 font-medium drop-shadow-md flex items-center gap-1">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                        {getLocalizedMapText(place, 'location')}
                      </p>
                    </div>
                  </div>
                  <div className="p-3 bg-white dark:bg-stone-900">
                    <Link 
                      to={`/place/${place.id}`}
                      className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors shadow-sm"
                    >
                      {language === 'ar' ? 'اكتشف المزيد' : (language === 'tr' ? 'Keşfet' : 'Explore')}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className={language === 'ar' ? 'rotate-180' : ''}><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default MapView;

import React, { useEffect, useState } from 'react';
import { Cloud, CloudRain, Sun, Moon, Loader2, CloudLightning, CloudSnow, Wind, Droplets, MapPin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type CityCoords = {
  [key: string]: { lat: number; lon: number; nameEn: string; nameAr: string; nameTr: string };
};

const SYRIAN_CITIES: CityCoords = {
  'şam': { lat: 33.5138, lon: 36.2765, nameEn: 'Damascus', nameAr: 'دمشق', nameTr: 'Şam' },
  'halep': { lat: 36.2021, lon: 37.1343, nameEn: 'Aleppo', nameAr: 'حلب', nameTr: 'Halep' },
  'humus': { lat: 34.7324, lon: 36.7137, nameEn: 'Homs', nameAr: 'حمص', nameTr: 'Humus' },
  'hama': { lat: 35.1318, lon: 36.7578, nameEn: 'Hama', nameAr: 'حماة', nameTr: 'Hama' },
  'lazkiye': { lat: 35.5191, lon: 35.7797, nameEn: 'Latakia', nameAr: 'اللاذقية', nameTr: 'Lazkiye' },
  'tartus': { lat: 34.8890, lon: 35.8866, nameEn: 'Tartus', nameAr: 'طرطوس', nameTr: 'Tartus' },
  'rakka': { lat: 35.9500, lon: 39.0167, nameEn: 'Raqqa', nameAr: 'الرقة', nameTr: 'Rakka' },
  'deraa': { lat: 32.6242, lon: 36.1058, nameEn: 'Daraa', nameAr: 'درعا', nameTr: 'Dera' },
  'deirez-zor': { lat: 35.3333, lon: 40.1500, nameEn: 'Deir ez-Zor', nameAr: 'دير الزور', nameTr: 'Deyrizor' },
  'rif-dimashq': { lat: 33.6361, lon: 36.4517, nameEn: 'Rif Dimashq', nameAr: 'ريف دمشق', nameTr: 'Şam Kırsalı' },
  'menbic': { lat: 36.5281, lon: 37.9536, nameEn: 'Manbij', nameAr: 'منبج', nameTr: 'Münbiç' }
};

// Weather mapping from Open-Meteo WMO code
const getWeatherIcon = (code: number, isDay: number, className: string) => {
  if (code === 0 || code === 1) return isDay ? <Sun className={`${className} text-amber-400`} /> : <Moon className={`${className} text-stone-200`} />;
  if (code === 2 || code === 3) return isDay ? <Cloud className={`${className} text-sky-300`} /> : <Cloud className={`${className} text-stone-400`} />;
  if (code >= 51 && code <= 67) return <CloudRain className={`${className} text-blue-400`} />;
  if (code >= 71 && code <= 77) return <CloudSnow className={`${className} text-white`} />;
  if (code >= 80 && code <= 82) return <CloudRain className={`${className} text-blue-500`} />;
  if (code >= 95) return <CloudLightning className={`${className} text-purple-400`} />;
  return isDay ? <Sun className={`${className} text-amber-400`} /> : <Moon className={`${className} text-stone-200`} />;
};

const getWeatherDesc = (code: number, language: string) => {
  const map: Record<number, { tr: string, en: string, ar: string }> = {
    0: { tr: 'Açık', en: 'Clear', ar: 'صافي' },
    1: { tr: 'Güneşli', en: 'Sunny', ar: 'مشمس' },
    2: { tr: 'Parçalı Bulutlu', en: 'Partly Cloudy', ar: 'غائم جزئياً' },
    3: { tr: 'Bulutlu', en: 'Cloudy', ar: 'غائم' },
    51: { tr: 'Çisenti', en: 'Drizzle', ar: 'رذاذ' },
    61: { tr: 'Yağmurlu', en: 'Rainy', ar: 'ممطر' },
    63: { tr: 'Sağanak Yağış', en: 'Heavy Rain', ar: 'مطر غزير' },
    71: { tr: 'Kar Yağışlı', en: 'Snowy', ar: 'مثلج' },
    95: { tr: 'Fırtına', en: 'Thunderstorm', ar: 'عاصفة' },
  };
  
  // Find closest key if exact match doesn't exist
  let match = map[0];
  if (map[code]) {
    match = map[code];
  } else if (code >= 51 && code <= 67) {
    match = map[61];
  } else if (code >= 71 && code <= 77) {
    match = map[71];
  } else if (code >= 80 && code <= 82) {
    match = map[63];
  }

  return language === 'tr' ? match.tr : language === 'ar' ? match.ar : match.en;
};

interface PlaceWeatherProps {
  locationName: string;
  variant?: 'pill' | 'card';
}

const PlaceWeather: React.FC<PlaceWeatherProps> = ({ locationName, variant = 'pill' }) => {
  const { language } = useLanguage();
  const [weather, setWeather] = useState<{ temp: number, code: number, isDay: number, wind?: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Search across all languages to find the matching city
    const locKey = locationName.toLowerCase().trim();
    let coords = SYRIAN_CITIES['şam']; // default
    
    // Özel kontrol: Rif Dimashq "دمشق" kelimesini de içerdiği için önce onu arıyoruz
    if (locKey.includes('ريف دمشق') || locKey.includes('rif dimashq') || locKey.includes('kırsalı')) {
      coords = SYRIAN_CITIES['rif-dimashq'];
    } else {
      for (const city of Object.values(SYRIAN_CITIES)) {
        if (
          locKey === city.nameEn.toLowerCase() || 
          locKey === city.nameTr.toLowerCase() || 
          locKey === city.nameAr ||
          locKey.includes(city.nameAr) ||
          locKey.includes(city.nameEn.toLowerCase())
        ) {
          coords = city;
          break;
        }
      }
    }

    const fetchWeather = async () => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m`);
        const data = await res.json();
        if (data.current) {
          setWeather({
            temp: Math.round(data.current.temperature_2m),
            code: data.current.weather_code,
            isDay: data.current.is_day,
            wind: Math.round(data.current.wind_speed_10m)
          });
        } else if (data.current_weather) {
          setWeather({
            temp: Math.round(data.current_weather.temperature),
            code: data.current_weather.weathercode,
            isDay: data.current_weather.is_day,
            wind: Math.round(data.current_weather.windspeed)
          });
        }
      } catch (error) {
        console.error("Failed to fetch weather", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [locationName]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 w-[95px] h-[38px]">
        <Loader2 size={16} className="text-white animate-spin" />
      </div>
    );
  }

  if (!weather) return null;

  if (variant === 'card') {
    const isNight = weather.isDay === 0;
    const bgGradient = isNight 
      ? 'bg-gradient-to-br from-slate-900 to-indigo-950' 
      : 'bg-gradient-to-br from-sky-400 to-blue-600';

    return (
      <div className={`relative w-full rounded-3xl p-5 shadow-xl animate-fade-in-up border border-white/10 ${bgGradient} overflow-hidden mb-6`}>
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/20 blur-[30px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-white/90 text-xs font-bold uppercase tracking-widest mb-1">
              <MapPin size={14} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
              {locationName}
            </div>
            <div className="flex items-end gap-2">
              <span className="text-5xl font-black text-white leading-none tracking-tighter drop-shadow-md">
                {weather.temp}°C
              </span>
            </div>
            <span className="text-white/90 font-medium text-sm mt-1 block drop-shadow-sm">
              {getWeatherDesc(weather.code, language)}
            </span>
          </div>
          
          <div className="flex flex-col items-center gap-3">
            <div className="animate-pulse-slow">
              {getWeatherIcon(weather.code, weather.isDay, "w-16 h-16 drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]")}
            </div>
            {weather.wind !== undefined && (
              <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-full backdrop-blur-md border border-white/10 text-white text-xs font-bold">
                <Wind size={12} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
                {weather.wind} km/h
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-lg animate-fade-in-up">
      {getWeatherIcon(weather.code, weather.isDay, "w-5 h-5 drop-shadow-md")}
      <div className="flex flex-col">
        <span className="text-white font-black text-sm leading-tight drop-shadow-md">
          {weather.temp}°C
        </span>
        <span className="text-white/80 font-medium text-[10px] leading-tight uppercase tracking-wider">
          {getWeatherDesc(weather.code, language)}
        </span>
      </div>
    </div>
  );
};

export default PlaceWeather;

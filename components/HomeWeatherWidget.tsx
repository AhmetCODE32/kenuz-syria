import React, { useEffect, useState } from 'react';
import { Cloud, CloudRain, Sun, Moon, CloudLightning, CloudSnow, MapPin, Wind, Droplets, Thermometer, Compass, Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HomeWeatherWidgetProps {
  variant?: 'mobile' | 'web';
}

type CityWeatherConfig = {
  id: string;
  lat: number;
  lon: number;
  nameAr: string;
  nameTr: string;
  nameEn: string;
};

const SYRIAN_WEATHER_CITIES: CityWeatherConfig[] = [
  { id: 'damascus', lat: 33.5138, lon: 36.2765, nameAr: 'دمشق', nameTr: 'Şam', nameEn: 'Damascus' },
  { id: 'aleppo', lat: 36.2021, lon: 37.1343, nameAr: 'حلب', nameTr: 'Halep', nameEn: 'Aleppo' },
  { id: 'homs', lat: 34.7324, lon: 36.7137, nameAr: 'حمص', nameTr: 'Humus', nameEn: 'Homs' },
  { id: 'latakia', lat: 35.5191, lon: 35.7797, nameAr: 'اللاذقية', nameTr: 'Lazkiye', nameEn: 'Latakia' },
  { id: 'tartus', lat: 34.8890, lon: 35.8866, nameAr: 'طرطوس', nameTr: 'Tartus', nameEn: 'Tartus' },
  { id: 'raqqa', lat: 35.9500, lon: 39.0167, nameAr: 'الرقة', nameTr: 'Rakka', nameEn: 'Raqqa' },
  { id: 'deir', lat: 35.3333, lon: 40.1500, nameAr: 'دير الزور', nameTr: 'Deyrizor', nameEn: 'Deir ez-Zor' },
];

interface WeatherData {
  temp: number;
  feelsLike: number;
  humidity: number;
  code: number;
  isDay: number;
  wind: number;
  tempMax: number;
  tempMin: number;
}

const HomeWeatherWidget: React.FC<HomeWeatherWidgetProps> = ({ variant = 'mobile' }) => {
  const { language } = useLanguage();
  const [selectedCity, setSelectedCity] = useState<CityWeatherConfig>(SYRIAN_WEATHER_CITIES[0]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const fetchWeather = async () => {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
        const res = await fetch(url);
        const data = await res.json();
        
        if (isMounted && data.current) {
          setWeather({
            temp: Math.round(data.current.temperature_2m),
            feelsLike: Math.round(data.current.apparent_temperature),
            humidity: Math.round(data.current.relative_humidity_2m),
            code: data.current.weather_code,
            isDay: data.current.is_day,
            wind: Math.round(data.current.wind_speed_10m),
            tempMax: data.daily?.temperature_2m_max ? Math.round(data.daily.temperature_2m_max[0]) : Math.round(data.current.temperature_2m) + 3,
            tempMin: data.daily?.temperature_2m_min ? Math.round(data.daily.temperature_2m_min[0]) : Math.round(data.current.temperature_2m) - 4,
          });
        }
      } catch (error) {
        console.error("Error fetching Syrian weather:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchWeather();
    return () => { isMounted = false; };
  }, [selectedCity]);

  const getIcon = (size: number) => {
    if (!weather) return <Sun size={size} className="text-yellow-300" />;
    const { code, isDay } = weather;
    
    if (code === 0 || code === 1) {
      return isDay 
        ? <Sun size={size} className="text-amber-300 drop-shadow-[0_0_20px_rgba(251,191,36,0.8)] animate-spin-slow" /> 
        : <Moon size={size} className="text-sky-100 drop-shadow-[0_0_20px_rgba(224,242,254,0.8)]" />;
    }
    if (code === 2 || code === 3) {
      return <Cloud size={size} className="text-sky-200 drop-shadow-[0_0_15px_rgba(224,242,254,0.6)]" />;
    }
    if (code >= 45 && code <= 48) {
      return <Cloud size={size} className="text-stone-300 opacity-80" />;
    }
    if (code >= 51 && code <= 67) {
      return <CloudRain size={size} className="text-blue-300 drop-shadow-[0_0_15px_rgba(147,197,253,0.7)] animate-bounce-slow" />;
    }
    if (code >= 71 && code <= 77) {
      return <CloudSnow size={size} className="text-cyan-100 drop-shadow-[0_0_15px_rgba(207,250,254,0.8)]" />;
    }
    if (code >= 80 && code <= 82) {
      return <CloudRain size={size} className="text-blue-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.8)]" />;
    }
    if (code >= 95) {
      return <CloudLightning size={size} className="text-amber-300 drop-shadow-[0_0_20px_rgba(252,211,77,0.9)] animate-pulse" />;
    }
    return <Sun size={size} className="text-amber-300" />;
  };

  const getDesc = () => {
    if (!weather) return '';
    const code = weather.code;
    const map: Record<number, { tr: string; en: string; ar: string }> = {
      0: { tr: 'Açık Güneşli', en: 'Clear Sky', ar: 'سماء صافية' },
      1: { tr: 'Güneşli', en: 'Sunny', ar: 'مشمس' },
      2: { tr: 'Parçalı Bulutlu', en: 'Partly Cloudy', ar: 'غائم جزئياً' },
      3: { tr: 'Bulutlu', en: 'Overcast', ar: 'غائم كلياً' },
      45: { tr: 'Sisli', en: 'Foggy', ar: 'ضبابي' },
      48: { tr: 'Puslu', en: 'Hazy', ar: 'غائم جزئياً مع ضباب' },
      51: { tr: 'Hafif Çisenti', en: 'Light Drizzle', ar: 'رذاذ خفيف' },
      61: { tr: 'Yağmurlu', en: 'Rainy', ar: 'أمطار هاطلة' },
      63: { tr: 'Kuvvetli Yağış', en: 'Heavy Rain', ar: 'أمطار غزيرة' },
      71: { tr: 'Kar Yağışlı', en: 'Snowfall', ar: 'تساقط الثلوج' },
      80: { tr: 'Sağanak Yağış', en: 'Rain Showers', ar: 'زخات مطرية' },
      95: { tr: 'Gökgürültülü Fırtına', en: 'Thunderstorm', ar: 'عاصفة رعدية' },
    };

    if (map[code]) {
      const match = map[code];
      return language === 'tr' ? match.tr : language === 'ar' ? match.ar : match.en;
    }
    if (code >= 51 && code <= 67) return language === 'tr' ? 'Yağmurlu' : language === 'ar' ? 'ممطر' : 'Rainy';
    if (code >= 71 && code <= 77) return language === 'tr' ? 'Kar Yağışlı' : language === 'ar' ? 'مثلج' : 'Snowy';
    if (code >= 80 && code <= 82) return language === 'tr' ? 'Sağanak' : language === 'ar' ? 'زخات مطر' : 'Showers';
    if (code >= 95) return language === 'tr' ? 'Fırtına' : language === 'ar' ? 'عاصفة' : 'Thunderstorm';
    
    return language === 'tr' ? 'Açık' : language === 'ar' ? 'صافي' : 'Clear';
  };

  const cityName = language === 'ar' ? selectedCity.nameAr : language === 'tr' ? selectedCity.nameTr : selectedCity.nameEn;
  const isNight = weather?.isDay === 0;

  // Dynamic Theme Gradients
  const bgGradient = isNight
    ? 'bg-gradient-to-br from-slate-950 via-indigo-950 to-stone-900 border-indigo-500/20 text-white'
    : weather && weather.code >= 51
    ? 'bg-gradient-to-br from-slate-800 via-sky-900 to-indigo-900 border-sky-400/20 text-white'
    : 'bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-700 border-white/20 text-white';

  if (variant === 'web') {
    return (
      <div className={`relative w-full max-w-4xl mx-auto overflow-hidden rounded-[2.5rem] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.35)] animate-fade-in-up border ${bgGradient} transform-gpu hover:scale-[1.01] transition-all duration-500`}>
        {/* Background Ambient Lights */}
        <div className="absolute -top-32 -right-32 w-72 h-72 bg-white/10 blur-[70px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-72 h-72 bg-amber-500/10 blur-[70px] rounded-full pointer-events-none" />

        {/* City Selector Pills */}
        <div className="relative z-10 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 border-b border-white/10">
          <div className="flex items-center gap-1.5 shrink-0">
            <Compass size={16} className="text-amber-300 animate-spin-slow" />
            <span className="text-xs font-black uppercase tracking-wider text-white/80">
              {language === 'tr' ? 'Şehir Seç' : language === 'ar' ? 'اختر المدينة' : 'Select City'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {SYRIAN_WEATHER_CITIES.map((c) => {
              const active = c.id === selectedCity.id;
              const name = language === 'ar' ? c.nameAr : language === 'tr' ? c.nameTr : c.nameEn;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCity(c)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-md scale-105'
                      : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Weather Information Display */}
        {loading ? (
          <div className="relative z-10 flex items-center justify-center py-16 min-h-[140px]">
            <Loader2 size={32} className="text-white animate-spin" />
          </div>
        ) : weather ? (
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-8 text-left">
              <div className="animate-pulse-slow shrink-0">
                {getIcon(88)}
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin size={18} className={isNight ? 'text-indigo-400' : 'text-amber-300'} />
                  <h3 className="text-white font-black text-2xl tracking-tight drop-shadow-md">
                    {cityName}
                  </h3>
                  <span className="bg-white/10 text-white/90 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full backdrop-blur-md border border-white/10">
                    {language === 'tr' ? 'Canlı' : language === 'ar' ? 'مباشر' : 'Live'}
                  </span>
                </div>

                <div className="flex items-baseline gap-4">
                  <span className="text-7xl font-black text-white leading-none tracking-tighter drop-shadow-xl">
                    {weather.temp}°C
                  </span>
                  <span className="text-xl font-bold text-white/90 drop-shadow-sm">
                    {getDesc()}
                  </span>
                </div>

                {/* Min / Max Temp & Feels Like */}
                <div className="flex items-center gap-4 mt-3 text-xs font-medium text-white/80">
                  <span className="flex items-center gap-1">
                    <Thermometer size={14} className="text-amber-300" />
                    {language === 'tr' ? 'Hissedilen:' : language === 'ar' ? 'المحسوسة:' : 'Feels:'} <strong className="font-bold text-white">{weather.feelsLike}°C</strong>
                  </span>
                  <span className="opacity-40">•</span>
                  <span>
                    {weather.tempMin}° / {weather.tempMax}°C
                  </span>
                </div>
              </div>
            </div>

            {/* Metrics Badges */}
            <div className="flex flex-wrap md:flex-col gap-3 w-full md:w-auto shrink-0 justify-center">
              <div className="flex items-center gap-3 bg-black/20 px-5 py-3 rounded-2xl backdrop-blur-md border border-white/10 flex-1 md:flex-none">
                <Wind size={18} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
                <div className="flex flex-col text-left">
                  <span className="text-[10px] uppercase font-bold text-white/60">{language === 'tr' ? 'Rüzgar' : language === 'ar' ? 'الرياح' : 'Wind'}</span>
                  <span className="text-sm font-black text-white">{weather.wind} km/h</span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-black/20 px-5 py-3 rounded-2xl backdrop-blur-md border border-white/10 flex-1 md:flex-none">
                <Droplets size={18} className={isNight ? 'text-indigo-300' : 'text-cyan-200'} />
                <div className="flex flex-col text-left">
                  <span className="text-[10px] uppercase font-bold text-white/60">{language === 'tr' ? 'Nem' : language === 'ar' ? 'الرطوبة' : 'Humidity'}</span>
                  <span className="text-sm font-black text-emerald-300">%{weather.humidity}</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // Mobile Variant
  return (
    <div className={`relative w-full max-w-sm mx-auto overflow-hidden rounded-[2.5rem] p-6 shadow-[0_20px_40px_rgba(0,0,0,0.35)] animate-fade-in-up border ${bgGradient} transform-gpu hover:scale-[1.01] transition-all duration-500`}>
      {/* Decorative Glow */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-white/10 blur-[50px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-amber-500/10 blur-[50px] rounded-full pointer-events-none" />

      {/* City Selector Pill */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar pb-3 mb-4 border-b border-white/10 relative z-10">
        {SYRIAN_WEATHER_CITIES.map((c) => {
          const active = c.id === selectedCity.id;
          const name = language === 'ar' ? c.nameAr : language === 'tr' ? c.nameTr : c.nameEn;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCity(c)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="relative z-10 flex items-center justify-center py-12 min-h-[170px]">
          <Loader2 size={28} className="text-white animate-spin" />
        </div>
      ) : weather ? (
        <div className="relative z-10 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="flex flex-col text-left">
              <h3 className="text-white font-black text-2xl tracking-tight drop-shadow-md flex items-center gap-2">
                <MapPin size={18} className={isNight ? 'text-indigo-400' : 'text-amber-300'} />
                {cityName}
              </h3>
              <span className="text-white/90 font-medium text-xs mt-0.5">{getDesc()}</span>
            </div>
            <div className="animate-pulse-slow">
              {getIcon(52)}
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-[5rem] font-black text-white leading-none tracking-tighter drop-shadow-lg">
              {weather.temp}
            </span>
            <span className="text-2xl font-bold text-white/80">°C</span>
            <span className="text-xs text-white/70 ml-auto font-medium">
              {language === 'tr' ? 'Hissedilen:' : language === 'ar' ? 'المحسوسة:' : 'Feels:'} <strong className="text-white">{weather.feelsLike}°</strong>
            </span>
          </div>

          <div className="w-full h-px bg-white/20 mb-4" />

          <div className="flex justify-between items-center text-white/90">
            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
              <Wind size={14} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
              <span className="text-xs font-bold">{weather.wind} km/h</span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
              <Droplets size={14} className={isNight ? 'text-indigo-300' : 'text-cyan-200'} />
              <span className="text-xs font-bold text-emerald-300">%{weather.humidity} Nem</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default HomeWeatherWidget;

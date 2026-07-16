import React, { useEffect, useState } from 'react';
import { Cloud, CloudRain, Sun, Moon, CloudLightning, CloudSnow, MapPin, Wind, Droplets } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HomeWeatherWidgetProps {
  variant?: 'mobile' | 'web';
}

const HomeWeatherWidget: React.FC<HomeWeatherWidgetProps> = ({ variant = 'mobile' }) => {
  const { language } = useLanguage();
  const [weather, setWeather] = useState<{ temp: number, code: number, isDay: number, wind: number } | null>(null);
  
  // Şam koordinatları
  const lat = 33.5138;
  const lon = 36.2765;

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await res.json();
        if (data.current_weather) {
          setWeather({
            temp: Math.round(data.current_weather.temperature),
            code: data.current_weather.weathercode,
            isDay: data.current_weather.is_day,
            wind: Math.round(data.current_weather.windspeed)
          });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchWeather();
  }, []);

  if (!weather) return null;

  const getIcon = (size: number) => {
    if (weather.code <= 1) return weather.isDay ? <Sun size={size} className="text-yellow-300 drop-shadow-[0_0_15px_rgba(253,224,71,0.8)]" /> : <Moon size={size} className="text-blue-100 drop-shadow-[0_0_15px_rgba(219,234,254,0.8)]" />;
    if (weather.code <= 3) return weather.isDay ? <Cloud size={size} className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]" /> : <Cloud size={size} className="text-slate-300 drop-shadow-[0_0_15px_rgba(203,213,225,0.5)]" />;
    if (weather.code <= 67) return <CloudRain size={size} className="text-blue-200 drop-shadow-[0_0_15px_rgba(191,219,254,0.6)]" />;
    if (weather.code >= 95) return <CloudLightning size={size} className="text-purple-300 drop-shadow-[0_0_15px_rgba(216,180,254,0.6)]" />;
    return <Sun size={size} className="text-yellow-300" />;
  };

  const getDesc = () => {
    const code = weather.code;
    const map: any = {
      0: { tr: 'Açık Hava', en: 'Clear Sky', ar: 'سماء صافية' },
      1: { tr: 'Güneşli', en: 'Sunny', ar: 'مشمس' },
      2: { tr: 'Parçalı Bulutlu', en: 'Partly Cloudy', ar: 'غائم جزئياً' },
      3: { tr: 'Bulutlu', en: 'Cloudy', ar: 'غائم' },
      61: { tr: 'Yağmurlu', en: 'Rainy', ar: 'ممطر' },
    };
    let match = map[0];
    if (map[code]) match = map[code];
    else if (code >= 51) match = map[61];
    return language === 'tr' ? match.tr : language === 'ar' ? match.ar : match.en;
  };

  const isNight = weather.isDay === 0;
  
  // Premium Gradient Backgrounds
  const bgGradient = isNight 
    ? 'bg-gradient-to-br from-indigo-950 via-slate-900 to-black' 
    : 'bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600';

  if (variant === 'web') {
    return (
      <div className={`relative w-full max-w-4xl mx-auto overflow-hidden rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-fade-in-up mt-8 border border-white/10 ${bgGradient} transform-gpu hover:scale-[1.02] transition-transform duration-500`}>
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-white/10 blur-[60px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-black/20 blur-[60px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="animate-pulse-slow">
              {getIcon(80)}
            </div>
            
            <div className="flex flex-col text-left">
              <h3 className="text-white/90 font-bold text-sm tracking-widest uppercase mb-1 flex items-center gap-2">
                <MapPin size={16} className={isNight ? 'text-indigo-400' : 'text-sky-200'} />
                {language === 'ar' ? 'دمشق' : language === 'tr' ? 'Şam' : 'Damascus'}
              </h3>
              <div className="flex items-baseline gap-4">
                <span className="text-7xl font-black text-white leading-none tracking-tighter drop-shadow-lg">
                  {weather.temp}°
                </span>
                <span className="text-2xl font-medium text-white/80">
                  {getDesc()}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 bg-black/20 px-5 py-3 rounded-full backdrop-blur-md border border-white/10">
              <Wind size={20} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
              <span className="text-sm font-bold text-white">{weather.wind} km/h</span>
            </div>
            
            <div className="flex items-center gap-3 bg-black/20 px-5 py-3 rounded-full backdrop-blur-md border border-white/10">
              <Droplets size={20} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
              <span className="text-sm font-bold text-emerald-300">{language === 'ar' ? 'مباشر' : language === 'tr' ? 'Canlı' : 'Live Weather'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full max-w-sm overflow-hidden rounded-[2.5rem] p-6 shadow-[0_20px_40px_rgba(0,0,0,0.3)] animate-fade-in-up mt-8 border border-white/10 ${bgGradient} transform-gpu hover:scale-[1.02] transition-transform duration-500`}>
      
      {/* Decorative Glow & Clouds */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-white/10 blur-[50px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-black/20 blur-[50px] rounded-full pointer-events-none" />
      
      {/* Main Content */}
      <div className="relative z-10 flex flex-col h-full justify-between">
        
        {/* Top Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex flex-col">
            <h3 className="text-white font-black text-2xl tracking-tight drop-shadow-md flex items-center gap-2">
              <MapPin size={20} className={isNight ? 'text-indigo-400' : 'text-sky-200'} />
              {language === 'ar' ? 'دمشق' : language === 'tr' ? 'Şam' : 'Damascus'}
            </h3>
            <span className="text-white/80 font-medium text-sm mt-1">{getDesc()}</span>
          </div>
          <div className="animate-pulse-slow">
            {getIcon(48)}
          </div>
        </div>
        
        {/* Temperature */}
        <div className="flex items-start gap-1 mb-8">
          <span className="text-[5.5rem] font-black text-white leading-none tracking-tighter drop-shadow-lg">
            {weather.temp}
          </span>
          <span className="text-3xl font-bold text-white/80 mt-2">°C</span>
        </div>
        
        {/* Divider */}
        <div className="w-full h-px bg-white/20 mb-5" />
        
        {/* Bottom Metrics */}
        <div className="flex justify-between items-center text-white/90">
          <div className="flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
            <Wind size={14} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
            <span className="text-xs font-bold">{weather.wind} km/h</span>
          </div>
          
          <div className="flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
            <Droplets size={14} className={isNight ? 'text-indigo-300' : 'text-sky-200'} />
            <span className="text-xs font-bold text-emerald-300">{language === 'ar' ? 'مباشر' : language === 'tr' ? 'Canlı' : 'Live'}</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HomeWeatherWidget;

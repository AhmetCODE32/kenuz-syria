
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface SyriaMapProps {
  onProvinceSelect: (province: string) => void;
  selectedProvince: string;
}

const PROVINCES = [
  { id: 'damascus', name: 'دمشق', nameEn: 'Damascus', x: 250, y: 380 },
  { id: 'rif_dimashq', name: 'ريف دمشق', nameEn: 'Rif Dimashq', x: 230, y: 360 },
  { id: 'aleppo', name: 'حلب', nameEn: 'Aleppo', x: 300, y: 150 },
  { id: 'homs', name: 'حمص', nameEn: 'Homs', x: 320, y: 300 },
  { id: 'hama', name: 'حماة', nameEn: 'Hama', x: 280, y: 250 },
  { id: 'latakia', name: 'الالاذقية', nameEn: 'Latakia', x: 200, y: 200 },
  { id: 'tartus', name: 'طرطوس', nameEn: 'Tartus', x: 210, y: 280 },
  { id: 'daraa', name: 'درعا', nameEn: 'Daraa', x: 260, y: 440 },
  { id: 'suwayda', name: 'السويداء', nameEn: 'Suwayda', x: 310, y: 440 },
  { id: 'idlib', name: 'إدلب', nameEn: 'Idlib', x: 240, y: 180 },
  { id: 'deir_ez_zor', name: 'دير الزور', nameEn: 'Deir ez-Zor', x: 550, y: 250 },
  { id: 'raqqa', name: 'الرقة', nameEn: 'Raqqa', x: 450, y: 180 },
  { id: 'hasakah', name: 'الحسكة', nameEn: 'Hasakah', x: 650, y: 120 },
  { id: 'quneitra', name: 'القنيطرة', nameEn: 'Quneitra', x: 210, y: 420 },
];

const SyriaMap: React.FC<SyriaMapProps> = ({ onProvinceSelect, selectedProvince }) => {
  const { language } = useLanguage();

  return (
    <div className="relative w-full max-w-4xl mx-auto aspect-[16/10] bg-stone-100 rounded-[3rem] border border-stone-200 overflow-hidden shadow-inner p-8">
      <svg viewBox="0 0 800 500" className="w-full h-full drop-shadow-2xl">
        {/* Simplified Syria Outline */}
        <path
          d="M150,200 L250,100 L450,80 L700,100 L750,250 L650,450 L400,480 L200,450 L150,400 Z"
          fill="#e2e8f0"
          stroke="#94a3b8"
          strokeWidth="2"
        />
        
        {PROVINCES.map((p) => {
          const isActive = selectedProvince === p.name || (selectedProvince === 'الكل' && false);
          const isMatch = selectedProvince === p.name;

          return (
            <g 
              key={p.id} 
              className="cursor-pointer group" 
              onClick={() => onProvinceSelect(isMatch ? 'الكل' : p.name)}
            >
              {/* Point */}
              <circle
                cx={p.x}
                cy={p.y}
                r={isMatch ? "8" : "6"}
                fill={isMatch ? "#10b981" : "#94a3b8"}
                className="transition-all duration-300 group-hover:fill-emerald-500 group-hover:r-8"
              />
              {/* Glow */}
              {isMatch && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="12"
                  fill="#10b981"
                  className="animate-ping opacity-20"
                />
              )}
              {/* Label */}
              <text
                x={p.x}
                y={p.y - 15}
                textAnchor="middle"
                className={`text-[10px] font-black uppercase tracking-tighter ${isMatch ? 'fill-emerald-600' : 'fill-stone-400'} transition-colors pointer-events-none`}
              >
                {language === 'ar' ? p.name : p.nameEn}
              </text>
            </g>
          );
        })}
      </svg>
      
      <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
         <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-stone-100 shadow-sm max-w-xs">
            <h4 className="font-black text-stone-900 text-sm mb-1">{language === 'ar' ? 'خارطة الكنوز' : 'Treasures Map'}</h4>
            <p className="text-[10px] text-stone-500 leading-relaxed font-bold">
               {language === 'ar' 
                 ? 'انقر على أي نقطة لتصفية المعالم حسب المحافظة.' 
                 : 'Click on any point to filter landmarks by province.'}
            </p>
         </div>
         <div className="text-[10px] font-black text-stone-300 uppercase tracking-[0.3em]">
            KENUZ SYRIA • BY AHMET SEYCERI
         </div>
      </div>
    </div>
  );
};

export default SyriaMap;

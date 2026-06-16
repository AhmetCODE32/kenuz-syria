import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, MapPin, Sparkles, BookOpen, Landmark, ScrollText, Soup } from 'lucide-react';
import { PlaceDetails } from '../types';

interface PlaceStoryProps {
  place: PlaceDetails;
  onClose: () => void;
  language: 'ar' | 'en' | 'tr';
}

const PlaceStory: React.FC<PlaceStoryProps> = ({ place, onClose, language }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const SLIDE_DURATION = 8000; // 8 seconds per slide

  const slides = [
    {
      title: place.name,
      content: place.translations[language]?.name || place.name,
      image: place.imageUrl,
      icon: <MapPin className="text-white" />,
      type: 'intro'
    },
    {
      title: language === 'tr' ? 'Tarihçe' : language === 'ar' ? 'التاريخ' : 'History',
      content: place.translations[language]?.history || place.fullDescription,
      image: place.imageUrl,
      icon: <BookOpen className="text-white" />,
      type: 'text'
    },
    {
      title: language === 'tr' ? 'Mimari' : language === 'ar' ? 'العمارة' : 'Architecture',
      content: place.translations[language]?.architecture || place.fullDescription,
      image: place.imageUrl,
      icon: <Landmark className="text-white" />,
      type: 'text'
    },
    {
      title: language === 'tr' ? 'Efsaneler' : language === 'ar' ? 'الأساطير' : 'Legends',
      content: place.translations[language]?.legendOrSecret || place.translations[language]?.culturalSignificance || place.fullDescription,
      image: place.imageUrl,
      icon: <ScrollText className="text-white" />,
      type: 'text'
    },
    {
      title: language === 'tr' ? 'Tavsiyeler' : language === 'ar' ? 'نصائح' : 'Tips',
      content: place.translations[language]?.tips?.[0] || place.tips?.[0],
      image: place.imageUrl,
      icon: <Sparkles className="text-white" />,
      type: 'text'
    }
  ].filter(s => s.content);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          if (currentSlide < slides.length - 1) {
            setCurrentSlide(curr => curr + 1);
            return 0;
          } else {
            onClose();
            return 100;
          }
        }
        return prev + (100 / (SLIDE_DURATION / 100));
      });
    }, 100);

    return () => clearInterval(timer);
  }, [currentSlide, slides.length, onClose]);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
      setProgress(0);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Progress Bars */}
      <div className="absolute top-4 left-4 right-4 z-20 flex gap-1">
        {slides.map((_, idx) => (
          <div key={idx} className="h-1 flex-grow bg-white/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-white"
              initial={{ width: 0 }}
              animate={{ 
                width: idx < currentSlide ? '100%' : idx === currentSlide ? `${progress}%` : '0%' 
              }}
              transition={{ duration: 0.1 }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-10 left-6 right-6 z-20 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
            {slides[currentSlide].icon}
          </div>
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-widest">{slides[currentSlide].title}</h3>
            <p className="text-white/60 text-[10px]">{place.location}</p>
          </div>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 text-white hover:bg-white/20 transition-all">
          <X size={20} />
        </button>
      </div>

      {/* Slide Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.5 }}
          className="relative w-full h-full flex items-center justify-center"
        >
          <div className="absolute inset-0">
            {place.videoUrl ? (
              <video 
                src={place.videoUrl} 
                autoPlay 
                muted 
                loop 
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div 
                className="absolute inset-0 bg-cover bg-center" 
                style={{ backgroundImage: `url('${slides[currentSlide].image}')` }} 
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-black/90" />
          </div>
          
          <div className="relative z-10 px-8 text-center max-w-2xl">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight tracking-tighter">
                {slides[currentSlide].type === 'intro' ? place.name : slides[currentSlide].title}
              </h2>
              <div className="h-1 w-20 bg-white mx-auto mb-8 rounded-full" />
              <p className="text-xl md:text-2xl text-white font-medium leading-relaxed opacity-90">
                {slides[currentSlide].content}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Areas */}
      <div className="absolute inset-0 z-10 flex">
        <div className="w-1/2 h-full cursor-pointer" onClick={handlePrev} />
        <div className="w-1/2 h-full cursor-pointer" onClick={handleNext} />
      </div>

      {/* Navigation Buttons (Visual Only) */}
      <div className="absolute bottom-10 left-6 right-6 z-20 flex justify-between">
        <button onClick={handlePrev} className={`w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 text-white ${currentSlide === 0 ? 'opacity-0 pointer-events-none' : ''}`}>
          <ChevronLeft size={24} />
        </button>
        <div className="flex items-center gap-1">
          <Soup size={18} className="text-white/40" />
          <span className="text-white/40 text-[10px] font-black tracking-[0.2em] uppercase">Kenuz Syria Stories</span>
        </div>
        <button onClick={handleNext} className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 text-white">
          <ChevronRight size={24} />
        </button>
      </div>
    </motion.div>
  );
};

export default PlaceStory;

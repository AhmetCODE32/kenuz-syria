import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { X, Share2, Download, Loader2, MapPin, Link as LinkIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ShareCardModalProps {
  placeName: string;
  location: string;
  imageUrl: string;
  onClose: () => void;
}

const ShareCardModal: React.FC<ShareCardModalProps> = ({ placeName, location, imageUrl, onClose }) => {
  const { t, language, dir } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleShare = async () => {
    if (!cardRef.current) return;
    setIsGenerating(true);

    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], 'kenuz-syria-share.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        const shareText = language === 'tr' ? `${placeName} - Kenuz Syria'da keşfediyorum!` : language === 'ar' ? `اكتشف ${placeName} مع كنوز سوريا!` : `Discover ${placeName} with Kenuz Syria!`;
        await navigator.share({
          files: [file],
          title: placeName,
          text: `${shareText}\n\n${window.location.href}`,
          url: window.location.href,
        });
      } else {
        // Fallback to download
        const link = document.createElement('a');
        link.download = `${placeName.replace(/\s+/g, '-').toLowerCase()}-kenuz.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch (error) {
      console.error('Error generating image:', error);
      alert('Error generating share card.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" dir={dir}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-sm bg-stone-900 rounded-[2.5rem] p-4 relative"
      >
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition"
        >
          <X size={24} />
        </button>

        {/* The Card to be captured */}
        <div 
          ref={cardRef} 
          className="bg-white rounded-[2rem] overflow-hidden shadow-2xl relative"
          style={{ width: '100%', aspectRatio: '4/5' }}
        >
          <img src={imageUrl} alt={placeName} className="absolute inset-0 w-full h-full object-cover" crossOrigin="anonymous" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
          
          <div className="absolute top-6 left-6 right-6 flex justify-between items-center">
             <div className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/30 text-white font-black text-xs tracking-widest uppercase">
                Kenuz Syria
             </div>
          </div>

          <div className="absolute bottom-6 left-6 right-6 text-white text-left" dir={dir === 'rtl' ? 'rtl' : 'ltr'}>
            <h2 className="text-3xl font-black mb-2 leading-tight drop-shadow-md">{placeName}</h2>
            <div className="flex items-center gap-2 text-white/90 font-bold mb-4">
              <MapPin size={18} />
              <span>{location}</span>
            </div>
            <div className="h-1 w-12 bg-emerald-500 rounded-full"></div>
          </div>
        </div>

        <button
          onClick={handleShare}
          disabled={isGenerating}
          className="mt-6 w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-emerald-700 transition shadow-lg shadow-emerald-500/20 disabled:opacity-70"
        >
          {isGenerating ? <Loader2 className="animate-spin" size={24} /> : (
            <>
              <Share2 size={20} />
              {language === 'ar' ? 'مشاركة كصورة' : (language === 'tr' ? 'Resim Olarak Paylaş' : 'Share as Image')}
            </>
          )}
        </button>

        <button
          onClick={async () => {
            if (navigator.share) {
              await navigator.share({
                title: placeName,
                text: language === 'tr' ? `${placeName} - Kenuz Syria'da keşfediyorum!` : language === 'ar' ? `اكتشف ${placeName} مع كنوز سوريا!` : `Discover ${placeName} with Kenuz Syria!`,
                url: window.location.href,
              });
            } else {
              navigator.clipboard.writeText(window.location.href);
              alert(language === 'tr' ? 'Bağlantı kopyalandı!' : language === 'ar' ? 'تم نسخ الرابط!' : 'Link copied!');
            }
          }}
          className="mt-3 w-full bg-stone-800 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-stone-700 transition"
        >
          <LinkIcon size={20} />
          {language === 'ar' ? 'مشاركة الرابط فقط' : (language === 'tr' ? 'Sadece Link Paylaş' : 'Share Link Only')}
        </button>
      </motion.div>
    </div>
  );
};

export default ShareCardModal;

import React, { useState } from 'react';
import { Coffee, Heart, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Capacitor } from '@capacitor/core';
import { AnimatePresence, motion } from 'framer-motion';

const DonationButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { t, dir } = useLanguage();
  const isAndroid = Capacitor.getPlatform() === 'android';

  if (isAndroid) return null;

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 ${dir === 'rtl' ? 'left-6' : 'right-6'} z-[90] bg-emerald-600 hover:bg-emerald-700 text-white p-3 rounded-full shadow-lg shadow-emerald-500/30 transition-all hover:scale-110 flex items-center gap-2 group animate-fade-in-up`}
      >
        <Heart size={24} className="group-hover:scale-110 transition-transform text-red-300 group-hover:text-red-400" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out font-bold px-0 group-hover:px-2">
          {t.donate}
        </span>
      </button>

      {/* Elegant Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)} 
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass dark:bg-stone-900/90 rounded-[2.5rem] p-8 md:p-10 w-full max-w-lg relative z-10 shadow-2xl overflow-hidden border border-white/20 dark:border-stone-700"
            >
              {/* Decorative Background Blur */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-[60px] pointer-events-none"></div>
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-orange-500/20 rounded-full blur-[60px] pointer-events-none"></div>

              <button 
                onClick={() => setIsOpen(false)} 
                className={`absolute top-6 ${dir === 'rtl' ? 'left-6' : 'right-6'} p-2 bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 transition z-20`}
              >
                <X size={20} />
              </button>

              <div className="text-center relative z-10 mt-4">
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/40 dark:to-emerald-800/20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner rotate-3">
                  <Coffee size={44} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                
                <h2 className="text-2xl md:text-3xl font-black text-stone-900 dark:text-white mb-4 leading-tight">
                  {t.donate_modal_title}
                </h2>
                
                <p className="text-stone-600 dark:text-stone-300 text-sm md:text-base leading-relaxed mb-8 font-medium">
                  {t.donate_modal_desc}
                </p>

                <a
                  href="https://buymeacoffee.com/Ahmet.seyceri"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#FFDD00] hover:bg-[#FFD000] text-stone-900 font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1 hover:shadow-xl shadow-lg"
                >
                  <Coffee size={22} className="text-stone-800" />
                  <span className="text-lg tracking-wide">{t.donate_modal_button}</span>
                </a>
                
                <p className="mt-6 text-xs text-stone-400 dark:text-stone-500 font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                  Made with <Heart size={12} className="text-red-500" /> for Syria
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default DonationButton;


import React, { useState, useRef, useEffect } from 'react';
import { createTourGuideChat } from '../services/geminiService';
import { Send, Sparkles, User, Bot, MapPin, ExternalLink, Map as MapIcon, Loader2, CalendarRange, MapPinned } from 'lucide-react';
import { Chat } from "@google/genai";
import { useLanguage } from '../contexts/LanguageContext';
import { placesData } from '../data/placesData';
import { Place } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import SEO from '../components/SEO';

import Skeleton from '../components/Skeleton';

interface Message {
    id: string;
    role: 'user' | 'model';
    text: string;
    isStreaming?: boolean;
    landmark?: Place;
}

const ChatPlaceCard: React.FC<{ place: Place, lang: string, dir: string }> = ({ place, lang, dir }) => {
    const { t } = useLanguage();
    const getTranslatedValue = (arVal: string, enVal?: string, trVal?: string) => {
        if (lang === 'tr' && trVal) return trVal;
        if (lang === 'en' && enVal) return enVal;
        return arVal;
    };

    const displayName = getTranslatedValue(place.name, place.nameEn, place.nameTr);
    const displayDesc = getTranslatedValue(place.description, place.descriptionEn, place.descriptionTr);

    const mapLink = place.lat && place.lng
        ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
        : `https://www.google.com/maps/search/${encodeURIComponent(displayName + ' ' + place.location)}`;

    return (
        <div className="mt-6 mb-2 glass dark:glass-dark rounded-[2.5rem] overflow-hidden shadow-2xl shadow-stone-200/50 dark:shadow-black/50 animate-fade-in-up max-w-sm">
            <div className="relative aspect-[4/3]">
                <img src={place.imageUrl} alt={displayName} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex items-center gap-1.5 text-white/90 mb-1">
                        <MapPin size={12} className="text-emerald-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{getTranslatedValue(place.location, place.locationEn, place.locationTr)}</span>
                    </div>
                    <h4 className="text-xl font-black text-white leading-tight">{displayName}</h4>
                </div>
            </div>
            <div className="p-6">
                <div className="flex flex-col gap-3">
                    <a
                        href={mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-emerald-600 text-white px-6 py-3.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 uppercase tracking-widest"
                    >
                        <MapIcon size={16} />
                        {t.view_on_map}
                    </a>
                    <button
                        onClick={() => window.location.href = `#/place/${place.id}`}
                        className="w-full bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-white px-6 py-3.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-white dark:hover:bg-stone-800 transition-all uppercase tracking-widest"
                    >
                        <ExternalLink size={16} />
                        {t.details}
                    </button>
                </div>
            </div>
        </div>
    );
};

const PlanTrip: React.FC = () => {
    const { t, language, dir } = useLanguage();
    const [inputValue, setInputValue] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const chatSessionRef = useRef<Chat | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        chatSessionRef.current = createTourGuideChat(language);
    }, [language]);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
        }
    }, [inputValue]);

    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (text: string) => {
        if (!text.trim() || !chatSessionRef.current || isLoading) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text };
        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsLoading(true);

        try {
            const aiMsgId = (Date.now() + 1).toString();
            setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: '', isStreaming: true }]);

            const result = await chatSessionRef.current.sendMessageStream({ message: text });
            let fullText = '';

            for await (const chunk of result) {
                const chunkText = chunk.text;
                if (chunkText) {
                    fullText += chunkText;
                    setMessages(prev => prev.map(msg => msg.id === aiMsgId ? { ...msg, text: fullText } : msg));
                }

                if (chunk.functionCalls) {
                    for (const fc of chunk.functionCalls) {
                        if (fc.name === 'show_landmark_details') {
                            const landmarkNameArg = (fc.args as any)?.landmarkName;
                            if (typeof landmarkNameArg === 'string') {
                                const target = landmarkNameArg.toLowerCase();
                                const found = placesData.find(p =>
                                    p.name.toLowerCase().includes(target) ||
                                    p.nameTr?.toLowerCase().includes(target) ||
                                    p.nameEn?.toLowerCase().includes(target)
                                );
                                if (found) {
                                    setMessages(prev => prev.map(msg => msg.id === aiMsgId ? { ...msg, landmark: found } : msg));
                                }
                            }
                        }
                    }
                }
            }

            setMessages(prev => prev.map(msg => msg.id === aiMsgId ? { ...msg, isStreaming: false } : msg));
        } catch (error) {
            console.error("Chat Error:", error);
            setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: t.chat_error }]);
        } finally {
            setIsLoading(false);
        }
    };

    const escapeHtml = (unsafe: string) => {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    const formatMessage = (text: string) => {
        const lines = text.split('\n');
        return lines.map((line, idx) => {
            const cleanLine = line.trim();
            if (!cleanLine) return <div key={idx} className="h-2"></div>;
            
            // XSS koruması: HTML etiketlerini zararsız hale getir (escape)
            const safeLine = escapeHtml(line);
            const safeCleanLine = safeLine.trim();
            const bolded = safeLine.replace(/\*\*(.*?)\*\*/g, '<strong class="text-stone-900 dark:text-white font-extrabold">$1</strong>');

            if (safeCleanLine.startsWith('##')) {
                return <h3 key={idx} className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-8 mb-4 border-b border-emerald-50 dark:border-stone-800 pb-2">{safeCleanLine.replace(/^#+\s*/, '')}</h3>;
            }
            if (safeCleanLine.startsWith('*') || safeCleanLine.startsWith('-')) {
                return (
                    <div key={idx} className="flex items-start gap-4 mb-3 ps-2 group">
                        <span className="w-2 h-2 bg-emerald-400 rounded-full mt-2.5 shrink-0 group-hover:scale-150 transition-transform"></span>
                        <span className="leading-relaxed text-stone-700 dark:text-stone-300 font-medium text-lg flex-1" dangerouslySetInnerHTML={{ __html: bolded.replace(/^[\*\-]\s*/, '') }} />
                    </div>
                );
            }
            return <p key={idx} className="mb-4 leading-8 text-stone-700 dark:text-stone-300 font-medium text-lg" dangerouslySetInnerHTML={{ __html: bolded }} />;
        });
    };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`flex flex-col items-center justify-center h-[calc(100vh-80px)] bg-gradient-to-br from-[#FAF9F6] to-stone-100 dark:from-stone-950 dark:to-stone-900 relative overflow-hidden px-6 text-center ${language === 'ar' ? "font-['Cairo']" : ""}`}
      dir={dir}
    >
      <SEO
        path="/plan"
        title={`${language === 'ar' ? 'تخطيط الرحلة' : language === 'tr' ? 'Gezi Planlayıcı' : 'Trip Planner'} | Kenuz Syria`}
        description={language === 'ar' ? 'خطط لرحلتك القادمة إلى سوريا مع مرشد الذكاء الاصطناعي الذكي.' : language === 'tr' ? 'Yapay zeka tur rehberi ile Suriye seyahatinizi planlayın.' : 'Plan your upcoming trip to Syria with our AI guide.'}
      />
      <div className="absolute top-10 right-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 left-10 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl"></div>
      
      <div className="relative z-10 max-w-xl mx-auto glass dark:glass-dark p-10 rounded-[3rem] shadow-2xl flex flex-col items-center">
        <div className="w-24 h-24 bg-stone-100 dark:bg-stone-900 rounded-full flex items-center justify-center mb-6 border-4 border-stone-200 dark:border-stone-800">
          <Bot size={40} className="text-stone-400" />
        </div>
        <h2 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white mb-4">
          {language === 'tr' ? 'Geçici Olarak Kullanım Dışı' : language === 'ar' ? 'خارج الخدمة مؤقتاً' : 'Temporarily Out of Service'}
        </h2>
        <p className="text-stone-600 dark:text-stone-400 text-lg font-medium leading-relaxed">
          {language === 'tr' ? 'Yapay zeka tur rehberim şu anda bakımda. Daha iyi bir deneyim sunmak için çalışıyorum. Lütfen daha sonra tekrar dene.' : 
           language === 'ar' ? 'نظام المرشد السياحي بالذكاء الاصطناعي الخاص بي قيد الصيانة حالياً. أعمل على تقديم تجربة أفضل. يرجى المحاولة مرة أخرى لاحقاً.' : 
           'My AI tour guide system is currently under maintenance. I am working to provide a better experience. Please try again later.'}
        </p>
        <button 
          onClick={() => window.history.back()}
          className="mt-8 bg-stone-900 dark:bg-white text-white dark:text-stone-900 px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-transform"
        >
          {language === 'tr' ? 'Geri Dön' : language === 'ar' ? 'العودة' : 'Go Back'}
        </button>
      </div>
    </motion.div>
  );
};

export default PlanTrip;


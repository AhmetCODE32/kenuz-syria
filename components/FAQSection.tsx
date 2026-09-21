import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, Sparkles, MapPin, Utensils, Compass, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export interface FAQItem {
  id: string;
  questionAr: string;
  questionTr: string;
  questionEn: string;
  answerAr: string;
  answerTr: string;
  answerEn: string;
  category: 'damascus' | 'food' | 'aleppo' | 'plan' | 'unesco';
}

export const FAQ_DATA: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'damascus',
    questionAr: 'ما هي أهم المعالم التاريخية التي يجب زيارتها في دمشق القديمة؟',
    questionTr: 'Eski Şam\'da mutlaka görülmesi gereken en önemli tarihi yerler nerelerdir?',
    questionEn: 'What are the top must-visit historical landmarks in Old Damascus?',
    answerAr: 'تضم دمشق القديمة مجموعة من أقدم وأعظم المعالم في العالم، أبرزها: الجامع الأموي الكبير، قصر العظم التاريخي، سوق الحميدية التراثي، الباب الشرقي، الشارع المستقيم، وحي القيمرية العريق المليء بالبيوت الدمشقية التراثية والمقاهي.',
    answerTr: 'Eski Şam, dünyanın en eski tarihi miraslarına ev sahipliği yapar. Başlıca görülmesi gerekenler: Emevi Camii, Azem Sarayı, Hamidiye Çarşısı, Bab Şarki (Doğu Kapısı), Düz Sokak (Street Called Straight) ve tarihi avlulu konaklarıyla ünlü Kaymeriye Mahallesi\'dir.',
    answerEn: 'Old Damascus hosts some of the world’s most ancient landmarks, including the Great Umayyad Mosque, Azm Palace, Al-Hamidiyah Souq, Bab Sharqi gate, the Street Called Straight, and the atmospheric Al-Qaymariyya neighborhood.',
  },
  {
    id: 'faq-2',
    category: 'food',
    questionAr: 'ما هي أشهر الأكلات والحلويات التقليدية في المطبخ السوري؟',
    questionTr: 'Suriye mutfağının en meşhur geleneksel yemekleri ve tatlıları nelerdir?',
    questionEn: 'What are the most famous traditional dishes and sweets in Syrian cuisine?',
    answerAr: 'يشتهر المطبخ السوري بعراقته وتنوعه؛ من أشهر الأطباق الرئيسية: كباب حلب الكرزي، الكبة الشامية بأنواعها، الشاورما الدمشقية، الفتات، والمسبحة. أما الحلويات فأشهرها: البقلاوة بالفستق الحلبي، المامونية، المعمول، والبوظة الشامية بالفستق (البوظة العربية).',
    answerTr: 'Suriye mutfağı zenginliğiyle dünyaca ünlüdür. Öne çıkan ana lezzetler: Halep vişneli kebabı, Şam içli köftesi (Kibbeh), humus, fette ve falafeldir. Tatlılarda ise fıstıklı Şam baklavası, mamul, mamuniye ve dövme Şam dondurması (Booza) başı çeker.',
    answerEn: 'Syrian gastronomy is world-renowned. Iconic savory dishes include Aleppo cherry kebabs, various kibbeh types, authentic falafel, and hummus. Celebrated sweets include Damascus pistachio baklava, ma\'amoul pastries, and traditional stretchy Arabic Booza ice cream.',
  },
  {
    id: 'faq-3',
    category: 'aleppo',
    questionAr: 'ما هي أهمية قلعة حلب التاريخية وأسواقها القديمة؟',
    questionTr: 'Halep Kalesi ve tarihi çarşılarının dünya tarihindeki önemi nedir?',
    questionEn: 'What is the historical significance of Aleppo Citadel and its ancient souqs?',
    answerAr: 'قلعة حلب هي إحدى أقدم وأضخم القلاع المحصنة في العالم، بنيت على تل استراتيجي وشهدت حضارات الإغريق والرومان والأيوبيين. وتعتبر أسواق حلب القديمة أطول سوق مسقوف في العالم وملتقى قوافل طريق الحرير عبر التاريخ، وهي مسجلة على لائحة التراث العالمي لليونسكو.',
    answerTr: 'Halep Kalesi, dünyanın en eski ve en büyük kalelerinden biridir; devasa hendekleri ve anıtsal giriş köprüsüyle ünlüdür. Halep\'in kapalı çarşıları ise İpek Yolu\'nun en önemli kavşağı ve dünyanın en uzun kapalı çarşısı olarak UNESCO Dünya Mirası listesindedir.',
    answerEn: 'The Citadel of Aleppo is one of the oldest and largest fortifications in the world. Aleppo’s covered souqs historically served as the vibrant heartbeat of the Silk Road and are designated as a UNESCO World Heritage site.',
  },
  {
    id: 'faq-4',
    category: 'unesco',
    questionAr: 'ما هي مواقع التراث العالمي المسجلة لليونسكو في سوريا؟',
    questionTr: 'Suriye\'de UNESCO Dünya Mirası listesinde yer alan yerler hangileridir?',
    questionEn: 'Which UNESCO World Heritage sites are located in Syria?',
    answerAr: 'تضم سوريا 6 مواقع مدرجة رسمياً على لائحة التراث العالمي لليونسكو: دمشق القديمة، حلب القديمة، مدينة تدمر الأثرية، مدينة بصرى الشام ومدرجها الروماني، قلعة الحصن وقلعة صلاح الدين، والقرى الأثرية القديمة (المدن المنسية) في شمال سوريا.',
    answerTr: 'Suriye\'de UNESCO Dünya Mirası Listesi\'nde kayıtlı 6 muazzam alan bulunmaktadır: Eski Şam kenti, Eski Halep kenti, Antik Tedmür (Palmyra), Busra Antik Tiyatrosu, Şövalyeler Kalesi (Krak des Chevaliers) ve Kuzey Suriye Antik Köyleri (Ölü Şehirler).',
    answerEn: 'Syria features 6 UNESCO World Heritage sites: Ancient City of Damascus, Ancient City of Aleppo, Site of Palmyra, Ancient City of Bosra, Crac des Chevaliers and Qal’at Salah El-Din, and the Ancient Villages of Northern Syria (Dead Cities).',
  },
  {
    id: 'faq-5',
    category: 'plan',
    questionAr: 'كيف يساعدني موقع كنوز سوريا (Kenuz Syria) في استكشاف المعالم والمطاعم؟',
    questionTr: 'Kenuz Syria akıllı rehberi gezi planlamasında bana nasıl yardımcı olur?',
    questionEn: 'How does Kenuz Syria help in discovering landmarks and gastronomy?',
    answerAr: 'يوفر موقع كنوز سوريا دليلاً ذكياً تفاعلياً يضم أكثر من ٢٤٠ معلماً سياحياً، مطعماً، وموقعاً أثرياً مع خرائط تفاعلية، معلومات تاريخية موثقة، صور عالية الدقة، وترشيحات للأطباق الشعبية في كل مدينة سورية.',
    answerTr: 'Kenuz Syria, 240\'tan fazla tarihi mekan, müze, kale, restoran ve geleneksel yemeği tek bir akıllı harita üzerinde toplar. Her mekan için yol tarifi, tarihi bilgiler, fotoğraflar ve o şehre özel lezzet önerileri sunar.',
    answerEn: 'Kenuz Syria provides an interactive smart guide featuring over 240 historical landmarks, museums, restaurants, and traditional foods with interactive maps, verified histories, high-res photos, and city-specific travel routes.',
  },
];

const FAQSection: React.FC = () => {
  const { language, dir } = useLanguage();
  const [openId, setOpenId] = useState<string | null>('faq-1');

  const toggle = (id: string) => {
    setOpenId(prev => prev === id ? null : id);
  };

  const getTranslated = (item: FAQItem) => {
    if (language === 'ar') return { q: item.questionAr, a: item.answerAr };
    if (language === 'tr') return { q: item.questionTr, a: item.answerTr };
    return { q: item.questionEn, a: item.answerEn };
  };

  // Generate Google Schema.org FAQPage JSON-LD
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": FAQ_DATA.map(item => {
      const { q, a } = getTranslated(item);
      return {
        "@type": "Question",
        "name": q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": a
        }
      };
    })
  };

  return (
    <section id="faq-section" className={`py-20 relative z-10 ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      
      {/* Inject FAQPage Schema directly for Google Search Rich Results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 rounded-full text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-widest mb-4 shadow-sm">
            <HelpCircle size={14} />
            <span>{language === 'ar' ? 'الأسئلة الشائعة ودليل السفر' : language === 'tr' ? 'Sıkça Sorulan Sorular & Rehber' : 'Frequently Asked Questions'}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-stone-900 dark:text-white tracking-tight mb-4">
            {language === 'ar' ? 'كل ما تود معرفته عن تاريخ وسياحة سوريا' : language === 'tr' ? 'Suriye Gezisi ve Kültürü Hakkında Merak Edilenler' : 'Everything You Need to Know About Syria'}
          </h2>

          <p className="text-stone-500 dark:text-stone-400 text-base max-w-2xl mx-auto leading-relaxed">
            {language === 'ar' ? 'إجابات شاملة وموثقة حول أهم المعالم التاريخية، التراث العالمي، وأشهر المأكولات التراثية في المدن السورية.' :
             language === 'tr' ? 'Şam, Halep, Tedmür ve Suriye mutfağı hakkında en çok aranan soruların detaylı yanıtları.' :
             'Detailed answers to the most common questions regarding Syrian history, UNESCO sites, and traditional culinary heritage.'}
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {FAQ_DATA.map((item, index) => {
            const { q, a } = getTranslated(item);
            const isOpen = openId === item.id;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className={`rounded-3xl border transition-all duration-300 overflow-hidden ${
                  isOpen 
                    ? 'bg-white dark:bg-stone-900 border-emerald-500/40 shadow-xl shadow-emerald-500/5 ring-1 ring-emerald-500/20' 
                    : 'bg-white/80 dark:bg-stone-900/60 border-stone-200/80 dark:border-stone-800 hover:border-emerald-500/30 shadow-sm'
                }`}
              >
                <button
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-6 sm:p-7 flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isOpen 
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30' 
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                    }`}>
                      {item.category === 'damascus' && <MapPin size={18} />}
                      {item.category === 'food' && <Utensils size={18} />}
                      {item.category === 'aleppo' && <ShieldCheck size={18} />}
                      {item.category === 'unesco' && <Sparkles size={18} />}
                      {item.category === 'plan' && <Compass size={18} />}
                    </div>

                    <h3 className={`text-base sm:text-lg font-black tracking-tight leading-snug transition-colors ${
                      isOpen ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-900 dark:text-white'
                    }`}>
                      {q}
                    </h3>
                  </div>

                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600' : 'text-stone-400 bg-stone-100 dark:bg-stone-800'
                  }`}>
                    <ChevronDown size={18} />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-1 border-t border-stone-100 dark:border-stone-800/80 text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                        <p className="font-medium">{a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default FAQSection;

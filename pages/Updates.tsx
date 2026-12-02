import React, { useRef, useState, useMemo, useEffect } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useSpring,
  AnimatePresence,
} from 'framer-motion';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Zap,
  Shield,
  Globe,
  BarChart3,
  MapPin,
  ArrowUpRight,
  Sparkles,
  Compass,
  CheckCircle2,
  ChevronDown,
  Navigation,
  History,
  Camera,
  Send,
  Lightbulb,
  Check,
  ThumbsUp,
  MessageSquare,
  Clock,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../services/firebase';

// ─────────────────────────────────────────────────────────────────────────────
// RELEASES DATA (100% Fully localized per language, clean & authentic)
// ─────────────────────────────────────────────────────────────────────────────
type Category = 'all' | 'features' | 'performance' | 'design' | 'roadmap';

interface Release {
  id: string;
  version: string;
  isLatest?: boolean;
  isUpcoming?: boolean;
  category: 'features' | 'performance' | 'design' | 'roadmap';
  location: { tr: string; ar: string; en: string };
  label: { tr: string; ar: string; en: string };
  date: { tr: string; ar: string; en: string };
  title: { tr: string; ar: string; en: string };
  tagline: { tr: string; ar: string; en: string };
  metrics: {
    label: { tr: string; ar: string; en: string };
    value: string | number;
    suffix?: string;
  }[];
  features: { tr: string[]; ar: string[]; en: string[] };
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
  color: string;
  pingColor: string;
}

const RELEASES: Release[] = [
  {
    id: 'v2-1',
    version: 'v2.1',
    isUpcoming: true,
    category: 'roadmap',
    location: { tr: 'Kilis & Halep Hattı', ar: 'خط كلس وحلب', en: 'Kilis & Aleppo Corridor' },
    label: { tr: 'Geliştiriliyor', ar: 'قيد التطوير', en: 'In Development' },
    date: { tr: 'Çok Yakında', ar: 'قريباً جداً', en: 'Coming Soon' },
    title: {
      tr: 'SmartLens AI: Canlı Kamera ile Mekan Keşfi',
      ar: 'عدسة الذكاء الاصطناعي: استكشاف المعالم عبر الكاميرا',
      en: 'SmartLens AI: Live Landmark Vision Guide',
    },
    tagline: {
      tr: 'Telefon kamerasını tarihi bir mekana tuttuğunuzda yapay zeka mekanı anında tanır, tarihi geçmişini ve önemini anlatır.',
      ar: 'وجّه كاميرا هاتفك نحو أي معلم تاريخي أو أثري، ليتعرف عليه الذكاء الاصطناعي ويسرد لك تاريخه وقصته الحضارية.',
      en: 'Point your phone camera at historical landmarks and let Gemini AI identify and narrate their deep history.',
    },
    metrics: [
      { label: { tr: 'Tanıma Süresi', ar: 'سرعة التحليل', en: 'Recognition' }, value: '< 1.2', suffix: 's' },
      { label: { tr: 'Destek', ar: 'المنصات', en: 'Platform' }, value: 'Android / iOS', suffix: '' },
      { label: { tr: 'Yapay Zeka', ar: 'محرك التحليل', en: 'AI Model' }, value: 'Gemini Vision', suffix: '' },
    ],
    features: {
      tr: [
        'Akıllı telefon kamerasından anlık görüntü yakalama ve görsel eşleştirme',
        'GPS konumuyla yakındaki tarihi merkezleri akıllı önceliklendirme',
        'Düşük ışık koşullarında dahi yüksek doğrulukla çalışan görsel model',
        'Ziyaret ettiğiniz mekanları otomatik dijital seyahat günlüğüne kaydetme',
      ],
      ar: [
        'التقاط فوري وتحليل بصري عبر كاميرا الهاتف المحمول بنقرة واحدة',
        'ربط الموقع الجغرافي GPS لتقديم أدق تخمين للمعالم الأقرب إليك',
        'نموذج ذكاء اصطناعي فائق الحساسية يعمل حتى في ظروف الإضاءة المنخفضة',
        'حفظ آلي للمعالم التي استكشفتها داخل سجل رحلاتك الشخصي',
      ],
      en: [
        'Instant live camera viewfinder with real-time visual neural inference',
        'GPS-assisted geo-fencing prioritizing the closest monuments to your position',
        'Low-light optimized computer vision pipeline powered by Gemini',
        'Automatic heritage passport logbook recording every scanned place',
      ],
    },
    icon: Camera,
    color: '#06b6d4',
    pingColor: 'bg-cyan-400',
  },
  {
    id: 'v2-0',
    version: 'v2.0',
    isLatest: true,
    category: 'features',
    location: { tr: 'Halep & Şam', ar: 'حلب ودمشق', en: 'Aleppo & Damascus' },
    label: { tr: 'Aktif Sürüm', ar: 'الإصدار الحالي', en: 'Active Live' },
    date: { tr: 'Ekim 2026', ar: 'أكتوبر 2026', en: 'October 2026' },
    title: {
      tr: 'Canlı İzleme, Sürüm Merkezi & İstek Kutusu',
      ar: 'المشاهدات المباشرة، سجل التحديثات وصندوق الاقتراحات',
      en: 'Live View Radar, Release Hub & Wishlist',
    },
    tagline: {
      tr: '190+ tarihi mekan için gerçek zamanlı organik ziyaretçi takibi, yeni interaktif /updates sayfası ve spam korumalı topluluk istek sistemi.',
      ar: 'عداد مشاهدات حي لـ 190+ معلم تاريخي، إطلاق صفحة سجل التحديثات الرسمية، ونظام اقتراحات محمي ضد التكرار.',
      en: 'Real-time organic visitor tracking for 190+ heritage landmarks, new interactive /updates hub, and anti-spam community wishlist.',
    },
    metrics: [
      { label: { tr: 'Kayıtlı Mekan', ar: 'معلم متصل', en: 'Live Spots' }, value: 190, suffix: '+' },
      { label: { tr: 'Spam Koruması', ar: 'حماية التكرار', en: 'Anti-Spam' }, value: 60, suffix: 's' },
      { label: { tr: 'Dil Desteği', ar: 'تزامن اللغات', en: 'Languages' }, value: 3, suffix: '' },
    ],
    features: {
      tr: [
        '190+ kültürel nokta için eşzamanlı canlı izlenme sayacı ve dinamik sıralama',
        'Yeni İnteraktif Sürüm & Güncelleme Geçmişi sayfası (/updates)',
        'Spam korumalı ve oylamalı Topluluk İstek & Fikir Kutusu (Firestore)',
        'Mobil SmartLens kamera ön hazırlığı ve akıcı sayfa animasyonları',
      ],
      ar: [
        'عداد حي فوري لأكثر من 190 معلماً تاريخياً مع ترتيب المعالم الأكثر شعبية',
        'إطلاق صفحة سجل التحديثات ومسار التطوير التفاعلية (/updates)',
        'صندوق اقتراحات المجتمع مع نظام تصويت وحماية ذكية ضد التكرار',
        'تحسينات كاميرا SmartLens للجوال وانتقالات حركية فائقة السلاسة',
      ],
      en: [
        'Instant live visitor counter across 190+ heritage landmarks with popularity ranking',
        'Official interactive release notes and development roadmap page (/updates)',
        'Community wishlist with upvote system and 60-second anti-spam protection',
        'SmartLens mobile camera foundation and smooth Framer Motion transitions',
      ],
    },
    icon: BarChart3,
    color: '#10b981',
    pingColor: 'bg-emerald-400',
  },
  {
    id: 'v1-9',
    version: 'v1.9',
    category: 'performance',
    location: { tr: 'Şam', ar: 'دمشق', en: 'Damascus' },
    label: { tr: 'Performans', ar: 'أداء فائق', en: 'Performance' },
    date: { tr: 'Ekim 2026', ar: 'أكتوبر 2026', en: 'October 2026' },
    title: {
      tr: 'Google Zengin Kartlar & Sıfır CLS',
      ar: 'بطاقات Google الذكية وسرعة الاستجابة',
      en: 'Google Rich Cards & Zero-CLS Engine',
    },
    tagline: {
      tr: 'Schema.org yapılandırılmış veri katmanı ve sayfa açılışlarında sıfır kayma sağlayan optimize mimari.',
      ar: 'دمج هيكلية Schema.org بالكامل والقضاء النهائي على اهتزازات تحميل العناصر على الشاشات.',
      en: 'Complete Schema.org structured data framework and layout-shift-free rendering pipeline.',
    },
    metrics: [
      { label: { tr: 'Görsel Kayma', ar: 'استقرار العرض', en: 'Layout Shift' }, value: '0.00' },
      { label: { tr: 'Google Puanı', ar: 'مؤشر جوجل', en: 'SEO Index' }, value: '100', suffix: '/100' },
      { label: { tr: 'Açılış Hızı', ar: 'سرعة الظهور', en: 'FCP Speed' }, value: '0.7s' },
    ],
    features: {
      tr: [
        'Google arama motoru için tam entegre Schema.org Rich Result kartları',
        'Mobil ve masaüstünde Cumulative Layout Shift (CLS) = 0 garantisi',
        'AI arama robotları için optimize edilmiş katalog manifestosu',
        'Gelişmiş önbellekleme ve anlık görsel optimizasyonu',
      ],
      ar: [
        'بطاقات بحث Google الذكية المعتمدة على بيانات Schema.org',
        'انعدام كامل لأي اهتزاز أثناء فتح وتصفح الصفحات (CLS = 0)',
        'دليل ذكي لتمكين وكلاء الذكاء الاصطناعي من استكشاف المنصة',
        'تسريع فائق لتحميل الصور والخرائط عبر تقنيات التخزين المؤقت',
      ],
      en: [
        'Full Google Schema.org structured cards for rich discovery',
        'Zero Cumulative Layout Shift guarantee across mobile & desktop',
        'AI agent catalog manifest deployed for crawler agents',
        'Instant sub-second FCP with smart asset prefetching',
      ],
    },
    icon: Zap,
    color: '#f59e0b',
    pingColor: 'bg-amber-400',
  },
  {
    id: 'v1-8',
    version: 'v1.8',
    category: 'features',
    location: { tr: 'Hama & Humus', ar: 'حماة وحمص', en: 'Hama & Homs' },
    label: { tr: 'Gastronomi', ar: 'المطبخ التراثي', en: 'Gastronomy' },
    date: { tr: 'Eylül 2026', ar: 'سبتمبر 2026', en: 'September 2026' },
    title: {
      tr: 'Suriye Lezzet Mirası & 247 Sayfalık Dizin',
      ar: 'أطلس المطبخ السوري وخريطة الـ 247 صفحة',
      en: 'Syrian Culinary Heritage & 247-URL Sitemap',
    },
    tagline: {
      tr: 'Halep ve Şam mutfağının 50 özgün tarihi tarifi ve küresel indeksleme için tam teşekküllü site haritası.',
      ar: 'موسوعة 50 طبقاً تراثياً عريقاً من حلب ودمشق مع خريطة أرشفة دائمة تحوي 247 صفحة لمحركات البحث.',
      en: 'Encyclopedia of 50 ancient Syrian recipes alongside a comprehensive 247-page multi-language sitemap.',
    },
    metrics: [
      { label: { tr: 'Geleneksel Lezzet', ar: 'طبق موثق', en: 'Recipes' }, value: 50, suffix: '' },
      { label: { tr: 'İndekslenen Sayfa', ar: 'صفحة مفهرسة', en: 'Sitemap Pages' }, value: 247, suffix: '' },
      { label: { tr: 'Çok Dilli Ağ', ar: 'لغات الأرشفة', en: 'Hreflang' }, value: 3, suffix: ' Dil' },
    ],
    features: {
      tr: [
        '50 özgün Suriye lezzetinin tarihsel kökeni, şehir bağları ve tarifleri',
        'Otomatik çalışan 247 sayfalık çok dilli sitemap.xml oluşturucu',
        'Arama motorları için çok dilli hreflang etiket ağı',
        'Şehirlere göre filtrelenebilir geleneksel yemek kataloğu',
      ],
      ar: [
        'توثيق أصول 50 طبقاً شامياً وحلبياً عريقاً مع ارتباطها التاريخي بالمدن',
        'إنشاء آلي لخريطة موقع sitemap.xml تحوي 247 صفحة دائمة',
        'شبكة وسوم hreflang لضمان استهداف جغرافي دقيق باللغات الثلاث',
        'واجهة لتصفح الأطباق الشعبية حسب المحافظة والمكونات',
      ],
      en: [
        'Historical roots & recipes for 50 traditional Syrian culinary treasures',
        'Automated 247-URL sitemap generator with multi-language indexing',
        'Cross-language hreflang SEO architecture for global discovery',
        'Interactive filtering by governorate and traditional ingredients',
      ],
    },
    icon: Globe,
    color: '#8b5cf6',
    pingColor: 'bg-violet-400',
  },
  {
    id: 'v1-7',
    version: 'v1.7',
    category: 'design',
    location: { tr: 'Tedmür', ar: 'تدمر', en: 'Palmyra' },
    label: { tr: 'Tasarım', ar: 'تصميم الواجهة', en: 'Design' },
    date: { tr: 'Ağustos 2026', ar: 'أغسطس 2026', en: 'August 2026' },
    title: {
      tr: 'Yüzen Cam Menü & Resmi Telif Hakkı',
      ar: 'الشريط الزجاجي العائم والملكية الرسمية',
      en: 'Floating Glass Bar & Copyright',
    },
    tagline: {
      tr: 'Mobil cihazlar için modern yarı saydam cam alt menü ve projenin Ahmet Seyceri adına resmi tescili.',
      ar: 'شريط تنقل زجاجي عائم للهواتف مع توثيق الملكية الفكرية الرسمية باسم أحمد سيجري.',
      en: 'Floating glassmorphic bottom navigation for mobile paired with official copyright registration by Ahmet Seyceri.',
    },
    metrics: [
      { label: { tr: 'Cam Efekti', ar: 'تأثير الزجاج', en: 'Glass Blur' }, value: 24, suffix: 'px' },
      { label: { tr: 'Telif Koruması', ar: 'الملكية الفكرية', en: 'Legal Rights' }, value: 100, suffix: '%' },
      { label: { tr: 'Mobil Uyum', ar: 'توافق الشاشات', en: 'Mobile Ready' }, value: 100, suffix: '%' },
    ],
    features: {
      tr: [
        'Akıllı telefonlarda başparmak erişimine uygun yüzen cam menü',
        'Ahmet Seyceri adına açık kaynaklı lisans ve telif koruması',
        'Framer Motion ile akıcı ve doğal sayfa geçişleri',
        'Android Capacitor yerel mobil optimizasyonu',
      ],
      ar: [
        'شريط تنقل سفلي زجاجي عائم يمنح تجربة تصفح مريحة للإبهام',
        'توثيق حقوق الملكية الفكرية والتطوير باسم أحمد سيجري',
        'انتقالات حركية سلسة وطبيعية بين الصفحات',
        'تكامل كامل مع حزمة Android Capacitor للتطبيقات المحمولة',
      ],
      en: [
        'Ergonomic thumb-friendly floating glass navigation bar for mobile',
        'Official intellectual property and copyright registration by Ahmet Seyceri',
        'Silky smooth gesture transitions powered by Framer Motion',
        'Capacitor native integration for Android edge-to-edge view',
      ],
    },
    icon: Shield,
    color: '#0284c7',
    pingColor: 'bg-sky-400',
  },
  {
    id: 'v1-0',
    version: 'v1.0',
    category: 'features',
    location: { tr: '14 Suriye Vilayeti', ar: '14 محافظة سورية', en: '14 Syrian Governorates' },
    label: { tr: 'İlk Sürüm', ar: 'الانطلاقة الأولى', en: 'Genesis' },
    date: { tr: 'Haziran 2026', ar: 'يونيو 2026', en: 'June 2026' },
    title: {
      tr: '14 Vilayet, Zaman Tüneli & Gemini AI',
      ar: '14 محافظة، آلة الزمن ومرشد الذكاء الاصطناعي',
      en: '14 Governorates, Time Machine & Gemini AI',
    },
    tagline: {
      tr: '140+ GPS haritalı tarihi mekan, 6 tarihi çağı kapsayan Zaman Tüneli ve yapay zeka rehberi.',
      ar: '140 موقعاً بنظام GPS عبر 14 محافظة، آلة زمن عبر 6 عصور، ومرشد سياحي ذكي.',
      en: 'Syria\'s most comprehensive cultural dataset spanning 14 governorates, 140+ GPS sites, 6 historical eras, and AI guide.',
    },
    metrics: [
      { label: { tr: 'Tarihi Merkez', ar: 'معلم تاريخي', en: 'Landmarks' }, value: 140, suffix: '+' },
      { label: { tr: 'Tarih Çağı', ar: 'عصور تاريخية', en: 'Historical Eras' }, value: 6, suffix: '' },
      { label: { tr: 'Vilayet', ar: 'محافظة', en: 'Governorates' }, value: 14, suffix: '/14' },
    ],
    features: {
      tr: [
        '14 vilayette 140+ antik kent, kale, cami ve müzenin GPS koordinatları',
        'Taş Devri\'nden Osmanlı\'ya 6 tarihi dönemi canlandıran interaktif Zaman Tüneli',
        'Google Gemini tabanlı akıllı seyahat rehberi',
        'Arapça, Türkçe ve İngilizce tam dil ve sağdan sola (RTL) tasarım',
      ],
      ar: [
        'إحداثيات GPS دقيقة لأكثر من 140 قلعة، متحف، وموقعاً تاريخياً عبر 14 محافظة',
        'آلة زمن تفاعلية تنقل الزائر عبر 6 عصور تاريخية من فجر التاريخ حتى اليوم',
        'مرشد سياحي ذكي مدعوم بنموذج Google Gemini للتخطيط والإجابة',
        'بنية ثلاثية اللغات بالكامل مع دعم مطلق لمحاذاة اليمين إلى اليسار',
      ],
      en: [
        'High-precision GPS coordinates for 140+ citadels, museums & holy sites',
        'Interactive Time Machine traversing 6 eras from prehistory to modern times',
        'Gemini-powered AI personal travel planner and Syrian heritage guide',
        'Complete AR/TR/EN architecture with pixel-perfect native RTL layout',
      ],
    },
    icon: MapPin,
    color: '#e11d48',
    pingColor: 'bg-rose-400',
  },
];

// Geleneksel Şam yıldızı motifi
const SyrianDiamondStar: React.FC<{
  className?: string;
  size?: number;
  glow?: boolean;
}> = ({ className = '', size = 24, glow = true }) => (
  <motion.div
    whileHover={{ scale: 1.15, rotate: 90 }}
    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    className={`relative inline-flex items-center justify-center cursor-pointer ${className}`}
  >
    {glow && (
      <motion.div
        animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full blur-sm bg-amber-400"
        style={{ width: size, height: size }}
      />
    )}
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="relative z-10"
    >
      <path d="M12 0C12 11.0457 22.9543 12 24 12C12.9543 12 12 12.9543 12 24C12 12.9543 1.04569 12 0 12C1.04569 12 12 11.0457 12 0Z" />
    </svg>
  </motion.div>
);

// Zaman çizelgesi üzerindeki radar noktası
interface RadarPointProps {
  color: string;
  pingColor: string;
  isLatest?: boolean;
  isUpcoming?: boolean;
  version: string;
  index: number;
}

const RadarPoint: React.FC<RadarPointProps> = ({
  color,
  pingColor,
  isLatest,
  isUpcoming,
  version,
}) => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className="relative flex flex-col items-center group cursor-pointer"
    >
      <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
        {(isLatest || isUpcoming) && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-40 animate-ping ${pingColor}`}
            style={{ animationDuration: isUpcoming ? '2.4s' : '3s' }}
          />
        )}
        <motion.div
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.92 }}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 flex items-center justify-center shadow-md glass dark:glass-dark transition-colors"
          style={{ borderColor: color }}
        >
          <motion.div
            animate={isLatest || isUpcoming ? { scale: [1, 1.35, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-3.5 h-3.5 rounded-full"
            style={{ backgroundColor: color }}
          />
        </motion.div>
      </div>

      <motion.span
        whileHover={{ scale: 1.08 }}
        className="mt-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border glass dark:glass-dark transition-shadow"
        style={{ color }}
      >
        {version}
      </motion.span>
    </motion.div>
  );
};

interface WaypointCardProps {
  release: Release;
  index: number;
  lang: 'tr' | 'ar' | 'en';
  isRtl: boolean;
}

// Sürüm detay kartı - akordeon yapısı ve geçiş animasyonları
const WaypointCard: React.FC<WaypointCardProps> = ({ release, index, lang, isRtl }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.15 });

  // En son veya gelecek sürüm varsayılan olarak açık gelsin
  const [expanded, setExpanded] = useState(release.isLatest || release.isUpcoming);
  const Icon = release.icon;

  return (
    <motion.div
      layout
      ref={cardRef}
      initial={{ opacity: 0, y: 35, scale: 0.98 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4, transition: { duration: 0.25 } }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full"
    >
      <div
        className="relative overflow-hidden rounded-[2.5rem] border glass dark:glass-dark transition-all duration-300 hover:shadow-2xl"
        style={{
          borderColor: inView ? `${release.color}35` : 'rgba(255,255,255,0.08)',
        }}
      >
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-0 left-0 right-0 h-1"
          style={{
            background: `linear-gradient(90deg, transparent, ${release.color}, transparent)`,
          }}
        />

        <div className="p-6 sm:p-9 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-5 border-b border-stone-200/50 dark:border-stone-800/50">
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                transition={{ duration: 0.35 }}
                className="w-12 h-12 rounded-2xl flex items-center justify-center border shadow-sm cursor-pointer"
                style={{
                  backgroundColor: `${release.color}15`,
                  borderColor: `${release.color}30`,
                }}
              >
                <Icon size={22} style={{ color: release.color }} />
              </motion.div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-black font-mono text-stone-900 dark:text-white">
                    {release.version}
                  </span>
                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    className="text-xs font-bold px-3 py-0.5 rounded-full border shadow-sm"
                    style={{
                      backgroundColor: `${release.color}15`,
                      color: release.color,
                      borderColor: `${release.color}30`,
                    }}
                  >
                    {release.label[lang]}
                  </motion.span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-stone-400 dark:text-stone-500 font-medium mt-0.5">
                  <Navigation size={12} className="text-orange-500" />
                  <span>{release.location[lang]}</span>
                  <span>•</span>
                  <span>{release.date[lang]}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {release.metrics.map((m, mi) => (
                <motion.div
                  key={mi}
                  whileHover={{ scale: 1.08, y: -2 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                  className="px-3 py-1.5 rounded-xl border glass dark:glass-dark text-center min-w-[70px] cursor-default"
                  style={{ borderColor: `${release.color}20` }}
                >
                  <div
                    className="text-sm font-black font-mono leading-none"
                    style={{ color: release.color }}
                  >
                    {m.value}
                    {m.suffix}
                  </div>
                  <div className="text-[10px] text-stone-400 dark:text-stone-500 font-medium mt-0.5">
                    {m.label[lang]}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white tracking-tight leading-snug mb-3">
            {release.title[lang]}
          </h2>

          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed font-medium mb-4">
            {release.tagline[lang]}
          </p>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className="overflow-hidden mt-4"
              >
                <div className="pt-2 pb-2 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {release.features[lang].map((feature, fi) => (
                    <motion.div
                      key={fi}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: fi * 0.04 }}
                      whileHover={{ x: isRtl ? -4 : 4, transition: { duration: 0.15 } }}
                      className="flex items-start gap-2.5 p-3 rounded-2xl border glass dark:glass-dark"
                    >
                      <CheckCircle2
                        size={16}
                        className="flex-shrink-0 mt-0.5"
                        style={{ color: release.color }}
                      />
                      <span className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-200 leading-relaxed">
                        {feature}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between pt-4 mt-3 border-t border-stone-200/40 dark:border-stone-800/40">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setExpanded(!expanded)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors"
            >
              <span>
                {expanded
                  ? lang === 'ar'
                    ? 'إخفاء التفاصيل'
                    : lang === 'tr'
                      ? 'Detayları Gizle'
                      : 'Hide Details'
                  : lang === 'ar'
                    ? 'عرض تفاصيل التحديث'
                    : lang === 'tr'
                      ? 'Detayları Gör'
                      : 'View Details'}
              </span>
              <motion.div
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.25 }}
              >
                <ChevronDown size={15} />
              </motion.div>
            </motion.button>

            <span className="text-xs font-medium text-stone-400 dark:text-stone-500">
              {release.date[lang]}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Topluluk istek ve öneri formu
interface UserRequestItem {
  id: string;
  title: string;
  votes: number;
  status: 'review' | 'planned' | 'new';
  date: string;
}

const SPAM_COOLDOWN_SECONDS = 60;

const FeatureRequestsSection: React.FC<{ lang: 'tr' | 'ar' | 'en' }> = ({ lang }) => {
  const [suggestion, setSuggestion] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [spamError, setSpamError] = useState<string | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [requests, setRequests] = useState<UserRequestItem[]>([]);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [fetching, setFetching] = useState(true);

  // Check cooldown on mount and set countdown interval
  useEffect(() => {
    const checkCooldown = () => {
      const lastTimeStr = localStorage.getItem('kenuz_last_request_time');
      if (lastTimeStr) {
        const lastTime = parseInt(lastTimeStr, 10);
        const elapsedSec = Math.floor((Date.now() - lastTime) / 1000);
        if (elapsedSec < SPAM_COOLDOWN_SECONDS) {
          setCooldownRemaining(SPAM_COOLDOWN_SECONDS - elapsedSec);
        } else {
          setCooldownRemaining(0);
        }
      }
    };

    checkCooldown();
    const timer = setInterval(checkCooldown, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load ONLY real requests from Firebase Firestore
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const q = query(collection(db, 'site_requests'), orderBy('createdAt', 'desc'), limit(20));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const loaded: UserRequestItem[] = [];
          snapshot.forEach(doc => {
            const data = doc.data();
            loaded.push({
              id: doc.id,
              title: data.title || '',
              votes: data.votes || 1,
              status: data.status || 'new',
              date: data.dateString || '',
            });
          });
          setRequests(loaded);
        } else {
          setRequests([]);
        }
      } catch (err) {
        console.log('Firebase requests fetch note:', err);
      } finally {
        setFetching(false);
      }
    };
    fetchRequests();
  }, []);

  const quickIdeas = {
    tr: ['3D Sanal Tur', 'Sesli Anlatım', 'Çevrimdışı Mod', 'Yöresel Hanlar'],
    ar: ['جولة افتراضية 3D', 'مرشد صوتي', 'وضع بدون إنترنت', 'الخانات التراثية'],
    en: ['3D Virtual Tour', 'Audio Guide', 'Offline Mode', 'Historic Khans'],
  }[lang];

  const handleVote = (id: string) => {
    if (votedIds.includes(id)) return;
    setVotedIds(prev => [...prev, id]);
    setRequests(prev =>
      prev.map(r => (r.id === id ? { ...r, votes: r.votes + 1 } : r))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSpamError(null);

    const trimmed = suggestion.trim();

    // 1. Minimum Length Validation
    if (trimmed.length < 4) {
      const err =
        lang === 'ar'
          ? 'يرجى كتابة طلب واضح مكون من 4 أحرف على الأقل.'
          : lang === 'tr'
            ? 'Lütfen en az 4 karakterden oluşan geçerli bir istek yazın.'
            : 'Please enter a valid request with at least 4 characters.';
      setSpamError(err);
      return;
    }

    // 2. Cooldown Timer Check (Anti-Spam)
    const lastTimeStr = localStorage.getItem('kenuz_last_request_time');
    if (lastTimeStr) {
      const lastTime = parseInt(lastTimeStr, 10);
      const elapsedSec = Math.floor((Date.now() - lastTime) / 1000);
      if (elapsedSec < SPAM_COOLDOWN_SECONDS) {
        const remaining = SPAM_COOLDOWN_SECONDS - elapsedSec;
        setCooldownRemaining(remaining);
        const err =
          lang === 'ar'
            ? `يرجى الانتظار ${remaining} ثانية قبل إرسال طلب جديد (حماية من التكرار).`
            : lang === 'tr'
              ? `Spam koruması: Yeni bir istek eklemeden önce lütfen ${remaining} saniye bekleyin.`
              : `Anti-spam: Please wait ${remaining}s before submitting another request.`;
        setSpamError(err);
        return;
      }
    }

    // 3. Duplicate Request Check
    const isDuplicate = requests.some(
      r => r.title.toLowerCase().trim() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      const err =
        lang === 'ar'
          ? 'هذا الطلب موجود بالفعل في القائمة أدناه! يمكنك التصويت له عبر زر الإعجاب.'
          : lang === 'tr'
            ? 'Bu istek zaten listede mevcut! Beğeni butonuna basarak oy verebilirsiniz.'
            : 'This request is already on the list! You can upvote it below.';
      setSpamError(err);
      return;
    }

    setLoading(true);

    const now = new Date();
    const dateStr = `${now.getDate()} ${lang === 'ar' ? 'أكتوبر' : lang === 'tr' ? 'Eki' : 'Oct'
      } 2026`;

    const newItem: UserRequestItem = {
      id: `local-${Date.now()}`,
      title: trimmed,
      votes: 1,
      status: 'new',
      date: dateStr,
    };

    // Save cooldown in localStorage
    localStorage.setItem('kenuz_last_request_time', Date.now().toString());
    setCooldownRemaining(SPAM_COOLDOWN_SECONDS);

    // Add to list and clear input
    setRequests(prev => [newItem, ...prev]);
    setSubmitted(true);
    setSuggestion('');

    try {
      await addDoc(collection(db, 'site_requests'), {
        title: trimmed,
        votes: 1,
        status: 'new',
        dateString: dateStr,
        createdAt: now.toISOString(),
      });
    } catch (err) {
      console.warn('Firebase save note:', err);
    } finally {
      setLoading(false);
      setTimeout(() => setSubmitted(false), 4000);
    }
  };

  const statusLabel = {
    planned: { tr: 'Planlandı', ar: 'مخطط له', en: 'Planned' },
    review: { tr: 'İnceleniyor', ar: 'قيد المراجعة', en: 'Reviewing' },
    new: { tr: 'Yeni İstek', ar: 'طلب جديد', en: 'New' },
  };

  return (
    <div className="space-y-6">
      {/* ── 1. KUTU: İSTEK VE FİKİR GÖNDERME KUTUSU ── */}
      <div className="relative overflow-hidden rounded-[2.5rem] border glass dark:glass-dark p-8 sm:p-10 shadow-xl">
        <div className="relative z-10 max-w-xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 mb-4">
            <Lightbulb size={20} />
            <span className="text-xs font-bold uppercase tracking-wider">
              {lang === 'ar' ? 'اقتراح ميزة جديدة' : lang === 'tr' ? 'Yeni Fikir & İstek Gönder' : 'Feature Request'}
            </span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white tracking-tight mb-2">
            {lang === 'ar'
              ? 'ماذا تود أن ترى في التحديث القادم؟'
              : lang === 'tr'
                ? 'Gelecek Güncellemede Ne Görmek İstersiniz?'
                : 'What Would You Like to See Next?'}
          </h3>

          <p className="text-stone-500 dark:text-stone-400 text-sm mb-6">
            {lang === 'ar'
              ? 'اكتب طلبك أو فكرتك وسوف تظهر مباشرة في قائمة طلبات المجتمع بالأسفل!'
              : lang === 'tr'
                ? 'Aklınızdaki fikri yazın; isteğiniz doğrudan alttaki Topluluk İstekleri kutusuna eklensin.'
                : 'Submit your idea and it will appear directly in the wishlist below!'}
          </p>

          {/* Quick Idea Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {quickIdeas.map((idea, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setSuggestion(idea);
                  setSpamError(null);
                }}
                className="text-xs px-3 py-1 rounded-full border glass dark:glass-dark hover:border-amber-500/40 text-stone-600 dark:text-stone-300 transition-all active:scale-95"
              >
                + {idea}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={suggestion}
              onChange={e => {
                setSuggestion(e.target.value);
                if (spamError) setSpamError(null);
              }}
              placeholder={
                lang === 'ar'
                  ? 'اكتب اقتراحك هنا...'
                  : lang === 'tr'
                    ? 'Fikrinizi veya isteğinizi buraya yazın...'
                    : 'Write your request here...'
              }
              className="flex-1 px-4 py-3.5 rounded-2xl border border-stone-200 dark:border-stone-700 bg-white/80 dark:bg-stone-900/80 text-stone-900 dark:text-white placeholder:text-stone-400 outline-none focus:ring-2 focus:ring-amber-500 font-medium text-sm"
            />
            <button
              type="submit"
              disabled={submitted || loading || cooldownRemaining > 0 || !suggestion.trim()}
              className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
            >
              {submitted ? (
                <>
                  <Check size={16} />
                  <span>{lang === 'ar' ? 'أُضيف للقائمة!' : lang === 'tr' ? 'Listeye Eklendi!' : 'Added!'}</span>
                </>
              ) : cooldownRemaining > 0 ? (
                <>
                  <Clock size={16} className="animate-spin" />
                  <span>{cooldownRemaining}s</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>{lang === 'ar' ? 'إرسال' : lang === 'tr' ? 'İsteği Ekle' : 'Send'}</span>
                </>
              )}
            </button>
          </form>

          {/* Anti-Spam Error Message */}
          {spamError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-xs font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded-xl text-center"
            >
              {spamError}
            </motion.div>
          )}
        </div>
      </div>

      {/* ── 2. KUTU: İSTENENLER / TOPLULUK TALEPLERİ KUTUSU ── */}
      <div className="relative overflow-hidden rounded-[2.5rem] border glass dark:glass-dark p-6 sm:p-9 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-stone-200/50 dark:border-stone-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <MessageSquare size={18} />
            </div>
            <div>
              <h4 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                {lang === 'ar'
                  ? 'طلبات واقتراحات المجتمع'
                  : lang === 'tr'
                    ? 'Topluluk İstekleri & Beklenenler'
                    : 'Community Wishlist & Requests'}
              </h4>
              <p className="text-xs text-stone-400 dark:text-stone-500">
                {lang === 'ar'
                  ? 'قائمة بالأفكار التي طلبها الزوار والتي نعمل على إضافتها'
                  : lang === 'tr'
                    ? 'Ziyaretçilerden gelen ve değerlendirmeye alınan tüm istekler'
                    : 'Features requested by visitors currently under review'}
              </p>
            </div>
          </div>

          <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
            {requests.length}{' '}
            {lang === 'ar' ? 'طلب مسجل' : lang === 'tr' ? 'İstek Listede' : 'Requests'}
          </div>
        </div>

        {/* Wishlist Items List */}
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="py-10 text-center text-stone-400 dark:text-stone-500 border border-dashed border-stone-200 dark:border-stone-800 rounded-2xl">
              <MessageSquare size={28} className="mx-auto mb-2 opacity-40 text-emerald-500" />
              <p className="text-sm font-medium">
                {lang === 'ar'
                  ? 'لم تتم إضافة أي طلبات بعد. كن أول من يضيف طلباً من النموذج أعلاه!'
                  : lang === 'tr'
                    ? 'Henüz bir istek bulunmuyor. İlk isteği yukarıdaki formdan siz ekleyin!'
                    : 'No requests submitted yet. Be the first to add one from the form above!'}
              </p>
            </div>
          ) : (
            requests.map(item => {
              const hasVoted = votedIds.includes(item.id);
              const statusBg =
                item.status === 'planned'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : item.status === 'review'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                    : 'bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30';

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl border glass dark:glass-dark hover:border-stone-300 dark:hover:border-stone-700 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${statusBg}`}
                      >
                        {statusLabel[item.status][lang]}
                      </span>
                      <span className="text-[11px] text-stone-400 font-mono">
                        {item.date}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-stone-800 dark:text-stone-200">
                      {item.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleVote(item.id)}
                    disabled={hasVoted}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all active:scale-95 ${hasVoted
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                        : 'glass dark:glass-dark hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300'
                      }`}
                    title={lang === 'ar' ? 'أوافق على هذا الاقتراح' : lang === 'tr' ? 'Ben de istiyorum' : 'Upvote'}
                  >
                    <ThumbsUp size={13} className={hasVoted ? 'fill-white' : ''} />
                    <span>{item.votes}</span>
                    <span className="text-[10px] font-normal opacity-75">
                      {lang === 'ar' ? 'صوت' : lang === 'tr' ? 'Oy' : 'Votes'}
                    </span>
                  </button>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// Ana güncellemeler sayfası
const Updates: React.FC = () => {
  const { language, dir } = useLanguage();
  const lang = language as 'tr' | 'ar' | 'en';
  const isRtl = dir === 'rtl';

  const [activeCategory, setActiveCategory] = useState<Category>('all');

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const pathHeight = useSpring(useTransform(scrollYProgress, [0, 1], ['0%', '100%']), {
    stiffness: 140,
    damping: 24,
  });

  const filteredReleases = useMemo(() => {
    if (activeCategory === 'all') return RELEASES;
    return RELEASES.filter(r => r.category === activeCategory);
  }, [activeCategory]);

  const categories = [
    { id: 'all', label: { tr: 'Tümü', ar: 'الكل', en: 'All' }, count: RELEASES.length },
    { id: 'roadmap', label: { tr: 'Çok Yakında', ar: 'قريباً', en: 'Roadmap' }, count: 1 },
    { id: 'features', label: { tr: 'Özellikler', ar: 'الميزات', en: 'Features' }, count: 3 },
    { id: 'performance', label: { tr: 'Performans', ar: 'الأداء', en: 'Performance' }, count: 1 },
    { id: 'design', label: { tr: 'Tasarım', ar: 'التصميم', en: 'Design' }, count: 1 },
  ];

  const ui = {
    tr: {
      badge: 'SÜRÜM VE GELİŞTİRME NOTLARI',
      titleP1: 'Kenuz Syria',
      titleP2: 'Güncelleme Geçmişi',
      desc: 'Her sürüm, Suriye\'nin köklü mirasını modern web ve yapay zeka teknolojisiyle dünyaya açan bir adımdır.',
      activeRadar: 'CANLI YAYIN',
      totalUpdates: `${RELEASES.length} Sürüm`,
      exploreBtn: 'Mekanları Keşfet',
      homeBtn: 'Ana Sayfa',
    },
    ar: {
      badge: 'ملاحظات الإصدار والتطوير',
      titleP1: 'كنوز سوريا',
      titleP2: 'سجل التحديثات',
      desc: 'كل إصدار هو خطوة تجمع إرث سوريا الحضاري العريق بأحدث تقنيات الويب والذكاء الاصطناعي.',
      activeRadar: 'البث الحي',
      totalUpdates: `${RELEASES.length} إصدارات`,
      exploreBtn: 'استكشف المعالم',
      homeBtn: 'الرئيسية',
    },
    en: {
      badge: 'RELEASE & CHANGELOG NOTES',
      titleP1: 'Kenuz Syria',
      titleP2: 'Changelog',
      desc: 'Every version brings Syria’s heritage to the world through cutting-edge web & AI experiences.',
      activeRadar: 'LIVE STATUS',
      totalUpdates: `${RELEASES.length} Releases`,
      exploreBtn: 'Explore Landmarks',
      homeBtn: 'Home',
    },
  }[lang];

  return (
    <>
      <Helmet>
        <title>{ui.titleP1} - {ui.titleP2} | Kenuz Syria</title>
        <meta name="description" content={ui.desc} />
      </Helmet>

      <div
        ref={containerRef}
        dir={dir}
        className="relative min-h-screen bg-stone-100 dark:bg-gradient-to-br dark:from-[#120d0a] dark:via-[#09120e] dark:to-[#050b10] text-stone-900 dark:text-white transition-colors duration-300 font-['Cairo',sans-serif] overflow-hidden"
      >
        {/* Soft Ambient Orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] opacity-60" />
          <div className="absolute top-1/3 -left-40 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[160px] opacity-50" />
        </div>

        {/* Floating Stars */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <motion.div
            animate={{ y: [0, -15, 0], rotate: [0, 90, 180, 270, 360] }}
            transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
            className="absolute top-36 right-[12%] text-amber-500/20 hidden md:block"
          >
            <SyrianDiamondStar size={32} />
          </motion.div>
          <motion.div
            animate={{ y: [0, 15, 0], rotate: [360, 270, 180, 90, 0] }}
            transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
            className="absolute top-1/2 left-[8%] text-emerald-500/20 hidden md:block"
          >
            <SyrianDiamondStar size={40} />
          </motion.div>
        </div>

        {/* Clean Hero */}
        <section className="relative z-10 pt-28 pb-8 md:pt-36 md:pb-12 px-6 text-center max-w-4xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border glass dark:glass-dark mb-6 shadow-sm"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {ui.badge}
            </span>
            <span className="text-stone-300 dark:text-stone-700">•</span>
            <span className="text-xs font-mono font-medium text-stone-500 dark:text-stone-400">
              {ui.totalUpdates}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-black text-stone-900 dark:text-white tracking-tight leading-tight mb-5"
          >
            {ui.titleP1}{' '}
            <span className="text-gradient-emerald">
              {ui.titleP2}
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-base sm:text-xl text-stone-600 dark:text-stone-300 max-w-2xl mx-auto leading-relaxed mb-8 font-medium"
          >
            {ui.desc}
          </motion.p>

          {/* Category Filter Pills (100% in chosen language) */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map(cat => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id as Category)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${active
                      ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-900 shadow-md'
                      : 'border glass dark:glass-dark text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                >
                  <span>{cat.label[lang]}</span>
                  <span
                    className={`ms-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${active
                        ? 'bg-stone-700 dark:bg-stone-200 text-white dark:text-stone-900'
                        : 'bg-stone-200 dark:bg-stone-800 text-stone-500'
                      }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── TIMELINE ── */}
        <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="relative">
            {/* Guide line */}
            <div
              className={`hidden md:block absolute top-8 bottom-8 w-0.5 ${isRtl ? 'right-[3.5rem]' : 'left-[3.5rem]'
                } bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden`}
            >
              <motion.div
                style={{ height: pathHeight }}
                className="w-full bg-gradient-to-b from-cyan-400 via-emerald-400 via-amber-400 to-rose-500"
              />
            </div>

            {/* Releases List */}
            <motion.div layout className="space-y-8 sm:space-y-12">
              <AnimatePresence mode="popLayout">
                {filteredReleases.map((release, index) => (
                  <div
                    key={release.id}
                    className="relative flex flex-col md:flex-row items-start gap-4 sm:gap-8"
                  >
                    {/* Node */}
                    <div
                      className={`flex-shrink-0 z-20 ${isRtl ? 'md:order-1' : 'md:order-1'
                        } flex justify-center md:justify-start w-full md:w-auto`}
                    >
                      <RadarPoint
                        color={release.color}
                        pingColor={release.pingColor}
                        isLatest={release.isLatest}
                        isUpcoming={release.isUpcoming}
                        version={release.version}
                        index={index}
                      />
                    </div>

                    {/* Card */}
                    <div className="flex-1 w-full md:order-2">
                      <WaypointCard
                        release={release}
                        index={index}
                        lang={lang}
                        isRtl={isRtl}
                      />
                    </div>
                  </div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* ── 1. İSTEK KUTUSU + 2. İSTENENLER (WISHLIST) KUTUSU ── */}
        <section className="relative z-10 max-w-4xl mx-auto px-6 pb-20">
          <FeatureRequestsSection lang={lang} />
        </section>

        {/* ── FOOTER CTA ── */}
        <section className="relative z-10 max-w-4xl mx-auto px-6 pb-28 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/explore"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3.5 rounded-2xl font-bold text-sm shadow-md flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            >
              <span>{ui.exploreBtn}</span>
              <ArrowUpRight size={16} />
            </Link>
            <Link
              to="/"
              className="glass dark:glass-dark text-stone-800 dark:text-white px-8 py-3.5 rounded-2xl font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-sm flex items-center gap-2"
            >
              <History size={16} className="text-orange-500" />
              <span>{ui.homeBtn}</span>
            </Link>
          </div>

          <div className="mt-8 text-xs text-stone-400 dark:text-stone-500 font-medium">
            Kenuz Syria • Ahmet Seyceri
          </div>
        </section>
      </div>
    </>
  );
};

export default Updates;

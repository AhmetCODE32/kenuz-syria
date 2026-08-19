import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../contexts/LanguageContext';
import { placesData } from '../data/placesData';
import PlaceCard from '../components/PlaceCard';
import { ChevronLeft, ChevronRight, Play, Pause, Clock, Landmark, Sparkles, BookOpen, MapPin, ShieldAlert, Swords, X } from 'lucide-react';

interface Milestone {
  year: string;
  titleAr: string;
  titleEn: string;
  titleTr: string;
  descAr: string;
  descEn: string;
  descTr: string;
}

interface CityEraHistory {
  cityId: string;
  nameAr: string;
  nameEn: string;
  nameTr: string;
  image: string;
  historyAr: string;
  historyEn: string;
  historyTr: string;
}

interface EraInfo {
  eraId: string;
  periodAr: string;
  periodTr: string;
  periodEn: string;
  descAr: string;
  descTr: string;
  descEn: string;
}

interface BattleInfo {
  eraId: string;
  year: string;
  nameAr: string;
  nameTr: string;
  nameEn: string;
  descAr: string;
  descTr: string;
  descEn: string;
}

interface CityGlobalHistory {
  id: string;
  nameAr: string;
  nameTr: string;
  nameEn: string;
  image: string;
  eras: EraInfo[];
  battles: BattleInfo[];
}

interface Era {
  id: string;
  nameAr: string;
  nameEn: string;
  nameTr: string;
  descAr: string;
  descEn: string;
  descTr: string;
  date: string;
  image: string;
  color: string;
  glow: string;
  keywords: string[];
  milestones: Milestone[];
  citiesHistory: CityEraHistory[];
}

const ERAS: Era[] = [
  {
    id: 'ancient',
    nameAr: 'العصور القديمة (إيبلا، أوغاريت، ماري)',
    nameEn: 'Ancient Eras (Ebla, Ugarit, Mari)',
    nameTr: 'Antik Çağlar (Ebla, Ugarit, Mari)',
    descAr: 'فجر الحضارة الإنسانية وتأسيس أولى الممالك والمدن المنظمة في التاريخ وابتكار أولى الأبجديات المتكاملة في العالم.',
    descEn: 'The dawn of human civilization, establishing the first organized kingdoms and the world\'s oldest complete alphabet.',
    descTr: 'İnsanlık medeniyetinin şafağı, tarihin ilk organize krallıklarının kuruluşu ve dünyanın en eski alfabeleri.',
    date: '3000 BC - 333 BC',
    image: '/images/eras/ancient.png',
    color: '#d97706',
    glow: 'rgba(217, 119, 6, 0.25)',
    keywords: ['ebla', 'mari', 'ugarit', 'aramean', 'إيبلا', 'أوغاريت', 'ماري', 'أرامي', 'كنعاني', 'ancient', 'قديم', 'prehistoric', 'آرام'],
    milestones: [
      {
        year: '2350 BC',
        titleAr: 'عصر إيبلا الذهبي',
        titleEn: 'Golden Age of Ebla',
        titleTr: 'Ebla\'nın Altın Çağı',
        descAr: 'اكتشاف الأرشيف الملكي العظيم المكون من آلاف الألواح الطينية التي غيرت المفاهيم التاريخية للشرق الأوسط القديم.',
        descEn: 'Discovery of the royal archives consisting of thousands of clay tablets depicting early trade and governance.',
        descTr: 'Ebla kraliyet sarayında, Yakın Doğu tarihini aydınlatan binlerce çivi yazılı tablet arşivinin oluşturulması.'
      },
      {
        year: '1400 BC',
        titleAr: 'ابتكار أبجدية أوغاريت',
        titleEn: 'Ugaritic Alphabet Invention',
        titleTr: 'Ugarit Alfabesi\'nin İcadı',
        descAr: 'كتابة أقدم أبجدية مسمارية متكاملة بالتاريخ، لتنتقل المعرفة والتدوين من الاحتكار الكهنوتي إلى عموم الناس.',
        descEn: 'Creation of the oldest cuneiform consonantal alphabet, liberating writing from complex hieroglyphs.',
        descTr: 'İnsanlığın ilk eksiksiz fonetik alfabesinin Ugarit liman kentinde kile kazınarak literatüre geçmesi.'
      }
    ],
    citiesHistory: [
      {
        cityId: 'damascus',
        nameAr: 'دمشق', nameEn: 'Damascus', nameTr: 'Şam',
        image: 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=600',
        historyAr: 'نشأت دمشق كواحدة من أقدم المدن المأهولة بشكل مستمر بالتاريخ، وازدهرت كمركز آرامي تجاري محاط بنهر بردى المعطاء.',
        historyEn: 'Emerging as one of the oldest continuously inhabited cities, Damascus grew as an Aramaean trade oasis along Barada River.',
        historyTr: 'Kesintisiz olarak yaşanılan en eski şehir olarak ortaya çıkan Şam, Barada nehrinin hayat verdiği bir Arami vahasıydı.'
      },
      {
        cityId: 'aleppo',
        nameAr: 'حلب', nameEn: 'Aleppo', nameTr: 'Halep',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600',
        historyAr: 'تأسست حلب حول معبد إله العاصفة (حدد) القديم، ولعبت دوراً محورياً في التجارة بين الرافدين والبحر المتوسط.',
        historyEn: 'Aleppo grew around the ancient temple of Storm God (Hadad), dominating Mesopotamian and Mediterranean trade routes.',
        historyTr: 'Fırtına Tanrısı Hadad\'ın tapınağı etrafında kurulan Halep, Mezopotamya ile Akdeniz arasındaki ticaretin kalbiydi.'
      }
    ]
  },
  {
    id: 'classical',
    nameAr: 'العصر الكلاسيكي (الروماني والبيزنطي)',
    nameEn: 'Classical Era (Roman & Byzantine)',
    nameTr: 'Klasik Çağ (Roma ve Bizans)',
    descAr: 'عصر الازدهار العمراني الإمبراطوري، وتأسيس المدن الكبرى ذات الشوارع المستقيمة الأعمدة، والمسارح الحجرية الضخمة.',
    descEn: 'The era of imperial urban growth, marked by majestic colonnaded streets, theaters, temples, and Roman law.',
    descTr: 'Büyük sütunlu caddeler, devasa tiyatrolar, tapınaklar ve görkemli imparatorluk mimarisi dönemi.',
    date: '333 BC - 636 AD',
    image: '/images/eras/classical.png',
    color: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.25)',
    keywords: ['roman', 'byzantine', 'palmyra', 'bosra', 'روماني', 'بيزنطي', 'تدمر', 'بصرى', 'classical', 'رومان', 'apamea', 'أفاميا'],
    milestones: [
      {
        year: '270 AD',
        titleAr: 'إمبراطورية زنوبيا التدمرية',
        titleEn: 'Zenobia\'s Palmyrene Empire',
        titleTr: 'Zenobia\'nın Palmira İmparatorluğu',
        descAr: 'تحدت الملكة زنوبيا هيمنة الإمبراطورية الرومانية، معلنة استقلال تدمر وضمت الشام ومصر لسيادتها.',
        descEn: 'Queen Zenobia revolted against Rome, expanding her empire from Palmyra across Egypt and Anatolia.',
        descTr: 'Kraliçe Zenobia\'nın Roma hegemonyasına meydan okuyarak Palmira merkezli bağımsız bir imparatorluk kurması.'
      },
      {
        year: '500 AD',
        titleAr: 'تشييد كنائس المدن المنسية',
        titleEn: 'Monasteries of Dead Cities',
        titleTr: 'Ölü Şehirlerin Manastırları',
        descAr: 'بناء مئات الكنائس والكاتدرائيات الحجرية في شمال سوريا، ومنها مجمع كنيسة القديس سمعان العمودي الشهير.',
        descEn: 'Flourishing of stone architecture in Northern Dead Cities, including Saint Simeon Stylites Basilica.',
        descTr: 'Kuzey Suriye\'deki Ölü Şehirler bölgesinde, Saint Simeon gibi devasa manastır komplekslerinin yapılması.'
      }
    ],
    citiesHistory: [
      {
        cityId: 'palmyra',
        nameAr: 'تدمر', nameEn: 'Palmyra', nameTr: 'Tedmür',
        image: '/images/palmyra_night.png',
        historyAr: 'تحولت تدمر إلى عروس للصحراء وواحدة من أغنى المدن التجارية بفضل حمايتها للقوافل بين الإمبراطوريتين الرومانية والفارسية.',
        historyEn: 'Palmyra became the Queen of the Desert, managing caravan routes and accumulating vast wealth under Rome.',
        historyTr: 'Roma ile Pers imparatorlukları arasında kervan geçişlerini koruyan Palmira, çölın en zengin metropolü oldu.'
      },
      {
        cityId: 'damascus',
        nameAr: 'دمشق', nameEn: 'Damascus', nameTr: 'Şam',
        image: 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=600',
        historyAr: 'عاشت دمشق عصراً رومانياً ذهبياً، حيث شُيد معبد جوبيتر والشارع المستقيم التاريخي وحصنت أسوار المدينة بأبوابها السبعة.',
        historyEn: 'Damascus flourished under Roman rule, constructing the Jupiter Temple, the Straight Street, and its seven fortified gates.',
        historyTr: 'Şam Roma döneminde parladı; ünlü Jüpiter Tapınağı, Doğru Yol caddesi ve surlar üzerindeki yedi tarihi kapı yapıldı.'
      }
    ]
  },
  {
    id: 'early_islamic',
    nameAr: 'العصور الإسلامية المبكرة (الأموي والعباسي)',
    nameEn: 'Early Islamic (Umayyad & Abbasid)',
    nameTr: 'Erken İslam Dönemi (Emevi ve Abbasi)',
    descAr: 'تحول بلاد الشام لمركز الخلافة الأموية وبداية عصر الفتوحات وتدوين العلوم والازدهار الفكري والفلسفي بالمنطقة.',
    descEn: 'Levant becomes the heartbeat of the Umayyad Caliphate, initiating an era of scientific and architectural renaissance.',
    descTr: 'Suriye\'nin Emevi İmparatorluğu\'nun merkezi olması, bilim, sanat ve felsefenin altın çağının başlaması.',
    date: '636 AD - 1099 AD',
    image: '/images/eras/early_islamic.png',
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.25)',
    keywords: ['umayyad', 'abbasid', 'أموي', 'عباسي', 'islamic', 'إسلامي', 'raqqa', 'الرقة'],
    milestones: [
      {
        year: '715 AD',
        titleAr: 'بناء الجامع الأموي الكبير',
        titleEn: 'Completion of Umayyad Mosque',
        titleTr: 'Emevi Camii\'nin Tamamlanması',
        descAr: 'شيد الخليفة الوليد بن عبد الملك تحفة معمارية بالفسيفساء والرخام لتكون مركزاً روحياً وثقافياً خالداً.',
        descEn: 'Caliph Al-Walid built a breathtaking mosque in Damascus, utilizing Byzantine mosaics and Islamic design.',
        descTr: 'Halife Velid bin Abdülmelik tarafından Şam\'da mozaik ve mermerlerin eşsiz uyumuyla büyük mabedin inşası.'
      },
      {
        year: '796 AD',
        titleAr: 'الرقة عاصمة هارون الرشيد',
        titleEn: 'Raqqa: Abbasid Capital',
        titleTr: 'Rakka: Abbasi Başkenti',
        descAr: 'اتخذ الخليفة هارون الرشيد الرقة مقراً لحكمه، وشيد القصور والأسوار والمنشآت الصناعية الفخارية المتطورة.',
        descEn: 'Caliph Harun al-Rashid shifted his court to Raqqa, building palaces and famous pottery workshops.',
        descTr: 'Halife Harun Reşid\'in Rakka\'yı idari merkez seçmesiyle kent saraylar ve seramik atölyeleriyle donatıldı.'
      }
    ],
    citiesHistory: [
      {
        cityId: 'damascus',
        nameAr: 'دمشق', nameEn: 'Damascus', nameTr: 'Şam',
        image: 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=600',
        historyAr: 'صعدت دمشق لتكون عاصمة الإمبراطورية الأموية المترامية الأطراف، لتصبح المركز السياسي والاقتصادي الأهم بالعالم.',
        historyEn: 'Damascus reached its political zenith as the capital of the Umayyad Empire, stretching from Spain to India.',
        historyTr: 'Şam, İspanya\'dan Hindistan\'a uzanan büyük Emevi İmparatorluğu\'nun kalbi ve yönetim merkezi oldu.'
      },
      {
        cityId: 'homs',
        nameAr: 'حمص', nameEn: 'Homs', nameTr: 'Humus',
        image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=600',
        historyAr: 'حظيت حمص بأهمية استراتيجية كجند عسكري أساسي في فتوحات بلاد الشام وسكنتها كبرى القبائل العربية الأصيلة.',
        historyEn: 'Homs became a major military and tribal focal point (Jund Homs) supporting early Islamic expansion.',
        historyTr: 'Humus, İslam fetihleri sırasında önemli bir askeri ordugah ve Arap aşiretlerinin yerleşim odağı haline geldi.'
      }
    ]
  },
  {
    id: 'medieval',
    nameAr: 'العصور الوسطى (الصليبي والأيوبي)',
    nameEn: 'Medieval (Crusader & Ayyubid)',
    nameTr: 'Orta Çağ (Haçlı ve Eyyubi)',
    descAr: 'عصر القلاع المنيعة والحروب التاريخية بين المماليك والأيوبيين من جهة، والجيوش الصليبية والمغول من جهة أخرى.',
    descEn: 'The era of massive castles, and legendary battles against Crusader states and Mongol invasions.',
    descTr: 'Devasa kalelerin inşası, Haçlı seferleri ve Moğol istilalarına karşı verilen efsanevi mücadeleler dönemi.',
    date: '1099 AD - 1516 AD',
    image: '/images/eras/medieval.png',
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.25)',
    keywords: ['crusader', 'ayyubid', 'mamluk', 'صليبي', 'أيوبي', 'مملوكي', 'قلعة', 'castle', 'hosn', 'الحصن', 'صلاح الدين', 'saladin', 'tartous'],
    milestones: [
      {
        year: '1187 AD',
        titleAr: 'انتصارات صلاح الدين الأيوبي',
        titleEn: 'Victories of Saladin',
        titleTr: 'Selahaddin Eyyubi Zaferleri',
        descAr: 'توحيد جبهة الشام ومصر وتحرير القدس بعد معركة حطين، وتحويل دمشق وحلب لمعاقل علمية وعسكرية منيعة.',
        descEn: 'Unification of Syria and Egypt, leading to the liberation of Jerusalem after the Battle of Hattin.',
        descTr: 'Hıttin Savaşı ile Şam ve Mısır güçlerinin birleştirilerek Kudüs\'ün Haçlılardan geri alınması.'
      },
      {
        year: '1260 AD',
        titleAr: 'دحر التتار والمغول',
        titleEn: 'Defeating the Mongol Invasion',
        titleTr: 'Moğol İstilalarının Durdurulması',
        descAr: 'وقوف قلاع الشام ومدنها خط دفاع حاسم انتهى بهزيمة المغول التتار في معركة عين جالوت التاريخية.',
        descEn: 'Syrian castles and cities served as a crucial defense line leading to the Mongol defeat at Ayn Jalut.',
        descTr: 'Ayn Calut Savaşı öncesinde Suriye kalelerinin Moğol akınlarına karşı set oluşturması.'
      }
    ],
    citiesHistory: [
      {
        cityId: 'aleppo',
        nameAr: 'حلب', nameEn: 'Aleppo', nameTr: 'Halep',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600',
        historyAr: 'حولت الدولة الأيوبية قلعة حلب إلى حصن خارق للعادة لا يطال، محصن بالأبراج العريضة والخندق المحيط.',
        historyEn: 'The Ayyubid dynasty converted Aleppo Citadel into an impenetrable royal fortress with massive gates and deep moats.',
        historyTr: 'Eyyubi hanedanı, Halep Kalesi\'ni aşılmaz bir saray-kale kompleksine dönüştürerek hendeklerle donattı.'
      },
      {
        cityId: 'palmyra',
        nameAr: 'تدمر', nameEn: 'Palmyra', nameTr: 'Tedmür',
        image: '/images/palmyra_night.png',
        historyAr: 'شيد الأمير فخر الدين المعني قلعته المهيبة فوق الجبل لحماية الواحة من صراعات الممالك والقبائل.',
        historyEn: 'Fakhr al-Din castle was built atop the mountain, guarding Palmyra oasis from nomadic and military raids.',
        historyTr: 'Fahrettin Paşa kalesi Palmira\'ya hakim tepeye inşa edilerek çölde kervan güvenliğini sağladı.'
      }
    ]
  },
  {
    id: 'ottoman',
    nameAr: 'العصر العثماني',
    nameEn: 'Ottoman Era',
    nameTr: 'Osmanlı Dönemi',
    descAr: 'اندماج سوريا في شبكة التجارة العالمية العثمانية، وازدهار الخانات الكبرى والأسواق المسقوفة وصناعة الحرير والنسيج.',
    descEn: 'Syria integrates into the global Ottoman network, building grand khans, covered souqs, and exporting damask silk.',
    descTr: 'Suriye\'nin Osmanlı ticaret ağına entegre olması, hanların, kapalı çarşıların ve ipekçiliğin parlaması.',
    date: '1516 AD - 1918 AD',
    image: '/images/eras/ottoman.png',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.25)',
    keywords: ['ottoman', 'عثماني', 'سوق', 'souq', 'hamidiyah', 'حميدية', 'khan', 'خان', 'bath', 'حمام', 'قصر', 'palace', 'عظم', 'azem'],
    milestones: [
      {
        year: '1750 AD',
        titleAr: 'بناء قصر العظم بدمشق',
        titleEn: 'Construction of Azem Palace',
        titleTr: 'Azam Sarayı\'nın İnşası',
        descAr: 'شيد والي دمشق أسعد باشا العظم تحفة في العمارة الدمشقية المتطورة بنظام الأبلق والبحيرات والنباتات العطرية.',
        descEn: 'As\'ad Pasha constructed the Azem Palace, a supreme example of Damascene architecture featuring ablaq stone styling.',
        descTr: 'Şam valisi Azem Paşa el-Azam tarafından geleneksel avlulu ablak taş mimarisiyle ünlü sarayın yapılması.'
      },
      {
        year: '1752 AD',
        titleAr: 'تأسيس خان العظم (البزورية)',
        titleEn: 'Inauguration of Khan al-Azem',
        titleTr: 'Azem Paşa Hanı\'nın Açılışı',
        descAr: 'بناء أكبر خان تجاري أثري في الشرق الأوسط يتميز بقبابه التسعة والرخام الأبيض والأسود الجذاب.',
        descEn: 'Opening of the largest commercial khan in the Levant, famous for its nine domes and black-and-white stripes.',
        descTr: 'Dokuz kubbesi ve özgün mimarisiyle Şam\'ın en büyük tarihi kervansarayının ticarete kazandırılması.'
      }
    ],
    citiesHistory: [
      {
        cityId: 'aleppo',
        nameAr: 'حلب', nameEn: 'Aleppo', nameTr: 'Halep',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600',
        historyAr: 'أصبحت حلب ثالث أكبر مدينة في الإمبراطورية العثمانية بعد القسطنطينية والقاهرة. كانت المركز الرئيسي لتجارة الحرير والبهارات العالمية وضمت كبرى الخانات والأسواق المسقوفة الطويلة.',
        historyEn: 'Aleppo became the third-largest city in the Ottoman Empire. It served as a global hub for silk and spice trade, housing massive covered souqs and European merchant consulates.',
        historyTr: 'Halep, Osmanlı İmparatorluğu\'nun İstanbul ve Kahire\'den sonraki 3. büyük şehri oldu. İpek ve baharat ticaretinin küresel merkezi haline gelerek devasa hanlar ve kapalı çarşılarla doldu.'
      },
      {
        cityId: 'homs',
        nameAr: 'حمص', nameEn: 'Homs', nameTr: 'Humus',
        image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=600',
        historyAr: 'ash-tehert Homs k-markaz ra\'isi lil-sana\'at al-nasijiyah al-taqlidiyah al-fakhirah, wa kanat suqan zira\'iyan hamman yarbit al-badiyah bi-al-sahil.',
        historyEn: 'Homs gained fame as a major center for fine traditional weaving and textiles (cotton and silk), serving as a crucial agricultural link between the desert and the coast.',
        historyTr: 'İnce dokuma ve geleneksel ipek-pamuk tekstil sanayisinin önemli bir merkezi oldu. Çöl ile kıyı şeridi arasında hayati bir tarımsal ticaret köprüsü vazifesi gördü.'
      }
    ]
  },
  {
    id: 'modern',
    nameAr: 'سوريا الحديثة والمعاصرة',
    nameEn: 'Modern & Contemporary Syria',
    nameTr: 'Modern Suriye Dönemi',
    descAr: 'تطور الدولة السورية الحديثة، المتاحف الوطنية الكبرى، والمعالم الحضرية التي وثقت تاريخ القرن العشرين.',
    descEn: 'The evolution of the modern Syrian state, national museums, and urban monuments of the 20th century.',
    descTr: 'Modern Suriye devletinin yükselişi, ulusal müzeler ve 20. yüzyılın tarihini belgeleyen kentsel anıtlar.',
    date: '1918 AD - Present',
    image: '/images/eras/modern.png',
    color: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.25)',
    keywords: ['modern', 'حديث', 'متحف', 'museum', 'وطني', 'national', 'معاصر', 'contemporary', 'شهيد', 'martyr', 'بانوراما'],
    milestones: [
      {
        year: '1920 AD',
        titleAr: 'معركة ميسلون التاريخية',
        titleEn: 'Battle of Maysalun',
        titleTr: 'Meyselun Savaşı',
        descAr: 'مواجهة بطولية قادها يوسف العظمة ضد الغزو الفرنسي لدمشق كرمز للكرامة الوطنية السورية.',
        descEn: 'Heroic standoff led by Yusuf al-Azma against the French army entering Damascus, a symbol of national dignity.',
        descTr: 'Şam\'a giren Fransız ordusuna karşı Yusuf el-Azma önderliğindeki kahramanca direniş, milli onurun sembolü.'
      },
      {
        year: '1946 AD',
        titleAr: 'عيد الجلاء والاستقلال',
        titleEn: 'Evacuation Day (Independence)',
        titleTr: 'Tahliye Günü (Bağımsızlık)',
        descAr: 'خروج آخر جندي فرنسي من الأراضي السورية وإعلان السيادة الكاملة والجمهورية المستقلة.',
        descEn: 'Departure of the last French soldier from Syrian soil, declaring full national sovereignty.',
        descTr: 'Son Fransız askerinin Suriye topraklarından çekilmesiyle tam ulusal egemenliğin ilan edilmesi.'
      },
      {
        year: '1983 AD',
        titleAr: 'تأسيس المكتبة الوطنية بدمشق',
        titleEn: 'Founding of the National Library of Damascus',
        titleTr: 'Şam Milli Kütüphanesi\'nin Kuruluşu',
        descAr: 'افتتاح كبرى المكتبات الوطنية بدمشق لتكون حامية وراعية للتراث الثقافي والمخطوطات السورية القديمة.',
        descEn: 'Opening of the largest national library in Damascus to serve as the custodian of ancient manuscripts.',
        descTr: 'Şam\'da, antik el yazmalarının koruyucusu olarak hizmet verecek en büyük milli kütüphanenin açılışı.'
      }
    ],
    citiesHistory: [
      {
        cityId: 'damascus',
        nameAr: 'دمشق', nameEn: 'Damascus', nameTr: 'Şam',
        image: 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=600',
        historyAr: 'غدت دمشق عاصمة الجمهورية السورية المستقلة ومركزاً سياسياً وثقافياً واعداً، وتوسعت خارج السور القديم لتضم الأحياء الحديثة والجامعات الكبرى والمتاحف الوطنية.',
        historyEn: 'Damascus grew as the capital of the independent Syrian Republic, expanding outside ancient walls to house modern universities, major avenues, and national museums.',
        historyTr: 'Bağımsız Suriye Cumhuriyeti\'nin başkenti oldu. Antik surların dışına doğru genişleyerek modern üniversitelere, geniş caddelere ve ulusal müzelere ev sahipliği yaptı.'
      },
      {
        cityId: 'aleppo',
        nameAr: 'حلب', nameEn: 'Aleppo', nameTr: 'Halep',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600',
        historyAr: 'رسخت حلب مكانتها كعاصمة اقتصادية وصناعية كبرى في سورية والشرق الأوسط، وظلت حامية لواحد من أقدم المراكز التاريخية الحية في العالم والمسجل على قائمة اليونسكو.',
        historyEn: 'Aleppo consolidated its position as the industrial and economic capital of Syria, preserving one of the oldest active historic centers in the world under UNESCO.',
        historyTr: 'Suriye\'nin sanayi ve ekonomi başkenti haline geldi. Dünyanın en eski yaşayan tarihi merkezlerinden birini UNESCO koruması altında günümüze taşıdı.'
      },
      {
        cityId: 'homs',
        nameAr: 'حمص', nameEn: 'Homs', nameTr: 'Humus',
        image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=600',
        historyAr: 'تحولت حمص إلى عقدة مواصلات صناعية وتجارية هامة تربط الساحل بالداخل والجنوب بالشمال السوري، وتأسست فيها مصافي النفط الكبرى والمراكز الصناعية الحديثة.',
        historyEn: 'Homs transformed into a key industrial and transit hub connecting the coast to the interior, housing major oil refineries and industrial zones.',
        historyTr: 'Kıyı şeridi ile iç kesimleri birbirine bağlayan kilit bir sanayi ve ulaşım merkezi haline geldi; petrol rafinelerine ve sanayi bölgelerine ev sahipliği yaptı.'
      },
      {
        cityId: 'palmyra',
        nameAr: 'تدمر', nameEn: 'Palmyra', nameTr: 'Tedmür',
        image: '/images/palmyra_night.png',
        historyAr: 'تم إخلاء الأهالي من داخل معبد بل إلى مدينة تدمر الحديثة المجاورة، وتحولت أطلال تدمر الأثرية إلى واحدة من أهم الوجهات السياحية والأثرية العالمية المفتوحة.',
        historyEn: 'Residents were relocated from the ancient temple to the modern town nearby, turning Palmyra ruins into one of the world\'s most famous open-air museums.',
        historyTr: 'Yerel halk antik tapınaktan yakındaki modern kasabaya taşındı; Palmira harabeleri dünyanın en ünlü açık hava arkeoloji müzelerinden biri haline geldi.'
      }
    ]
  }
];

const CITIES_GLOBAL_HISTORY: CityGlobalHistory[] = [
  {
    id: 'damascus',
    nameAr: 'دمشق (الفيحاء)',
    nameTr: 'Şam (Dımeşk)',
    nameEn: 'Damascus',
    image: 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=800',
    eras: [
      {
        eraId: 'ancient',
        periodAr: 'العصر الآرامي (1000 ق.م)', periodTr: 'Arami Dönemi (M.Ö. 1000)', periodEn: 'Aramaean Era (1000 BC)',
        descAr: 'تأسيس مملكة آرام دمشق القوية التي دافعت عن استقلالها ضد الهجمات الآشورية المستمرة.',
        descTr: 'Asur saldırılarına karşı bağımsızlığını koruyan güçlü Aram-Şam Krallığı\'nın kuruluşu.',
        descEn: 'Founding of the powerful Aram-Damascus kingdom defending its sovereignty against Assyrian attacks.'
      },
      {
        eraId: 'classical',
        periodAr: 'العصر الروماني والبيزنطي', periodTr: 'Roma ve Bizans Dönemi', periodEn: 'Roman & Byzantine Era',
        descAr: 'تحول دمشق إلى مدينة رومانية كبرى وتشييد معبد جوبيتر والشارع المستقيم التاريخي.',
        descTr: 'Şam\'ın büyük bir Roma şehrine dönüşmesi, Jüpiter tapınağının ve tarihi Doğru Yol caddesinin yapılışı.',
        descEn: 'Damascus flourishes as a major Roman metropolis, building the Jupiter temple and the Straight Street.'
      },
      {
        eraId: 'early_islamic',
        periodAr: 'العصر الأموي الذهبي (661م)', periodTr: 'Emevi Altın Çağı (M.S. 661)', periodEn: 'Umayyad Golden Age (661 AD)',
        descAr: 'أصبحت دمشق عاصمة الإمبراطورية الأموية والمركز الحضاري الأول الممتد من حدود الهند إلى فرنسا.',
        descTr: 'Şam, Çin sınırından İspanya\'ya uzanan Emevi İmparatorluğu\'nun başkenti ve culture merkezi haline geldi.',
        descEn: 'Damascus becomes the world capital of the Umayyad Caliphate spanning from India to Spain.'
      },
      {
        eraId: 'ottoman',
        periodAr: 'العصر العثماني (1516م)', periodTr: 'Osmanlı Dönemi (1516)', periodEn: 'Ottoman Era (1516 AD)',
        descAr: 'مركز تجميع قوافل الحج الكبرى وبناء الخانات الكبرى كخان أسعد باشا وسوق الحميدية الشهير.',
        descTr: 'Büyük Hac kervanlarının toplanma merkezi ve Esad Paşa Hanı gibi dev çarşıların yapılışı.',
        descEn: 'Assembly point for the grand Hajj caravan, prompting constructions of majestic khans and Souq al-Hamidiyah.'
      }
    ],
    battles: [
      {
        eraId: 'medieval',
        year: '1148 AD',
        nameAr: 'حصار دمشق (الحملة الصليبية الثانية)',
        nameTr: 'Şam Kuşatması (II. Haçlı Seferi)',
        nameEn: 'Siege of Damascus (Second Crusade)',
        descAr: 'صمود أسطوري لأهالي دمشق وجيشها ضد الحصار الصليبي المشترك، والذي انتهى بانسحاب وانهيار جيش الصليبيين.',
        descTr: 'Haçlı ordusunun kuşatmasına karşı Şam halkının efsanevi savunması; kuşatma Haçlıların bozgunuyla sonuçlanmıştır.',
        descEn: 'Legendary defense of Damascus against the joint Crusader armies, ending in a total Crusader retreat.'
      },
      {
        eraId: 'modern',
        year: '1920 AD',
        nameAr: 'معركة ميسلون الشهيرة',
        nameTr: 'Meyselun Savaşı',
        nameEn: 'Battle of Maysalun',
        descAr: 'مواجهة بطولية بين الجيش السوري الصغير بقيادة يوسف العظمة وقوات الاحتلال الفرنسي الكبرى المتطورة.',
        descTr: 'Yusuf el-Azma önderliğindeki küçük Suriye ordusu ile işgalci Fransız ordusu arasındaki kahramanca savaş.',
        descEn: 'Heroic but tragic battle between a small Syrian force led by Yusuf al-Azma and the invading French army.'
      }
    ]
  },
  {
    id: 'aleppo',
    nameAr: 'حلب (الشهباء)',
    nameTr: 'Halep (Şahba)',
    nameEn: 'Aleppo',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800',
    eras: [
      {
        eraId: 'ancient',
        periodAr: 'مملكة يمحاض (1800 ق.م)', periodTr: 'Yamhad Krallığı (M.Ö. 1800)', periodEn: 'Yamhad Kingdom (1800 BC)',
        descAr: 'كانت حلب واحدة من أعظم ممالك الشرق الأدنى وحليفة لبابل، وتميزت بعبادة إله العاصفة (حدد).',
        descTr: 'Babil\'in müttefiki olan, fırtına tanrısı Hadad tapınımıyla ünlü antik Yakın Doğu\'nun en büyük krallıklarından biri.',
        descEn: 'Aleppo was one of the greatest Near Eastern kingdoms and an ally to Babylon, famous for the Storm God.'
      },
      {
        eraId: 'early_islamic',
        periodAr: 'العصر الحمداني (945م)', periodTr: 'Hamdani Dönemi (M.S. 945)', periodEn: 'Hamdanid Era (945 AD)',
        descAr: 'منارة الأدب والشعر بقيادة سيف الدولة الحمداني وشاعر البلاط المتنبي، وخط الدفاع الأول ضد البيزنطيين.',
        descTr: 'Seyfüddevle el-Hamdani ve ünlü şair Mütenebbi liderliğinde bilim ve şiir vahası; Bizans\'a karşı sınır koruyucusu.',
        descEn: 'Hub of poetry and science under Sayf al-Dawla, serving as the front line defense against the Byzantines.'
      },
      {
        eraId: 'medieval',
        periodAr: 'العصر المملوكي والتحصين المنيع', periodTr: 'Memlük Dönemi ve Tahkimat', periodEn: 'Mamluk Era Fortifications',
        descAr: 'إعادة بناء القلعة وتشييد الأبراج والخنادق العميقة التي جعلت قلعة حلب عصية على السقوط.',
        descTr: 'Kalenin dev kuleler ve derin hendeklerle donatılarak fethedilmesi imkansız bir hisar haline getirilmesi.',
        descEn: 'Rebuilding of the Citadel with massive towers and deep moats, making the fort nearly impregnable.'
      },
      {
        eraId: 'ottoman',
        periodAr: 'العصر العثماني الذهبي', periodTr: 'Osmanlı Altın Çağı', periodEn: 'Ottoman Golden Age',
        descAr: 'تحول حلب إلى المركز الاقتصادي الثالث في الإمبراطورية العثمانية ومحطة الإمبراطوريات التجارية الكبرى.',
        descTr: 'Osmanlı İmparatorluğu\'nun 3. en büyük ticaret kenti olarak ipek ve baharat yollarının ana durağı olması.',
        descEn: 'Aleppo rises as the third most important city in the Ottoman Empire, terminal of Silk Road trade.'
      }
    ],
    battles: [
      {
        eraId: 'medieval',
        year: '1260 AD',
        nameAr: 'حصار حلب وسقوطها بيد المغول',
        nameTr: 'Halep\'in Moğollar Tarafından Kuşatılması',
        nameEn: 'Mongol Siege of Aleppo',
        descAr: 'اجتياح جيوش هولاكو خان التتري لأسوار حلب وتدمير معالم المدينة بعد مقاومة شرسة من القلعة.',
        descTr: 'Hülagü Han komutasındaki Moğol ordusunun Halep surlarını aşarak şehri tahrip etmesi ve kalenin direnişi.',
        descEn: 'Hulagu Khan\'s Mongol horde breaches Aleppo\'s walls, destroying much of the city after fierce resistance.'
      },
      {
        eraId: 'medieval',
        year: '1400 AD',
        nameAr: 'غزو تيمورلنك وحصار حلب',
        nameTr: 'Aksak Timur\'un Halep İstilası',
        nameEn: 'Tamerlane\'s Siege of Aleppo',
        descAr: 'حصار القائد المغولي تيمورلنك للمدينة بعد هزيمة جيش المماليك خارج الأسوار، وارتكابه مجازر بحق الأهالي.',
        descTr: 'Timur\'un Memlük ordusunu yenerek Halep\'i kuşatması ve şehri tahrip etmesi.',
        descEn: 'Tamerlane defeats the Mamluk army, besieging and looting the city during his grand western campaign.'
      }
    ]
  },
  {
    id: 'homs',
    nameAr: 'حمص (إميسا)',
    nameTr: 'Humus (Emesa)',
    nameEn: 'Homs',
    image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=800',
    eras: [
      {
        eraId: 'ancient',
        periodAr: 'مملكة إيميزا القديمة', periodTr: 'Emesa Krallığı', periodEn: 'Kingdom of Emesa',
        descAr: 'حكمت حمص عائلة كاهنة محلية اشتهرت بعبادة إله الشمس الروماني في المعبد الكبير بالمدينة.',
        descTr: 'Büyük güneş tanrısı tapınağı çevresinde hüküm süren yerel bir rahip-kral hanedanı dönemi.',
        descEn: 'Ruled by a local priest-king dynasty centered around the massive temple of the sun god.'
      },
      {
        eraId: 'early_islamic',
        periodAr: 'العصر العسكري الإسلامي', periodTr: 'İslam Fethi ve Askeri Dönem', periodEn: 'Islamic Conquest Era',
        descAr: 'تأسيس جند حمص كواحد من أجناد الشام الكبرى ومقر انطلاق الجيوش الإسلامية نحو الشمال والبيزنطيين.',
        descTr: 'Bizans\'a karşı sefere çıkacak ordular için Şam kıtasının en önemli askeri üslerinden birinin kurulması.',
        descEn: 'Establishment of Jund Homs as a military district, launching campaigns against the Byzantines.'
      }
    ],
    battles: [
      {
        eraId: 'classical',
        year: '272 AD',
        nameAr: 'معركة إيميزا التاريخية',
        nameTr: 'Emesa Savaşı (M.S. 272)',
        nameEn: 'Battle of Emesa',
        descAr: 'مواجهة حاسمة بين جيش الإمبراطور الروماني أورليان والجيش التدمرية التابع لزنوبيا، وانتهت بانتصار روما.',
        descTr: 'Roma İmparatoru Aurelian ile Kraliçe Zenobia\'nın Palmira ordusu arasındaki savaş; Roma zaferiyle sonuçlandı.',
        descEn: 'Decisive battle between Roman Emperor Aurelian and Queen Zenobia\'s Palmyrene army, ending in Roman victory.'
      },
      {
        eraId: 'medieval',
        year: '1281 AD',
        nameAr: 'معركة حمص الثانية الكبرى',
        nameTr: 'II. Humus Savaşı (1281)',
        nameEn: 'Second Battle of Homs',
        descAr: 'صد جيش المماليك بقيادة المنصور قلاوون لاجتياح مغولي كبير بقيادة منغو تيمور، وإنقاذ بلاد الشام.',
        descTr: 'Memlük ordusunun Moğol İlhanlı ordusunun istilasını bozguna uğratarak tüm Levant\'ı kurtardığı tarihi zafer.',
        descEn: 'Mamluk army under Qalawun successfully defeats a massive invading Mongol Ilkhanate army.'
      }
    ]
  },
  {
    id: 'palmyra',
    nameAr: 'تدمر (عروس الصحراء)',
    nameTr: 'Palmira (Tedmür)',
    nameEn: 'Palmyra',
    image: '/images/palmyra_night.png',
    eras: [
      {
        eraId: 'classical',
        periodAr: 'عصر زنوبيا الذهبي (270م)', periodTr: 'Zenobia Altın Çağı (M.S. 270)', periodEn: 'Golden Age of Zenobia',
        descAr: 'إعلان استقلال تدمر وتأسيس الإمبراطورية التدمرية واجتياح زنوبيا لمصر ومعظم بلاد الشام.',
        descTr: 'Kraliçe Zenobia\'nın Palmira İmparatorluğu\'nu ilan ederek Mısır ve Levant\'ı fethettiği dönem.',
        descEn: 'Palmyrene Empire declares independence, with Queen Zenobia annexing Egypt and Levant.'
      },
      {
        eraId: 'medieval',
        periodAr: 'التحصين البيزنطي والأيوبي', periodTr: 'Bizans ve Eyyubi Kaleleri', periodEn: 'Byzantine & Ayyubid Fortress',
        descAr: 'تحويل المدينة الأثرية ومحيطها لمعاقل دفاعية عسكرية ضد هجمات البدو والغزوات الخارجية.',
        descTr: 'Antik kentin surlarının korunarak, çöl akıncılarına karşı askeri bir savunma hisarına dönüştürülmesi.',
        descEn: 'Fortification of the ancient site as a defensive outpost against desert raids.'
      }
    ],
    battles: [
      {
        eraId: 'classical',
        year: '272 AD',
        nameAr: 'حصار تدمر وسقوط الإمبراطورية',
        nameTr: 'Palmira Kuşatması ve Yıkılış',
        nameEn: 'Siege & Fall of Palmyra',
        descAr: 'حصار أورليان لتدمر وأسر الملكة زنوبيا في السلاسل الذهبية وتدمير أجزاء واسعة من المدينة بعد تمردها.',
        descTr: 'İmparator Aurelian\'ın kenti kuşatarak Zenobia\'yı esir alması ve kentin isyan üzerine tahrip edilmesi.',
        descEn: 'Emperor Aurelian besieges Palmyra, capturing Queen Zenobia and dismantling the Palmyrene Empire.'
      }
    ]
  }
];

const TimeMachine: React.FC = () => {
  const { language, dir } = useLanguage();
  const [activeEraIndex, setActiveEraIndex] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<'landmarks' | 'cities'>('landmarks');
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [selectedCityHistory, setSelectedCityHistory] = useState<CityGlobalHistory | null>(null);
  const playTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-play loop
  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setInterval(() => {
        setActiveEraIndex((prev) => (prev + 1) % ERAS.length);
        setSelectedMilestone(null);
      }, 7500);
    } else if (playTimerRef.current) {
      clearInterval(playTimerRef.current);
    }
    return () => { if (playTimerRef.current) clearInterval(playTimerRef.current); };
  }, [isPlaying]);

  const activeEra = ERAS[activeEraIndex];

  // Pre-calculate mapped eras for best relevance
  const placesWithAssignedEras = useMemo(() => {
    return placesData.map(place => {
      const textToSearch = [
        place.name, place.nameEn, place.nameTr,
        place.description, place.descriptionEn, place.descriptionTr,
        place.culturalHeritage, place.culturalHeritageEn, place.culturalHeritageTr,
        place.architecture, place.architectureEn, place.architectureTr
      ].join(' ').toLowerCase();

      let bestEraId = 'modern';
      let maxScore = 0;

      ERAS.forEach(era => {
        let score = 0;
        era.keywords.forEach(keyword => {
          const regex = new RegExp(keyword.toLowerCase(), 'g');
          const matches = textToSearch.match(regex);
          if (matches) {
            const titleText = (place.name + ' ' + place.nameEn + ' ' + place.nameTr).toLowerCase();
            const isInTitle = titleText.includes(keyword.toLowerCase());
            score += matches.length + (isInTitle ? 12 : 0);
          }
        });

        if (score > maxScore) {
          maxScore = score;
          bestEraId = era.id;
        }
      });

      return { ...place, assignedEraId: bestEraId };
    });
  }, []);

  // Filter landmarks based on active era
  const eraPlaces = useMemo(() => {
    return placesWithAssignedEras.filter(place => place.assignedEraId === activeEra.id);
  }, [activeEra.id, placesWithAssignedEras]);

  // Cities matching the active era
  const eraCities = useMemo(() => {
    return CITIES_GLOBAL_HISTORY.filter(city => city.eras.some(e => e.eraId === activeEra.id));
  }, [activeEra.id]);

  const isRtl = dir === 'rtl';

  const getTranslation = (obj: any, keyPrefix: string) => {
    if (language === 'ar') return obj[`${keyPrefix}Ar`] || obj[`${keyPrefix}En`] || '';
    if (language === 'tr') return obj[`${keyPrefix}Tr`] || obj[`${keyPrefix}En`] || '';
    return obj[`${keyPrefix}En`] || '';
  };

  return (
    <div className={`relative min-h-screen bg-stone-100 dark:bg-[#07080b] text-stone-900 dark:text-white overflow-hidden select-none pb-36 transition-colors duration-300 ${language === 'ar' ? "font-['Cairo']" : "font-['Outfit',sans-serif]"}`} dir={dir}>
      <Helmet>
        <title>{language === 'tr' ? 'Tarih Zaman Makinesi' : language === 'ar' ? 'آلة الزمن التاريخية' : 'Historical Time Machine'} | Kenuz Syria</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&family=Cairo:wght@400;700;900&display=swap" rel="stylesheet" />
      </Helmet>

      {/* ── BACKGROUND CROSSFADE PANORAMA ── */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeEra.id}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${activeEra.image}')` }}
          >
            {/* Dark glassmorphic layer */}
            <div className="absolute inset-0 bg-gradient-to-b from-stone-100/90 via-stone-100/60 to-stone-100 dark:from-[#07080b]/90 dark:via-[#07080b]/50 dark:to-[#07080b]" />
            <div className="absolute inset-0 bg-radial-gradient from-transparent to-stone-100/90 dark:to-[#07080b]/90" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── TOP HUD NAVIGATION ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 dark:border-white/[0.06] pb-6">
          <motion.div
            key={`title-${activeEra.id}`}
            initial={{ opacity: 0, x: isRtl ? 30 : -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-2 max-w-2xl text-left"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 backdrop-blur-md">
              <Clock size={12} className="text-amber-600 dark:text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">{activeEra.date}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-stone-900 dark:text-white uppercase drop-shadow-sm">
              {getTranslation(activeEra, 'name')}
            </h1>
            <p className="text-sm md:text-base text-stone-600 dark:text-white/60 leading-relaxed font-light font-sans">
              {getTranslation(activeEra, 'desc')}
            </p>
          </motion.div>

          {/* Tab selectors */}
          <div className="flex bg-white/70 dark:bg-stone-900/60 border border-stone-200 dark:border-white/[0.08] backdrop-blur-xl rounded-2xl p-1 shrink-0 self-start md:self-end">
            <button
              onClick={() => setActiveTab('landmarks')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeTab === 'landmarks' ? 'bg-emerald-600 text-white shadow-md' : 'text-stone-500 dark:text-white/40 hover:text-stone-900 dark:hover:text-white/70'}`}
            >
              <Landmark size={14} />
              <span>{language === 'tr' ? 'Mekanlar' : language === 'ar' ? 'المعالم الأثرية' : 'Landmarks'}</span>
            </button>
            <button
              onClick={() => setActiveTab('cities')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeTab === 'cities' ? 'bg-emerald-600 text-white shadow-md' : 'text-stone-500 dark:text-white/40 hover:text-stone-900 dark:hover:text-white/70'}`}
            >
              <MapPin size={14} />
              <span>{language === 'tr' ? 'Şehirler' : language === 'ar' ? 'المدن التاريخية' : 'Historical Cities'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-6">
        {/* Tab 1: Landmarks */}
        {activeTab === 'landmarks' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {/* Landmarks Grid */}
            <div className="md:col-span-2 space-y-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-stone-500 dark:text-white/30 block">
                {language === 'tr' ? 'Dönemin Öne Çıkan Mirasları' : language === 'ar' ? 'المعالم الأثرية البارزة' : 'Prominent Heritage Sites'}
              </span>
              <motion.div 
                key={`places-${activeEra.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-5"
              >
                {eraPlaces.map((place) => (
                  <div key={place.id} className="transition-transform duration-300 hover:-translate-y-1">
                    <PlaceCard place={place} />
                  </div>
                ))}

                {eraPlaces.length === 0 && (
                  <div className="col-span-full bg-white/50 dark:bg-white/[0.02] border border-stone-200 dark:border-white/[0.04] rounded-3xl p-12 text-center text-stone-500 dark:text-white/40 text-xs">
                    {language === 'tr' ? 'Bu döneme ait tarihi yer kaydı bulunmuyor.' : language === 'ar' ? 'لم يتم العثور على معالم لهذا العصر.' : 'No landmarks found for this era.'}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Milestones Sidebar */}
            <div className="space-y-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-stone-500 dark:text-white/30 block">
                {language === 'tr' ? 'Dönemin Büyük Milatları' : language === 'ar' ? 'محطات تاريخية مفصلية' : 'Key Historical Milestones'}
              </span>
              <div className="space-y-4">
                {activeEra.milestones.map((milestone, idx) => (
                  <motion.div
                    key={idx}
                    onClick={() => setSelectedMilestone(milestone)}
                    whileHover={{ scale: 1.02 }}
                    className="p-5 bg-white/70 dark:bg-stone-900/40 border border-stone-200 dark:border-white/[0.06] backdrop-blur-md rounded-3xl cursor-pointer hover:border-amber-500/50 dark:hover:border-white/20 transition-all flex items-start gap-4 text-left shadow-sm dark:shadow-none"
                    dir={isRtl ? 'rtl' : 'ltr'}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 dark:bg-white/5 flex items-center justify-center text-amber-600 dark:text-amber-400 font-black text-xs shrink-0 border border-amber-500/20 dark:border-white/10">
                      {milestone.year.split(' ')[0]}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-black text-stone-900 dark:text-white line-clamp-1">{getTranslation(milestone, 'title')}</h3>
                      <p className="text-[11px] text-stone-600 dark:text-white/40 line-clamp-2 leading-relaxed">{getTranslation(milestone, 'desc')}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Cities */}
        {activeTab === 'cities' && (
          <div className="space-y-6">
            <span className="text-[10px] font-black uppercase tracking-widest text-stone-500 dark:text-white/30 block">
              {language === 'tr' ? 'Bu Dönem Aktif Olan Kadim Şehirler' : language === 'ar' ? 'المدن القديمة النشطة في هذا العصر' : 'Active Ancient Cities in this Era'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {eraCities.map((city) => {
                const eraDetail = city.eras.find(e => e.eraId === activeEra.id);
                return (
                  <motion.div
                    key={city.id}
                    onClick={() => setSelectedCityHistory(city)}
                    whileHover={{ scale: 1.03 }}
                    className="group bg-white/70 dark:bg-stone-900/40 border border-stone-200 dark:border-white/[0.06] backdrop-blur-md rounded-[2.5rem] overflow-hidden cursor-pointer hover:border-amber-500/50 dark:hover:border-white/20 transition-all flex flex-col h-80 text-left shadow-sm dark:shadow-none"
                    dir={isRtl ? 'rtl' : 'ltr'}
                  >
                    {/* City image wrapper */}
                    <div className="h-44 relative overflow-hidden">
                      <img src={city.image} alt={city.nameEn} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-white/90 dark:from-stone-900 to-transparent" />
                      {/* Floating pin */}
                      <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/80 dark:bg-stone-950/60 border border-stone-200 dark:border-white/10 backdrop-blur-md flex items-center gap-1">
                        <MapPin size={10} className="text-amber-600 dark:text-amber-500" />
                        <span className="text-[8px] font-black uppercase text-stone-800 dark:text-white/80 tracking-widest">{city.id}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-lg font-black text-stone-900 dark:text-white">{getTranslation(city, 'name')}</h3>
                        <p className="text-[11px] text-stone-600 dark:text-white/40 line-clamp-3 leading-relaxed mt-1.5 font-sans">
                          {eraDetail ? getTranslation(eraDetail, 'desc') : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 text-[9px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest mt-3">
                        <span>{language === 'tr' ? 'Detaylı Tarih Portalı' : language === 'ar' ? 'بوابة التاريخ المفصلة' : 'View History Portal'}</span>
                        <Sparkles size={10} />
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {eraCities.length === 0 && (
                <div className="col-span-full bg-white/[0.02] border border-white/[0.04] rounded-3xl p-12 text-center text-white/40 text-xs">
                  {language === 'tr' ? 'Bu döneme ait aktif şehir kaydı bulunmuyor.' : language === 'ar' ? 'لا يوجد مدن مسجلة لهذا العصر.' : 'No active cities registered for this era.'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── DETAIL MILESTONE OVERLAY MODAL ── */}
      <AnimatePresence>
        {selectedMilestone && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-stone-900 border border-white/[0.08] rounded-[2.5rem] p-8 shadow-2xl relative text-left"
              dir={isRtl ? 'rtl' : 'ltr'}
            >
              <button 
                onClick={() => setSelectedMilestone(null)}
                className="absolute top-6 right-6 w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20 shrink-0">
                  <BookOpen size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-amber-500 tracking-widest">{selectedMilestone.year}</span>
                  <h3 className="text-xl font-black text-white">{getTranslation(selectedMilestone, 'title')}</h3>
                </div>
              </div>

              <p className="text-sm text-white/60 leading-relaxed font-light">
                {getTranslation(selectedMilestone, 'desc')}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── DETAILED CITY HISTORY PORTAL MODAL ── */}
      <AnimatePresence>
        {selectedCityHistory && (() => {
          // Find the active era's specific info for this city
          const currentEraInfo = selectedCityHistory.eras.find(e => e.eraId === activeEra.id);
          // Filter battles that belong specifically to the currently selected active era
          const activeEraBattles = selectedCityHistory.battles.filter(b => b.eraId === activeEra.id);

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="w-full max-w-2xl bg-stone-900 border border-white/[0.08] rounded-[2.5rem] overflow-hidden shadow-2xl relative flex flex-col max-h-[85vh]"
                dir={isRtl ? 'rtl' : 'ltr'}
              >
                {/* Close Button */}
                <button 
                  onClick={() => setSelectedCityHistory(null)}
                  className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full bg-stone-950/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>

                {/* Header Image */}
                <div className="relative h-48 shrink-0">
                  <img src={selectedCityHistory.image} alt={selectedCityHistory.nameEn} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900 to-transparent" />
                  <div className="absolute bottom-5 inset-x-6">
                    <h3 className="text-3xl font-black text-white drop-shadow-md">
                      {getTranslation(selectedCityHistory, 'name')}
                    </h3>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-amber-500 mt-1">
                      <Clock size={10} />
                      <span>{getTranslation(activeEra, 'name')}</span>
                    </div>
                  </div>
                </div>

                {/* Scrollable details */}
                <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
                  
                  {/* Section 1: History of active era */}
                  <div className="bg-white/[0.02] border border-white/[0.04] p-5 rounded-3xl">
                    <div className="flex items-center gap-2 mb-3">
                      <Landmark size={15} style={{ color: activeEra.color }} />
                      <h4 className="text-xs font-black uppercase tracking-wider text-white/40">
                        {language === 'tr' ? `${getTranslation(activeEra, 'name')} Dönemindeki Durumu` : language === 'ar' ? `وضعها في ${getTranslation(activeEra, 'name')}` : `State in ${getTranslation(activeEra, 'name')}`}
                      </h4>
                    </div>
                    {currentEraInfo ? (
                      <div>
                        <h5 className="text-sm font-black text-white mb-2" style={{ color: activeEra.color }}>
                          {getTranslation(currentEraInfo, 'period')}
                        </h5>
                        <p className="text-xs text-white/70 leading-relaxed font-sans">
                          {getTranslation(currentEraInfo, 'desc')}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-white/30 italic">
                        {language === 'tr' ? 'Bu çağa ait özel bir şehir kaydı bulunmuyor.' : language === 'ar' ? 'لا يوجد تفاصيل مسجلة لهذه الحقبة.' : 'No detailed record for this era.'}
                      </p>
                    )}
                  </div>

                  {/* Section 2: Active Era Battles */}
                  <div>
                    <div className="flex items-center gap-2 mb-4 border-b border-white/[0.04] pb-2">
                      <Swords size={16} className="text-red-500 animate-pulse" />
                      <h4 className="text-xs font-black uppercase tracking-wider text-white/40">
                        {language === 'tr' ? 'Bu Çağda Yaşanan Büyük Savaşlar' : language === 'ar' ? 'أبرز المعارك في هذا العصر' : 'Major Battles in this Era'}
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      {activeEraBattles.map((battle, index) => (
                        <div key={index} className="bg-red-950/20 border border-red-500/10 rounded-2xl p-4 flex gap-4 text-left">
                          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
                            <ShieldAlert size={20} />
                          </div>
                          <div>
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <h5 className="text-sm font-black text-white">{getTranslation(battle, 'name')}</h5>
                              <span className="text-[10px] text-red-400 font-bold px-2 py-0.5 rounded bg-red-500/10">{battle.year}</span>
                            </div>
                            <p className="text-[11px] text-white/40 leading-relaxed mt-1 font-sans">{getTranslation(battle, 'desc')}</p>
                          </div>
                        </div>
                      ))}

                      {activeEraBattles.length === 0 && (
                        <p className="text-xs text-white/30 italic text-center py-4">
                          {language === 'tr' ? 'Bu çağda bu şehirde gerçekleşmiş büyük bir savaş kaydedilmemiş.' : language === 'ar' ? 'لم تُسجل معارك كبرى في هذه المدينة خلال هذا العصر.' : 'No major battles recorded for this city in this era.'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Section 3: Full Timeline Overview (Şehrin diğer çağları) */}
                  <div className="border-t border-white/[0.04] pt-5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-3 block">
                      {language === 'tr' ? 'ŞEHRİN DİĞER TARİHİ DÖNEMLERİ' : language === 'ar' ? 'حقب تاريخية أخرى للمدينة' : 'OTHER HISTORICAL PERIODS'}
                    </span>
                    <div className="space-y-3">
                      {selectedCityHistory.eras.filter(e => e.eraId !== activeEra.id).map((e, index) => (
                        <div key={index} className="bg-stone-950/30 p-3.5 rounded-xl border border-white/[0.02] text-left">
                          <span className="text-[9px] font-bold text-amber-500/60 uppercase block mb-1">
                            {e.eraId === 'ancient' ? (language === 'tr' ? 'Antik Çağ' : 'العصور القديمة') :
                             e.eraId === 'classical' ? (language === 'tr' ? 'Klasik Çağ' : 'العصر الكلاسيكي') :
                             e.eraId === 'early_islamic' ? (language === 'tr' ? 'Erken İslam' : 'العصر الإسلامي') :
                             e.eraId === 'medieval' ? (language === 'tr' ? 'Orta Çağ' : 'العصور الوسطى') :
                             e.eraId === 'ottoman' ? (language === 'tr' ? 'Osmanlı' : 'العصر العثماني') :
                             (language === 'tr' ? 'Modern' : 'العصر الحديث')}
                          </span>
                          <h5 className="text-xs font-black text-white/80">{getTranslation(e, 'period')}</h5>
                          <p className="text-[10px] text-white/40 leading-relaxed mt-1 font-sans">{getTranslation(e, 'desc')}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      {/* ── FLOATING TIME-NAVIGATION DOCK (BOTTOM) ── */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-gradient-to-t from-stone-100 via-stone-100/90 dark:from-[#07080b] dark:via-[#07080b]/90 to-transparent pt-12 pb-8 px-6">
        <div className="max-w-4xl mx-auto bg-white/80 dark:bg-stone-900/40 border border-stone-200 dark:border-white/[0.06] backdrop-blur-2xl rounded-[2rem] p-5 shadow-2xl relative overflow-hidden">
          
          <motion.div 
            className="absolute -inset-10 opacity-[0.06] rounded-full blur-[40px] pointer-events-none"
            style={{ backgroundColor: activeEra.color }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          />

          {/* DOCK HEADER CONTROLS */}
          <div className="flex items-center justify-between mb-5 relative z-10">
            <button 
              onClick={() => { setActiveEraIndex(prev => (prev === 0 ? ERAS.length - 1 : prev - 1)); setIsPlaying(false); setSelectedMilestone(null); }}
              className="w-10 h-10 rounded-full bg-stone-200/60 dark:bg-white/5 hover:bg-stone-300 dark:hover:bg-white/10 border border-stone-300/50 dark:border-white/[0.08] flex items-center justify-center text-stone-700 dark:text-white/70 hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              {isRtl ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
            
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-2.5 px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider text-white transition-all shadow-lg hover:scale-105"
              style={{ 
                backgroundColor: activeEra.color,
                boxShadow: `0 8px 24px ${activeEra.glow}` 
              }}
            >
              {isPlaying ? <Pause size={14} fill="white" /> : <Play size={14} fill="white" />}
              <span>
                {language === 'tr' ? (isPlaying ? 'DURDUR' : 'ZAMAN YOLCULUĞU') : 
                 language === 'ar' ? (isPlaying ? 'إيقاف مؤقت' : 'سفر عبر الزمن') : 
                 (isPlaying ? 'PAUSE' : 'TIME TRAVEL')}
              </span>
            </button>

            <button 
              onClick={() => { setActiveEraIndex(prev => (prev === ERAS.length - 1 ? 0 : prev + 1)); setIsPlaying(false); setSelectedMilestone(null); }}
              className="w-10 h-10 rounded-full bg-stone-200/60 dark:bg-white/5 hover:bg-stone-300 dark:hover:bg-white/10 border border-stone-300/50 dark:border-white/[0.08] flex items-center justify-center text-stone-700 dark:text-white/70 hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              {isRtl ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
            </button>
          </div>

          {/* DESKTOP TIMELINE TRACK */}
          <div className="relative items-center justify-between hidden md:flex px-6 mt-6 pb-2">
            <div className="absolute left-10 right-10 h-0.5 bg-white/10 rounded-full top-1/2 -translate-y-1/2" />
            <motion.div 
              className="absolute left-10 h-0.5 rounded-full top-1/2 -translate-y-1/2 origin-left"
              style={{ 
                backgroundColor: activeEra.color,
                width: `calc(${(activeEraIndex / (ERAS.length - 1)) * 100}% - ${activeEraIndex === 0 ? '0px' : activeEraIndex === ERAS.length - 1 ? '80px' : '40px'})`
              }}
              layoutId="timeline-progress"
            />

            {ERAS.map((era, idx) => {
              const isActive = idx === activeEraIndex;
              return (
                <div 
                  key={era.id}
                  onClick={() => { setActiveEraIndex(idx); setIsPlaying(false); setSelectedMilestone(null); }}
                  className="relative flex flex-col items-center cursor-pointer group z-10"
                  style={{ width: `${100 / ERAS.length}%` }}
                >
                  <motion.div 
                    className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${isActive ? 'bg-white scale-125' : 'bg-stone-950 hover:bg-white/50 border-white/20'}`}
                    style={{ borderColor: isActive ? era.color : 'rgba(255,255,255,0.2)' }}
                  />
                  <span className={`absolute top-6 text-[10px] font-black tracking-wider transition-colors duration-300 ${isActive ? 'text-white' : 'text-white/30 group-hover:text-white/60'}`}>
                    {era.date.split(' ')[0]} {era.date.includes('BC') ? 'BC' : 'AD'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* MOBILE ERA DOTS */}
          <div className="flex items-center justify-center gap-2.5 mt-2 md:hidden">
            {ERAS.map((era, idx) => (
              <div 
                key={era.id} 
                onClick={() => { setActiveEraIndex(idx); setIsPlaying(false); setSelectedMilestone(null); }}
                className="w-2.5 h-2.5 rounded-full transition-all duration-300" 
                style={{ backgroundColor: idx === activeEraIndex ? era.color : 'rgba(255,255,255,0.15)' }}
              />
            ))}
          </div>

        </div>
      </div>

    </div>
  );
};

export default TimeMachine;

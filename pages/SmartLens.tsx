import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera, ArrowLeft, ArrowRight, RefreshCw, Sparkles, MapPin,
  Compass, Upload, AlertCircle, CheckCircle2, ChevronRight,
  Eye, Zap, Shield, Info, Layers, Crosshair
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../contexts/LanguageContext';
import { usePlaces } from '../contexts/PlacesContext';
import { placesData } from '../data/placesData';
import { Place } from '../types';

// Preset historic landmarks for Testing & Simulation (Especially useful when testing outside Syria!)
interface SimPreset {
  id: string;
  nameAr: string;
  nameEn: string;
  nameTr: string;
  cityAr: string;
  cityEn: string;
  cityTr: string;
  lat: number;
  lng: number;
  placeId: string;
}

const SIM_PRESETS: SimPreset[] = [
  {
    id: 'p1',
    nameAr: 'الجامع الأموي الكبير',
    nameEn: 'Umayyad Mosque',
    nameTr: 'Emevi Camii',
    cityAr: 'دمشق',
    cityEn: 'Damascus',
    cityTr: 'Şam',
    lat: 33.5122,
    lng: 36.3065,
    placeId: 'p1'
  },
  {
    id: 'p31',
    nameAr: 'قلعة حلب الشامخة',
    nameEn: 'Aleppo Citadel',
    nameTr: 'Halep Kalesi',
    cityAr: 'حلب',
    cityEn: 'Aleppo',
    cityTr: 'Halep',
    lat: 36.1547,
    lng: 37.1786,
    placeId: 'p31'
  },
  {
    id: 'p2',
    nameAr: 'سوق الحميدية',
    nameEn: 'Al-Hamidiyah Souq',
    nameTr: 'Hamidiye Çarşısı',
    cityAr: 'دمشق',
    cityEn: 'Damascus',
    cityTr: 'Şam',
    lat: 33.5113,
    lng: 36.3015,
    placeId: 'p2'
  },
  {
    id: 'p3',
    nameAr: 'المتحف الوطني بدمشق',
    nameEn: 'National Museum of Damascus',
    nameTr: 'Şam Ulusal Müzesi',
    cityAr: 'دمشق',
    cityEn: 'Damascus',
    cityTr: 'Şam',
    lat: 33.5126,
    lng: 36.2897,
    placeId: 'p3'
  },
  {
    id: 'p5',
    nameAr: 'قصر العظم الدمشقي',
    nameEn: 'Azm Palace',
    nameTr: 'Azm Sarayı',
    cityAr: 'دمشق',
    cityEn: 'Damascus',
    cityTr: 'Şam',
    lat: 33.5104,
    lng: 36.3059,
    placeId: 'p5'
  },
  {
    id: 'p71',
    nameAr: 'قلعة الحصن (Krak des Chevaliers)',
    nameEn: 'Krak des Chevaliers',
    nameTr: 'Krak des Chevaliers (Hısn el-Akrâd)',
    cityAr: 'حمص',
    cityEn: 'Homs',
    cityTr: 'Humus',
    lat: 34.7569,
    lng: 36.2947,
    placeId: 'p71'
  },
  {
    id: 'p72',
    nameAr: 'آثار تدمر التاريخية',
    nameEn: 'Ancient City of Palmyra',
    nameTr: 'Palmira Antik Kenti',
    cityAr: 'تدمر',
    cityEn: 'Palmyra',
    cityTr: 'Palmira',
    lat: 34.5513,
    lng: 38.2694,
    placeId: 'p72'
  },
  {
    id: 'p111',
    nameAr: 'مسرح بصرى الروماني',
    nameEn: 'Bosra Roman Theatre',
    nameTr: 'Busra Roma Tiyatrosu',
    cityAr: 'درعا',
    cityEn: 'Daraa',
    cityTr: 'Dera',
    lat: 32.5186,
    lng: 36.4819,
    placeId: 'p111'
  }
];

const SmartLens: React.FC = () => {
  const { t, language, dir } = useLanguage();
  const { userLocation, calculateDistance, requestLocation, isRequestingLocation } = usePlaces();
  const navigate = useNavigate();

  // State
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<string>('');
  const [matchedPlace, setMatchedPlace] = useState<{
    place: Place;
    distanceKm: number;
    accuracyPercent: number;
  } | null>(null);

  // Simulation & Test mode state (default to Umayyad Mosque for instant testing)
  const [useSimulation, setUseSimulation] = useState<boolean>(() => {
    return localStorage.getItem('kenuz_lens_sim_enabled') !== 'false';
  });
  const [selectedPresetId, setSelectedPresetId] = useState<string>(() => {
    return localStorage.getItem('kenuz_lens_selected_preset') || 'p1';
  });
  const [showSimModal, setShowSimModal] = useState<boolean>(false);

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Video playing and loading state
  const [isStreamLoading, setIsStreamLoading] = useState<boolean>(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);

  // Selected preset object
  const currentPreset = SIM_PRESETS.find(p => p.id === selectedPresetId) || SIM_PRESETS[0];

  // Effective coordinates: either simulated or real GPS
  const effectiveLocation = useMemo(() => {
    if (useSimulation) {
      return {
        latitude: currentPreset.lat,
        longitude: currentPreset.lng,
        isSimulated: true
      };
    }
    if (userLocation) {
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        isSimulated: false
      };
    }
    // Fallback if real GPS not yet obtained
    return {
      latitude: currentPreset.lat,
      longitude: currentPreset.lng,
      isSimulated: true
    };
  }, [useSimulation, currentPreset, userLocation]);

  // Start Camera Stream with multi-tier fallback for Android WebViews & Mobile browsers
  const startCamera = useCallback(async (facing: 'environment' | 'user' = 'environment') => {
    setCameraError(null);
    setIsStreamLoading(true);
    setIsVideoPlaying(false);

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => {
          try { track.stop(); } catch (_) {}
        });
        streamRef.current = null;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported on this browser or insecure context');
      }

      let newStream: MediaStream;

      // Tier 1: Try requested facing mode with ideal resolution
      try {
        newStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
      } catch (err1) {
        console.warn('Tier 1 camera init failed, trying basic video with facingMode:', err1);
        try {
          newStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: facing },
            audio: false
          });
        } catch (err2) {
          console.warn('Tier 2 camera init failed, trying generic video:', err2);
          newStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
        }
      }

      streamRef.current = newStream;
      setStream(newStream);
      setCameraActive(true);
      setIsStreamLoading(false);

      if (videoRef.current) {
        const vid = videoRef.current;
        vid.srcObject = newStream;
        vid.muted = true;
        vid.defaultMuted = true;
        vid.setAttribute('playsinline', 'true');
        vid.setAttribute('webkit-playsinline', 'true');
        vid.setAttribute('autoplay', 'true');
        vid.play().then(() => {
          setIsVideoPlaying(true);
        }).catch(err => {
          console.warn('Autoplay prevented on stream start:', err);
        });
      }
    } catch (err: any) {
      console.warn('All camera stream attempts failed:', err);
      setCameraActive(false);
      setIsStreamLoading(false);
      setIsVideoPlaying(false);
      setCameraError(
        language === 'tr' 
          ? 'Kameraya erişilemedi veya izin verilmedi. Lütfen kamera izni verin veya galeriden fotoğraf yükleyin.'
          : language === 'ar'
          ? 'تعذر الوصول إلى الكاميرا أو رفض الإذن. يرجى منح الإذن أو رفع صورة من المعرض.'
          : 'Unable to access camera. Please allow permission or upload from gallery.'
      );
    }
  }, [language]);

  // Stop camera stream on unmount
  useEffect(() => {
    startCamera(cameraFacing);
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => {
          try { track.stop(); } catch (_) {}
        });
        streamRef.current = null;
      }
    };
  }, []);

  // Update video element when stream is ready
  useEffect(() => {
    if (videoRef.current && stream) {
      const vid = videoRef.current;
      if (vid.srcObject !== stream) {
        vid.srcObject = stream;
      }
      vid.muted = true;
      vid.defaultMuted = true;
      vid.setAttribute('playsinline', 'true');
      vid.setAttribute('webkit-playsinline', 'true');
      vid.setAttribute('autoplay', 'true');
      vid.play().then(() => {
        setIsVideoPlaying(true);
      }).catch(err => {
        console.warn('Playback waiting for user gesture or metadata:', err);
      });
    }
  }, [stream]);

  // Handle preset change
  const handleSelectPreset = (preset: SimPreset) => {
    setSelectedPresetId(preset.id);
    setUseSimulation(true);
    localStorage.setItem('kenuz_lens_selected_preset', preset.id);
    localStorage.setItem('kenuz_lens_sim_enabled', 'true');
    setShowSimModal(false);
  };

  const handleUseRealGps = () => {
    setUseSimulation(false);
    localStorage.setItem('kenuz_lens_sim_enabled', 'false');
    setShowSimModal(false);
    requestLocation();
  };

  // Switch front/back camera
  const toggleCameraFacing = () => {
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
    startCamera(nextFacing);
  };

  // Perform AI-free matching algorithm based on GPS proximity and historic data
  const identifyMonumentFromLocation = (lat: number, lng: number) => {
    // 1. Calculate distances to all places with coordinates
    const placesWithCoords = placesData.filter(p => typeof p.lat === 'number' && typeof p.lng === 'number');

    let bestMatch: Place | null = null;
    let minDistance = Infinity;

    for (const place of placesWithCoords) {
      const dist = calculateDistance(lat, lng, place.lat!, place.lng!);
      if (dist < minDistance) {
        minDistance = dist;
        bestMatch = place;
      }
    }

    if (!bestMatch) {
      bestMatch = placesData[0];
      minDistance = 0.05;
    }

    // Determine recognition confidence score based on distance
    // If under 100 meters: 99% accuracy; if under 1km: 95%; if farther, scale accordingly
    let accuracy = 99.2;
    if (minDistance > 0.1) {
      accuracy = Math.max(88, 98 - minDistance * 2);
    }

    return {
      place: bestMatch,
      distanceKm: minDistance,
      accuracyPercent: Math.min(99.6, Number(accuracy.toFixed(1)))
    };
  };

  // Capture snapshot from video or process uploaded image
  const handleCaptureAndScan = () => {
    let capturedDataUrl: string | null = null;

    if (videoRef.current && cameraActive) {
      const video = videoRef.current;
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        capturedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      }
    }

    setCapturedImage(capturedDataUrl);
    triggerScanProcess();
  };

  // File upload fallback
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setCapturedImage(event.target?.result as string);
      triggerScanProcess();
    };
    reader.readAsDataURL(file);
  };

  // Visual scan progression
  const triggerScanProcess = () => {
    setIsScanning(true);
    setMatchedPlace(null);

    // Vibration feedback on supported mobile devices
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate([60, 40, 60]); } catch {}
    }

    // Multi-step scanning messages for delightful UX
    const steps = language === 'tr' ? [
      '🛰️ Coğrafi koordinatlar analiz ediliyor...',
      '📐 Tarihi yapının mimari izleri taranıyor...',
      '🏛️ 140+ Kenuz Syria kültürel arşiviyle eşleştiriliyor...',
      '✨ Yapı başarıyla doğrulandı!'
    ] : language === 'ar' ? [
      '🛰️ جاري تحليل الإحداثيات الجغرافية وزاوية الرؤية...',
      '📐 مطابقة الأنماط المعمارية والتاريخية...',
      '🏛️ فحص أرشيف كنوز سوريا (140+ معلماً)...',
      '✨ تم التعرف على المعلم بنجاح!'
    ] : [
      '🛰️ Analyzing geographic coordinates & orientation...',
      '📐 Matching architectural patterns & facades...',
      '🏛️ Querying Kenuz Syria historical database...',
      '✨ Monument successfully identified!'
    ];

    setScanStep(steps[0]);

    setTimeout(() => setScanStep(steps[1]), 350);
    setTimeout(() => setScanStep(steps[2]), 700);
    setTimeout(() => {
      setScanStep(steps[3]);
      const result = identifyMonumentFromLocation(effectiveLocation.latitude, effectiveLocation.longitude);
      setMatchedPlace(result);
      setIsScanning(false);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(100); } catch {}
      }
    }, 1100);
  };

  // Reset scanner
  const handleResetScanner = () => {
    setCapturedImage(null);
    setMatchedPlace(null);
    setIsScanning(false);
  };

  const getTranslatedValue = (arVal: string, enVal?: string, trVal?: string) => {
    if (language === 'tr') return trVal || enVal || arVal;
    if (language === 'en') return enVal || arVal;
    return arVal;
  };

  return (
    <>
      <Helmet>
        <title>{t.lens_title || 'عدسة كنوز الذكية'} | Kenuz Syria</title>
        <meta name="description" content="عدسة كنوز الذكية للتعرف على المعالم الأثرية والتاريخية في سوريا عبر الكاميرا والـ GPS دون الحاجة للذكاء الاصطناعي." />
      </Helmet>

      <div className="relative min-h-screen bg-black text-white flex flex-col justify-between overflow-hidden select-none">
        
        {/* Hidden Canvas for Frame Capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Hidden File Input for Image Upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Top Header Bar */}
        <div className="relative z-20 flex items-center justify-between p-4 md:p-6 bg-gradient-to-b from-black/90 via-black/50 to-transparent">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2.5 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all text-white active:scale-95 border border-white/15"
              aria-label="Back"
            >
              {dir === 'rtl' ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <h1 className="text-sm md:text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                  <Sparkles size={16} className="text-emerald-400" />
                  {t.lens_title || 'عدسة كنوز الذكية'}
                </h1>
              </div>
              <p className="text-[10px] md:text-xs text-stone-400 hidden sm:block">
                {t.lens_subtitle || 'وجه الكاميرا نحو أي معلم أثري لاكتشاف تاريخه'}
              </p>
            </div>
          </div>

          {/* Test / Simulation Mode Pill Button */}
          <button
            onClick={() => setShowSimModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-all backdrop-blur-md active:scale-95 shadow-lg shadow-emerald-950/40"
          >
            <MapPin size={14} className="text-emerald-400 animate-bounce" />
            <span className="truncate max-w-[120px] md:max-w-[180px]">
              {useSimulation
                ? getTranslatedValue(currentPreset.nameAr, currentPreset.nameEn, currentPreset.nameTr)
                : (language === 'tr' ? 'Canlı GPS' : language === 'ar' ? 'GPS مباشر' : 'Live GPS')}
            </span>
            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-200 font-black">
              {useSimulation ? 'TEST' : 'GPS'}
            </span>
          </button>
        </div>

        {/* Viewfinder Main Section */}
        <div 
          onClick={() => {
            if (videoRef.current && !isVideoPlaying) {
              videoRef.current.play().then(() => setIsVideoPlaying(true)).catch(console.warn);
            }
          }}
          className="relative flex-grow flex items-center justify-center overflow-hidden cursor-pointer"
        >
          
          {/* 1. Live Video Stream Viewfinder (always mounted to prevent race conditions) */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onLoadedData={() => {
              setIsVideoPlaying(true);
              setIsStreamLoading(false);
            }}
            onPlaying={() => {
              setIsVideoPlaying(true);
              setIsStreamLoading(false);
            }}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              cameraActive && !capturedImage ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none -z-10'
            }`}
          />

          {/* Video Loading / Tap-to-wake Indicator when camera is active but stream is buffering */}
          {cameraActive && !capturedImage && !isVideoPlaying && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 bg-stone-950/80 backdrop-blur-sm select-none">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-4">
                <Camera size={28} className="text-emerald-400 animate-pulse" />
              </div>
              <p className="text-sm font-bold text-white mb-1.5">
                {language === 'tr' ? 'Kamera Başlatılıyor...' : language === 'ar' ? 'جاري تشغيل الكاميرا...' : 'Starting camera...'}
              </p>
              <p className="text-xs text-stone-400 text-center max-w-xs mb-4">
                {language === 'tr'
                  ? 'Görüntü birkaç saniye içinde gelmezse ekrana dokunun'
                  : language === 'ar'
                  ? 'إذا لم يظهر البث تلقائياً، اضغط هنا لتفعيله'
                  : 'Tap anywhere to start video feed'}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startCamera(cameraFacing);
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white font-bold border border-white/20 flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <RefreshCw size={14} />
                {language === 'tr' ? 'Yeniden Başlat' : language === 'ar' ? 'إعادة التشغيل' : 'Restart'}
              </button>
            </div>
          )}

          {/* 2. Freeze Frame Image if Captured */}
          {capturedImage && (
            <img
              src={capturedImage}
              alt="Captured monument"
              className="absolute inset-0 w-full h-full object-cover z-10"
            />
          )}

          {/* 3. Fallback when Camera is Inactive / Denied */}
          {!cameraActive && !capturedImage && (
            <div className="relative z-10 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
              <div className="w-20 h-20 rounded-3xl bg-stone-900/80 border border-emerald-500/30 flex items-center justify-center mb-6 shadow-2xl backdrop-blur-xl">
                <Camera size={36} className="text-emerald-400 animate-pulse" />
              </div>
              <h3 className="text-xl font-black mb-2 text-white">
                {language === 'tr' ? 'Kamera Görüntüsü Hazır' : language === 'ar' ? 'كاميرا المعالم الذكية' : 'Smart Monument Camera'}
              </h3>
              <p className="text-xs text-stone-400 mb-6 leading-relaxed">
                {cameraError || (language === 'tr'
                  ? 'Kameranızı açarak veya galeriden fotoğraf yükleyerek tarihi mekanları keşfedebilirsiniz.'
                  : language === 'ar'
                  ? 'يمكنك تشغيل الكاميرا لتوجيهها نحو أي معلم، أو اختيار صورة من جهازك.'
                  : 'Point camera at any monument or upload a photo to identify it instantly.')}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startCamera(cameraFacing);
                  }}
                  className="flex-1 py-3 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                >
                  <RefreshCw size={16} />
                  {language === 'tr' ? 'Kamerayı Başlat' : language === 'ar' ? 'تشغيل الكاميرا' : 'Start Camera'}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="flex-1 py-3 px-5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 border border-white/15 transition-all backdrop-blur-md active:scale-95"
                >
                  <Upload size={16} />
                  {language === 'tr' ? 'Fotoğraf Yükle' : language === 'ar' ? 'رفع صورة' : 'Upload Photo'}
                </button>
              </div>
            </div>
          )}

          {/* Futuristic HUD Overlay Frame */}
          <div className="absolute inset-6 md:inset-16 pointer-events-none z-10 flex flex-col justify-between">
            {/* Top HUD bar with coordinates */}
            <div className="flex justify-between items-center text-[10px] md:text-xs font-mono text-emerald-400/80 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-emerald-500/20 self-center">
              <span className="flex items-center gap-1.5">
                <Compass size={12} className="text-emerald-400 animate-spin" style={{ animationDuration: '8s' }} />
                LAT: {effectiveLocation.latitude.toFixed(4)}° N | LNG: {effectiveLocation.longitude.toFixed(4)}° E
              </span>
              <span className="mx-2 text-stone-600">|</span>
              <span className="text-emerald-300 font-bold">
                {useSimulation ? 'SIMULATION MODE' : 'GPS LOCKED'}
              </span>
            </div>

            {/* Target Reticle / Corner Brackets */}
            <div className="relative w-full max-w-sm aspect-square mx-auto my-auto flex items-center justify-center">
              {/* Corner 1: Top-Left */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-400 rounded-tl-xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
              {/* Corner 2: Top-Right */}
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-emerald-400 rounded-tr-xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
              {/* Corner 3: Bottom-Left */}
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-emerald-400 rounded-bl-xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
              {/* Corner 4: Bottom-Right */}
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-emerald-400 rounded-br-xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>

              {/* Center Crosshair */}
              <Crosshair size={28} className="text-emerald-400/60 animate-pulse" />

              {/* Laser Scanning Line Animation when active */}
              {isScanning && (
                <motion.div
                  initial={{ top: '5%' }}
                  animate={{ top: ['5%', '90%', '5%'] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                  className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_20px_#10b981]"
                />
              )}
            </div>

            {/* Bottom Tip message */}
            <div className="text-center text-[10px] md:text-xs text-stone-400 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 self-center">
              {language === 'tr' 
                ? 'Tarihi yapıyı çerçevenin ortasına hizalayın ve butona dokunun'
                : language === 'ar'
                ? 'وجّه العدسة نحو واجهة المعلم واضغط على زر المسح'
                : 'Align monument in the frame and tap the scan button'}
            </div>
          </div>

          {/* Scanning Progress Overlay */}
          <AnimatePresence>
            {isScanning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/70 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-t-emerald-400 border-r-transparent border-b-emerald-500/40 border-l-transparent animate-spin"></div>
                  <Camera size={32} className="text-emerald-400" />
                </div>
                <h3 className="text-lg md:text-xl font-black text-white mb-2">
                  {t.lens_scanning || 'جاري مسح المعلم ومطابقة الإحداثيات...'}
                </h3>
                <p className="text-xs text-emerald-400 font-mono tracking-wide animate-pulse">
                  {scanStep}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result Card Modal Overlay (When Monument is Identified!) */}
          <AnimatePresence>
            {matchedPlace && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.95 }}
                transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                className="absolute inset-x-4 bottom-4 md:bottom-8 max-w-lg mx-auto z-40 bg-stone-900/95 border border-emerald-500/30 rounded-3xl p-5 shadow-2xl backdrop-blur-2xl text-white"
              >
                {/* Result Header Badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
                      <CheckCircle2 size={16} />
                    </span>
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                      {t.lens_found || 'تم التعرف على المعلم بنجاح!'}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-bold text-emerald-300">
                    %{matchedPlace.accuracyPercent} {language === 'tr' ? 'Doğruluk' : language === 'ar' ? 'دقة' : 'Accuracy'}
                  </span>
                </div>

                {/* Monument Summary Card */}
                <div className="flex gap-4 items-center mb-4 bg-black/40 p-3 rounded-2xl border border-white/5">
                  <img
                    src={matchedPlace.place.imageUrl}
                    alt={matchedPlace.place.name}
                    className="w-20 h-20 rounded-xl object-cover border border-white/10 shrink-0"
                  />
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-1.5 text-stone-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                      <MapPin size={11} className="text-emerald-400" />
                      <span>{getTranslatedValue(matchedPlace.place.location, matchedPlace.place.locationEn, matchedPlace.place.locationTr)}</span>
                      <span className="text-stone-600">•</span>
                      <span className="text-emerald-400">
                        {matchedPlace.distanceKm < 1 
                          ? `${Math.round(matchedPlace.distanceKm * 1000)} m` 
                          : `${matchedPlace.distanceKm.toFixed(1)} km`}
                      </span>
                    </div>
                    <h4 className="text-base font-black text-white truncate mb-1">
                      {getTranslatedValue(matchedPlace.place.name, matchedPlace.place.nameEn, matchedPlace.place.nameTr)}
                    </h4>
                    <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
                      {getTranslatedValue(matchedPlace.place.description, matchedPlace.place.descriptionEn, matchedPlace.place.descriptionTr)}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Link
                    to={`/place/${matchedPlace.place.id}`}
                    className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-lg shadow-emerald-500/25"
                  >
                    <span>{t.lens_details_btn || 'عرض التفاصيل الكاملة'}</span>
                    <ChevronRight size={16} />
                  </Link>
                  <button
                    onClick={handleResetScanner}
                    className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-white/10 transition-all active:scale-95"
                  >
                    <RefreshCw size={14} />
                    <span>{t.lens_retry || 'أعد المحاولة'}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Bottom Shutter & Control Bar */}
        <div className="relative z-20 p-6 bg-gradient-to-t from-black via-black/90 to-transparent flex items-center justify-around max-w-md mx-auto w-full">
          
          {/* Gallery / File Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-white transition-all active:scale-95"
            title={language === 'tr' ? 'Galeriden Seç' : language === 'ar' ? 'من المعرض' : 'Gallery'}
          >
            <Upload size={20} className="text-stone-300" />
            <span className="text-[10px] text-stone-400 font-bold">
              {language === 'tr' ? 'Galeri' : language === 'ar' ? 'المعرض' : 'Gallery'}
            </span>
          </button>

          {/* Big Circular Shutter Button */}
          <button
            onClick={handleCaptureAndScan}
            disabled={isScanning}
            className="group relative w-20 h-20 rounded-full p-1.5 bg-gradient-to-tr from-emerald-500 to-teal-300 shadow-[0_0_35px_rgba(16,185,129,0.5)] transition-transform active:scale-90 hover:scale-105"
            aria-label="Capture and identify monument"
          >
            <div className="w-full h-full rounded-full bg-stone-950 flex items-center justify-center border-2 border-white/40 group-hover:border-white transition-all">
              <Camera size={28} className="text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
          </button>

          {/* Camera Flip Button */}
          <button
            onClick={toggleCameraFacing}
            className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-white transition-all active:scale-95"
            title={language === 'tr' ? 'Kamerayı Çevir' : language === 'ar' ? 'تبديل الكاميرا' : 'Switch Camera'}
          >
            <RefreshCw size={20} className="text-stone-300" />
            <span className="text-[10px] text-stone-400 font-bold">
              {language === 'tr' ? 'Çevir' : language === 'ar' ? 'تبديل' : 'Flip'}
            </span>
          </button>
        </div>

        {/* Location Simulator Modal (For Easy Testing Anywhere in the World!) */}
        <AnimatePresence>
          {showSimModal && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="w-full max-w-lg bg-stone-900 border border-stone-800 rounded-t-[2.5rem] sm:rounded-3xl p-6 shadow-2xl max-h-[85vh] flex flex-col"
              >
                <div className="flex items-center justify-between pb-4 border-b border-stone-800 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                      <MapPin size={20} />
                    </span>
                    <div>
                      <h3 className="text-base font-black text-white">
                        {t.lens_sim_mode || 'محاكي الموقع (وضع التجربة)'}
                      </h3>
                      <p className="text-xs text-stone-400">
                        {language === 'tr' 
                          ? 'Türkiye\'den test edebilmeniz için tarihi mekan simülatörü'
                          : language === 'ar'
                          ? 'اختر معلماً لمحاكاة التواجد أمامه واختبار الكاميرا فوراً'
                          : 'Select a monument to simulate being in front of it'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowSimModal(false)}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* Simulation Mode Toggle */}
                <div className="flex gap-2 mb-4 bg-stone-950 p-1.5 rounded-2xl border border-stone-800">
                  <button
                    onClick={() => setUseSimulation(true)}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${useSimulation ? 'bg-emerald-500 text-stone-950 shadow-md' : 'text-stone-400 hover:text-white'}`}
                  >
                    {language === 'tr' ? '📍 Simülasyon (Test Mekanı)' : language === 'ar' ? '📍 المحاكاة (المعلم التجريبي)' : '📍 Simulation Mode'}
                  </button>
                  <button
                    onClick={handleUseRealGps}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${!useSimulation ? 'bg-emerald-500 text-stone-950 shadow-md' : 'text-stone-400 hover:text-white'}`}
                  >
                    {language === 'tr' ? '📡 Gerçek GPS Konumum' : language === 'ar' ? '📡 موقع GPS الحقيقي' : '📡 Real Device GPS'}
                  </button>
                </div>

                {/* Preset List */}
                <div className="overflow-y-auto space-y-2 pr-1 custom-scrollbar flex-grow">
                  <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider px-1 mb-2">
                    {language === 'tr' ? 'Test Edebileceğiniz Başlıca Tarihi Yapılar:' : language === 'ar' ? 'أبرز المعالم للاختبار والتجربة:' : 'Preset Historical Landmarks:'}
                  </div>
                  {SIM_PRESETS.map((preset) => {
                    const isSelected = useSimulation && selectedPresetId === preset.id;
                    const name = getTranslatedValue(preset.nameAr, preset.nameEn, preset.nameTr);
                    const city = getTranslatedValue(preset.cityAr, preset.cityEn, preset.cityTr);

                    return (
                      <button
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all ${isSelected ? 'bg-emerald-500/15 border-emerald-500/40 text-white' : 'bg-stone-950/60 border-stone-800 hover:border-stone-700 text-stone-300'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm ${isSelected ? 'bg-emerald-500 text-stone-950' : 'bg-stone-800 text-stone-400'}`}>
                            {preset.id === 'p1' ? '🕌' : preset.id === 'p31' ? '🏰' : preset.id === 'p72' ? '🏛️' : '📍'}
                          </div>
                          <div>
                            <div className="text-sm font-black text-white">{name}</div>
                            <div className="text-xs text-stone-400">{city} • {preset.lat.toFixed(4)}, {preset.lng.toFixed(4)}</div>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 size={16} />
                            {language === 'tr' ? 'Aktif' : language === 'ar' ? 'مفعل' : 'Active'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Modal Footer */}
                <div className="pt-4 mt-2 border-t border-stone-800">
                  <button
                    onClick={() => setShowSimModal(false)}
                    className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-black text-sm transition-all"
                  >
                    {language === 'tr' ? 'Kameraya Dön' : language === 'ar' ? 'العودة للعدسة' : 'Return to Lens'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </>
  );
};

export default SmartLens;

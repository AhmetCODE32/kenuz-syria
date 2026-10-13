import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Mail, Camera, Save, ArrowLeft, Star, Award, Trophy, Medal, LogOut, PieChart, Settings, Navigation, MessageSquare, ShieldCheck, Database, Loader2, Eye } from 'lucide-react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Review } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTravelStats } from '../hooks/useTravelStats';
import { usePlaces } from '../contexts/PlacesContext';
import { placesData } from '../data/placesData';

type TabType = 'journey' | 'reviews' | 'settings';

const Profile: React.FC = () => {
   const { user, updateProfile, logout } = useAuth();
   const { t, language, dir } = useLanguage();
   const navigate = useNavigate();
   
   const [activeTab, setActiveTab] = useState<TabType>('journey');

   const [formData, setFormData] = useState({
      name: '',
      bio: '',
      location: '',
   });
   const [isSaving, setIsSaving] = useState(false);
   const { stats, totalViews, getPersona } = useTravelStats();
   const { stats: globalStats, getPlaceViewCount } = usePlaces();

   const topViewedPlaces = React.useMemo(() => {
      return [...placesData]
         .map(p => ({
            ...p,
            totalViews: getPlaceViewCount(p.id, p.viewCount)
         }))
         .sort((a, b) => b.totalViews - a.totalViews)
         .slice(0, 8);
   }, [globalStats, getPlaceViewCount]);
   
   const [userReviews, setUserReviews] = useState<Review[]>([]);
   const [reviewsLoading, setReviewsLoading] = useState(false);
    
   const [syncState, setSyncState] = useState<{
      restaurants: 'idle' | 'loading' | 'success';
      places: 'idle' | 'loading' | 'success';
      gastronomy: 'idle' | 'loading' | 'success';
   }>({
      restaurants: 'idle',
      places: 'idle',
      gastronomy: 'idle'
   });

   useEffect(() => {
      if (!user) {
         navigate('/');
         return;
      }
      setFormData({
         name: user.name,
         bio: user.bio || '',
         location: user.location || '',
      });

      const fetchUserReviews = async () => {
         setReviewsLoading(true);
         try {
            const q = query(
               collection(db, 'reviews'),
               where('userId', '==', user.id),
               orderBy('createdAt', 'desc')
            );
            const querySnapshot = await getDocs(q);
            const fetched: Review[] = [];
            querySnapshot.forEach((doc) => {
               fetched.push({ id: doc.id, ...doc.data() } as Review);
            });
            setUserReviews(fetched);
         } catch (error) {
            console.error("Error fetching user reviews:", error);
         } finally {
            setReviewsLoading(false);
         }
      };

      fetchUserReviews();
   }, [user, navigate]);

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      updateProfile(formData);
      setIsSaving(false);
   };

   if (!user) return null;

   const favoritePlaces = user?.favorites || [];
   const restaurantCount = favoritePlaces.filter(id => id.startsWith('r')).length;
   const historyCount = favoritePlaces.filter(id => !id.startsWith('r')).length;

   const hasHistoryBadge = historyCount >= 3;
   const hasFoodBadge = restaurantCount >= 2;
   const hasTravelerBadge = favoritePlaces.length >= 5;

   // Cover Image based on persona or default
   const coverImage = 'https://images.unsplash.com/photo-1545129139-1beb780cf337?q=80&w=1600';

   return (
      <div className={`min-h-screen bg-stone-50 dark:bg-stone-950 pb-20 ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
         <Helmet>
            <title>{user.name} | Kenuz Syria</title>
         </Helmet>

         {/* 1. Hero Cover Area */}
         <div className="relative h-64 md:h-80 w-full bg-stone-900 z-0">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${coverImage}')` }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-stone-900/60 via-transparent to-stone-50 dark:to-stone-950"></div>
            
            <div className="absolute top-0 left-0 right-0 p-6 pt-12 flex justify-between items-start z-20">
               <button 
                  onClick={() => navigate(-1)}
                  className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20 shadow-lg text-white transition-all"
               >
                  <ArrowLeft size={24} className={dir === 'rtl' ? 'rotate-180' : ''} />
               </button>
               
               <button 
                  onClick={async () => {
                     await logout();
                     navigate('/');
                  }}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/40 backdrop-blur-xl rounded-full flex items-center gap-2 border border-red-500/30 shadow-lg text-white transition-all text-sm font-bold"
               >
                  <LogOut size={16} />
                  <span className="hidden md:inline">{(t as any).logout || 'Logout'}</span>
               </button>
            </div>
         </div>

         {/* 2. Profile Info (Overlapping Cover) */}
         <div className="relative z-10 max-w-4xl mx-auto px-4 -mt-24 mb-8">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
               <div className="relative group">
                  <div className="w-40 h-40 rounded-full border-4 border-stone-50 dark:border-stone-950 shadow-2xl overflow-hidden relative bg-stone-200 dark:bg-stone-800 flex-shrink-0">
                     <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm">
                        <Camera className="text-white" size={32} />
                     </div>
                  </div>
                  {/* Persona Glow Dot */}
                  <div className="absolute bottom-2 right-2 w-8 h-8 bg-emerald-500 rounded-full border-4 border-stone-50 dark:border-stone-950 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)]">
                     <ShieldCheck size={14} className="text-white" />
                  </div>
               </div>

               <div className={`flex-1 ${dir === 'rtl' ? 'md:text-right' : 'md:text-left'}`}>
                  <h1 className="text-4xl font-black text-stone-900 dark:text-white mb-2">{user.name}</h1>
                  <div className={`flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-bold text-stone-600 dark:text-stone-400`}>
                     <div className="flex items-center gap-1.5">
                        <Mail size={16} className="text-emerald-500" />
                        {user.email}
                     </div>
                     {user.location && (
                        <div className="flex items-center gap-1.5">
                           <MapPin size={16} className="text-emerald-500" />
                           {user.location}
                        </div>
                     )}
                  </div>
               </div>

               {/* Quick Favorites Action */}
               <button
                  onClick={() => navigate('/favorites')}
                  className="hidden md:flex items-center gap-3 bg-white dark:bg-stone-900 px-6 py-4 rounded-[2rem] shadow-xl border border-stone-100 dark:border-stone-800 hover:border-orange-500/50 hover:shadow-orange-500/10 transition-all group"
               >
                  <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                     <Star size={18} className="fill-orange-500 text-orange-500" />
                  </div>
                  <div className="flex flex-col items-start">
                     <span className="text-[10px] font-black uppercase text-stone-400 tracking-wider">{(t as any).favorites || 'Favorites'}</span>
                     <span className="text-base font-black text-stone-900 dark:text-white">{user.favorites?.length || 0} Places</span>
                  </div>
               </button>
            </div>
            
            {user.bio && (
               <div className="mt-8 max-w-2xl mx-auto md:mx-0 bg-white/50 dark:bg-stone-900/50 backdrop-blur-md rounded-2xl p-4 border border-stone-200/50 dark:border-stone-800/50">
                  <p className="text-stone-600 dark:text-stone-300 font-medium italic text-center md:text-left">"{user.bio}"</p>
               </div>
            )}
         </div>

         {/* 3. Tab Navigation */}
         <div className="max-w-4xl mx-auto px-4 mb-8">
            <div className="flex items-center bg-stone-200/50 dark:bg-stone-900/50 p-1.5 rounded-full backdrop-blur-xl border border-stone-200 dark:border-stone-800">
               <button 
                  onClick={() => setActiveTab('journey')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-black transition-all ${activeTab === 'journey' ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-lg' : 'text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200'}`}
               >
                  <Navigation size={18} />
                  <span className="hidden sm:inline">{language === 'ar' ? 'رحلتي' : language === 'tr' ? 'Yolculuğum' : 'My Journey'}</span>
               </button>
               <button 
                  onClick={() => setActiveTab('reviews')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-black transition-all ${activeTab === 'reviews' ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-lg' : 'text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200'}`}
               >
                  <MessageSquare size={18} />
                  <span className="hidden sm:inline">{(t as any).my_reviews || 'My Reviews'}</span>
               </button>
               <button 
                  onClick={() => setActiveTab('settings')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-black transition-all ${activeTab === 'settings' ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-lg' : 'text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200'}`}
               >
                  <Settings size={18} />
                  <span className="hidden sm:inline">{t.edit_profile || 'Settings'}</span>
               </button>
            </div>
         </div>

         {/* 4. Tab Content */}
         <div className="max-w-4xl mx-auto px-4">
            <AnimatePresence mode="wait">
               
               {/* TAB: JOURNEY */}
               {activeTab === 'journey' && (
                  <motion.div
                     key="journey"
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -20 }}
                     transition={{ duration: 0.3 }}
                     className="space-y-8"
                  >
                     {/* Mobile Favorites (only shows on mobile since desktop is in header) */}
                     <button
                        onClick={() => navigate('/favorites')}
                        className="md:hidden w-full bg-white dark:bg-stone-900 rounded-[2rem] p-6 shadow-xl border border-stone-100 dark:border-stone-800 flex items-center justify-between"
                     >
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center">
                              <Star size={24} className="fill-orange-500 text-orange-500" />
                           </div>
                           <h2 className="text-xl font-black text-stone-900 dark:text-white">
                              {t.favorites}
                           </h2>
                        </div>
                        <div className="flex items-center gap-3">
                           {user.favorites && user.favorites.length > 0 && (
                              <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                 {user.favorites.length}
                              </span>
                           )}
                           <ArrowLeft size={20} className={`text-stone-400 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
                        </div>
                     </button>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Analytics */}
                        <div className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 shadow-xl border border-stone-100 dark:border-stone-800">
                           <div className="flex items-center gap-3 mb-6">
                              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center">
                                 <PieChart size={24} className="text-emerald-600 dark:text-emerald-400" />
                              </div>
                              <div>
                                 <p className="text-[10px] font-black uppercase text-stone-400 tracking-widest">{language === 'ar' ? 'تحليل السفر الخاص بك' : (language === 'tr' ? 'Gezgin Analizin' : 'Travel Analytics')}</p>
                                 <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{getPersona(language)}</h3>
                              </div>
                           </div>

                           {totalViews === 0 ? (
                              <div className="bg-stone-50 dark:bg-stone-800/50 p-6 rounded-3xl text-center border border-dashed border-stone-200 dark:border-stone-700">
                                 <p className="text-stone-500 dark:text-stone-400 font-medium">
                                    {language === 'ar' ? 'قم بزيارة بعض الأماكن لترى إحصائياتك!' : (language === 'tr' ? 'İstatistiklerini görmek için bazı mekanları ziyaret et!' : 'Visit some places to see your stats!')}
                                 </p>
                              </div>
                           ) : (
                              <div className="space-y-5">
                                 {Object.entries(stats)
                                    .filter(([_, val]) => val > 0)
                                    .sort((a, b) => b[1] - a[1])
                                    .map(([category, count]) => {
                                       const percentage = Math.round((count / totalViews) * 100);
                                       return (
                                          <div key={category} className="group">
                                             <div className="flex justify-between items-end mb-2">
                                                <span className="font-bold text-stone-700 dark:text-stone-300 text-sm">
                                                   {category === 'Religious' && (language === 'ar' ? 'ديني' : language === 'tr' ? 'Dini' : 'Religious')}
                                                   {category === 'History' && (language === 'ar' ? 'تاريخي' : language === 'tr' ? 'Tarih' : 'History')}
                                                   {category === 'Nature' && (language === 'ar' ? 'طبيعة' : language === 'tr' ? 'Doğa' : 'Nature')}
                                                   {category === 'Fortress' && (language === 'ar' ? 'قلاع' : language === 'tr' ? 'Kale' : 'Fortress')}
                                                   {category === 'City' && (language === 'ar' ? 'مدينة' : language === 'tr' ? 'Şehir' : 'City')}
                                                   {category === 'Museum' && (language === 'ar' ? 'متحف' : language === 'tr' ? 'المتحف' : 'Museum')}
                                                   {category === 'Restaurant' && (language === 'ar' ? 'مطعم' : language === 'tr' ? 'Restoran' : 'Restaurant')}
                                                </span>
                                                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">{percentage}%</span>
                                             </div>
                                             <div className="h-2 w-full bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                                                <div 
                                                   className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full"
                                                   style={{ width: `${percentage}%` }}
                                                />
                                             </div>
                                          </div>
                                       );
                                    })}
                              </div>
                           )}
                        </div>

                        {/* Badges */}
                        <div className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 shadow-xl border border-stone-100 dark:border-stone-800">
                           <div className="flex items-center gap-3 mb-6">
                              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center">
                                 <Award size={24} className="text-amber-600 dark:text-amber-400" />
                              </div>
                              <div>
                                 <p className="text-[10px] font-black uppercase text-stone-400 tracking-widest">{language === 'ar' ? 'إنجازات' : (language === 'tr' ? 'Başarımlar' : 'Achievements')}</p>
                                 <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400">{language === 'ar' ? 'شاراتي' : (language === 'tr' ? 'Şereflerim' : 'My Badges')}</h3>
                              </div>
                           </div>

                           <div className="grid grid-cols-1 gap-4">
                              <div className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${hasHistoryBadge ? 'border-amber-500/30 bg-amber-50/50 dark:bg-amber-900/10 shadow-[0_0_15px_rgba(245,158,11,0.15)]' : 'border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/30 grayscale opacity-60'}`}>
                                 <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${hasHistoryBadge ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-lg shadow-amber-500/40' : 'bg-stone-200 dark:bg-stone-700 text-stone-400'}`}>
                                    <Trophy size={28} />
                                 </div>
                                 <div>
                                    <h3 className={`font-black text-base ${hasHistoryBadge ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500'}`}>{language === 'ar' ? 'دودة التاريخ' : (language === 'tr' ? 'Tarih Kurdu' : 'History Buff')}</h3>
                                    <p className="text-xs font-bold text-stone-400">{language === 'ar' ? '3 أماكن تاريخية' : (language === 'tr' ? '3 Tarihi Yer' : '3 Historic Places')}</p>
                                 </div>
                              </div>

                              <div className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${hasFoodBadge ? 'border-orange-500/30 bg-orange-50/50 dark:bg-orange-900/10 shadow-[0_0_15px_rgba(249,115,22,0.15)]' : 'border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/30 grayscale opacity-60'}`}>
                                 <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${hasFoodBadge ? 'bg-gradient-to-br from-orange-300 to-orange-500 text-white shadow-lg shadow-orange-500/40' : 'bg-stone-200 dark:bg-stone-700 text-stone-400'}`}>
                                    <Medal size={28} />
                                 </div>
                                 <div>
                                    <h3 className={`font-black text-base ${hasFoodBadge ? 'text-orange-700 dark:text-orange-400' : 'text-stone-500'}`}>{language === 'ar' ? 'ذواق' : (language === 'tr' ? 'Gurme' : 'Foodie')}</h3>
                                    <p className="text-xs font-bold text-stone-400">{language === 'ar' ? '2 مطاعم' : (language === 'tr' ? '2 Restoran' : '2 Restaurants')}</p>
                                 </div>
                              </div>

                              <div className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${hasTravelerBadge ? 'border-blue-500/30 bg-blue-50/50 dark:bg-blue-900/10 shadow-[0_0_15px_rgba(59,130,246,0.15)]' : 'border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/30 grayscale opacity-60'}`}>
                                 <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${hasTravelerBadge ? 'bg-gradient-to-br from-blue-300 to-blue-500 text-white shadow-lg shadow-blue-500/40' : 'bg-stone-200 dark:bg-stone-700 text-stone-400'}`}>
                                    <Star size={28} />
                                 </div>
                                 <div>
                                    <h3 className={`font-black text-base ${hasTravelerBadge ? 'text-blue-700 dark:text-blue-400' : 'text-stone-500'}`}>{language === 'ar' ? 'رحالة' : (language === 'tr' ? 'Sıkı Gezgin' : 'Avid Traveler')}</h3>
                                    <p className="text-xs font-bold text-stone-400">{language === 'ar' ? '5 أماكن مفضلة' : (language === 'tr' ? '5 Favori Mekan' : '5 Favorite Places')}</p>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>

                     {/* Top Viewed Landmarks (Global Stats) */}
                     <div className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 shadow-xl border border-stone-100 dark:border-stone-800">
                        <div className="flex items-center justify-between mb-6">
                           <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center">
                                 <Eye size={24} className="text-amber-600 dark:text-amber-400" />
                              </div>
                              <div>
                                 <p className="text-[10px] font-black uppercase text-stone-400 tracking-widest">
                                    {language === 'ar' ? 'إحصائيات المعالم' : language === 'tr' ? 'Mekan İstatistikleri' : 'Landmark Analytics'}
                                 </p>
                                 <h3 className="text-2xl font-black text-stone-900 dark:text-white">
                                    {language === 'ar' ? 'المعالم الأكثر مشاهدة' : language === 'tr' ? 'En Çok Görüntülenen Yerler' : 'Most Viewed Landmarks'}
                                 </h3>
                              </div>
                           </div>
                           <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                              {language === 'ar' ? 'مباشر' : language === 'tr' ? 'Canlı' : 'Live'}
                           </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                           {topViewedPlaces.map((p, idx) => {
                              const pName = language === 'tr' ? (p.nameTr || p.name) : language === 'en' ? (p.nameEn || p.name) : p.name;
                              return (
                                 <button
                                    key={p.id}
                                    onClick={() => navigate(`/place/${p.id}`)}
                                    className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-stone-100 dark:border-stone-800 transition-all text-start group cursor-pointer"
                                 >
                                    <div className="flex items-center gap-3 min-w-0">
                                       <span className="w-6 h-6 rounded-full bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-black flex items-center justify-center shrink-0">
                                          {idx + 1}
                                       </span>
                                       <span className="font-bold text-sm text-stone-800 dark:text-stone-200 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                                          {pName}
                                       </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400 shrink-0 ms-2">
                                       <Eye size={13} />
                                       <span>{p.totalViews.toLocaleString()}</span>
                                    </div>
                                 </button>
                              );
                           })}
                        </div>
                     </div>
                  </motion.div>
               )}

               {/* TAB: REVIEWS */}
               {activeTab === 'reviews' && (
                  <motion.div
                     key="reviews"
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -20 }}
                     transition={{ duration: 0.3 }}
                     className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-stone-100 dark:border-stone-800"
                  >
                     {reviewsLoading ? (
                        <div className="flex justify-center py-20">
                           <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
                        </div>
                     ) : userReviews.length === 0 ? (
                        <div className="text-center py-20 bg-stone-50 dark:bg-stone-800/50 rounded-3xl border border-dashed border-stone-200 dark:border-stone-700">
                           <MessageSquare className="w-12 h-12 text-stone-300 dark:text-stone-600 mx-auto mb-4" />
                           <p className="text-stone-500 dark:text-stone-400 font-medium">
                              {dir === 'rtl' ? 'لم تقم بتقييم أي مكان بعد.' : 'You haven\'t reviewed any places yet.'}
                           </p>
                        </div>
                     ) : (
                        <div className="space-y-6">
                           {userReviews.map((review) => (
                              <div key={review.id} className="bg-stone-50 dark:bg-stone-800/50 p-6 rounded-3xl border border-stone-100 dark:border-stone-800 transition-all hover:shadow-lg">
                                 <div className="flex items-center justify-between mb-4">
                                    <div>
                                       <h4 className="font-black text-lg text-stone-900 dark:text-white mb-1">
                                          {review.placeName || 'Unknown Place'}
                                       </h4>
                                       <div className="flex gap-1">
                                          {[1, 2, 3, 4, 5].map((star) => (
                                             <Star key={star} size={14} className={star <= review.rating ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200 dark:fill-stone-700 dark:text-stone-700"} />
                                          ))}
                                       </div>
                                    </div>
                                    <span className="text-xs font-bold text-stone-500 bg-white dark:bg-stone-900 px-3 py-1.5 rounded-xl shadow-sm border border-stone-200 dark:border-stone-700">
                                       {new Date(review.createdAt).toLocaleDateString(dir === 'rtl' ? 'ar-SY' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </span>
                                 </div>
                                 <p className="text-stone-600 dark:text-stone-300 font-medium leading-relaxed">
                                    "{review.text}"
                                 </p>
                                 
                                 {review.reply && (
                                    <div className="mt-4 bg-white dark:bg-stone-900 p-5 rounded-2xl ml-4 md:ml-8 border-l-4 border-emerald-500 shadow-sm">
                                       <div className="flex items-center gap-2 mb-2">
                                          <ShieldCheck size={16} className="text-emerald-500" />
                                          <h5 className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                             {(t as any).owner_reply || 'Owner Reply'}
                                          </h5>
                                       </div>
                                       <p className="text-stone-600 dark:text-stone-300 text-sm font-medium">
                                          {review.reply.text}
                                       </p>
                                    </div>
                                 )}
                              </div>
                           ))}
                        </div>
                     )}
                  </motion.div>
               )}

               {/* TAB: SETTINGS */}
               {activeTab === 'settings' && (
                  <motion.div
                     key="settings"
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -20 }}
                     transition={{ duration: 0.3 }}
                  >
                     <form onSubmit={handleSubmit} className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-stone-100 dark:border-stone-800">
                        <div className="space-y-8">
                           <div className="group">
                              <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                 <User size={16} />
                                 {t.name_label}
                              </label>
                              <input
                                 type="text"
                                 value={formData.name}
                                 onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                 className={`w-full bg-stone-50 dark:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 rounded-2xl px-6 py-4 font-bold text-stone-800 dark:text-stone-100 focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-stone-900 focus:shadow-[0_0_20px_rgba(16,185,129,0.1)] outline-none transition-all ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                              />
                           </div>

                           <div className="group">
                              <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                 <span className="text-xl leading-none">❝</span>
                                 {t.bio_label}
                              </label>
                              <textarea
                                 rows={4}
                                 value={formData.bio}
                                 onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                 className={`w-full bg-stone-50 dark:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 rounded-2xl px-6 py-4 font-medium text-stone-800 dark:text-stone-100 focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-stone-900 focus:shadow-[0_0_20px_rgba(16,185,129,0.1)] outline-none transition-all resize-none ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                              />
                           </div>

                           <div className="group">
                              <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                 <MapPin size={16} />
                                 {t.location_label}
                              </label>
                              <input
                                 type="text"
                                 value={formData.location}
                                 onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                 className={`w-full bg-stone-50 dark:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 rounded-2xl px-6 py-4 font-bold text-stone-800 dark:text-stone-100 focus:border-emerald-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-stone-900 focus:shadow-[0_0_20px_rgba(16,185,129,0.1)] outline-none transition-all ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                              />
                           </div>

                           <div className="group opacity-60">
                              <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                 <Mail size={16} />
                                 {t.email_label}
                              </label>
                              <input
                                 type="text"
                                 value={user.email}
                                 disabled
                                 className={`w-full bg-stone-100 dark:bg-stone-800/50 border-none rounded-2xl px-6 py-4 font-bold text-stone-600 dark:text-stone-300 cursor-not-allowed ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                              />
                           </div>
                        </div>

                        <div className={`mt-10 flex ${dir === 'rtl' ? 'justify-start' : 'justify-end'}`}>
                           <button
                              type="submit"
                              disabled={isSaving}
                              className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-emerald-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/30 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-70 disabled:cursor-wait w-full md:w-auto justify-center"
                           >
                              {isSaving ? (dir === 'rtl' ? 'جاري الحفظ...' : 'Saving...') : (
                                 <>
                                    <Save size={20} />
                                    {t.save_changes}
                                 </>
                              )}
                           </button>
                        </div>
                     </form>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>

      </div>
   );
};

export default Profile;

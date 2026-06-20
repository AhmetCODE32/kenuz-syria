
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Mail, Camera, Save, ArrowLeft, Star, Award, Trophy, Medal, LogOut } from 'lucide-react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Review } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTravelStats } from '../hooks/useTravelStats';
// seedingService is loaded dynamically to avoid bundling ~900KB of seed data
import { Database, Loader2, CheckCircle2, Map as MapIcon, Utensils, PieChart } from 'lucide-react';

const Profile: React.FC = () => {
   const { user, updateProfile, logout } = useAuth();
   const { t, language, dir } = useLanguage();
   const navigate = useNavigate();
   const [formData, setFormData] = useState({
      name: '',
      bio: '',
      location: '',
   });
   const [isSaving, setIsSaving] = useState(false);
   const { stats, totalViews, getPersona } = useTravelStats();
   
   // Reviews state
   const [userReviews, setUserReviews] = useState<Review[]>([]);
   const [reviewsLoading, setReviewsLoading] = useState(false);
    
    // System Tools states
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
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      updateProfile(formData);
      setIsSaving(false);
   };

    const handleSync = async (type: 'restaurants' | 'places' | 'gastronomy') => {
       const confirmMsg = {
          restaurants: "Tüm yerel restoran verilerini Firebase'e (restaurants_details) yükleyecektir. Emin misiniz?",
          places: "Tüm yerel tarihi yapı ve mekan verilerini Firebase'e (places_details) yükleyecektir. Emin misiniz?",
          gastronomy: "Tüm yerel mutfak ve yemek verilerini Firebase'e (gastronomy) yükleyecektir. Emin misiniz?"
       };

       if (!window.confirm(confirmMsg[type])) return;

       setSyncState(prev => ({ ...prev, [type]: 'loading' }));
       try {
          const { syncRestaurantsToFirebase, syncPlacesToFirebase, syncFoodToFirebase } = await import('../services/seedingService');
          if (type === 'restaurants') await syncRestaurantsToFirebase();
          if (type === 'places') await syncPlacesToFirebase();
          if (type === 'gastronomy') await syncFoodToFirebase();
          
          setSyncState(prev => ({ ...prev, [type]: 'success' }));
          setTimeout(() => setSyncState(prev => ({ ...prev, [type]: 'idle' })), 5000);
       } catch (error) {
          console.error(`${type} Sync failed:`, error);
          alert("Senkronizasyon sırasında bir hata oluştu.");
          setSyncState(prev => ({ ...prev, [type]: 'idle' }));
       }
    };

   if (!user) return null;

   // Calculate badges using ID patterns (no heavy data imports)
   const favoritePlaces = user?.favorites || [];
   const restaurantCount = favoritePlaces.filter(id => id.startsWith('r')).length;
   const historyCount = favoritePlaces.filter(id => !id.startsWith('r')).length;

   const hasHistoryBadge = historyCount >= 3;
   const hasFoodBadge = restaurantCount >= 2;
   const hasTravelerBadge = favoritePlaces.length >= 5;

   return (
      <motion.div
         initial={{ opacity: 0, x: -20 }}
         animate={{ opacity: 1, x: 0 }}
         exit={{ opacity: 0, x: 20 }}
         className="min-h-screen bg-[#FAF9F6] dark:bg-stone-950 pt-32 pb-20 px-4"
         dir={dir}
      >
         <Helmet>
            <title>{t.edit_profile} | Kenuz Syria</title>
            <meta name="description" content={t.edit_profile} />
         </Helmet>
         <div className="max-w-4xl mx-auto">

            <div className="flex items-center gap-4 mb-8">
               <button onClick={() => navigate(-1)} className="p-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-500 dark:text-stone-400 transition-all">
                  <ArrowLeft size={20} className={dir === 'rtl' ? 'rotate-180' : ''} />
               </button>
               <h1 className="text-3xl font-black text-stone-900 dark:text-white">{t.edit_profile}</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

               {/* Sidebar / Avatar Card */}
               <div className="md:col-span-1">
                  <div className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 shadow-xl shadow-stone-200/50 dark:shadow-black/50 border border-stone-100 dark:border-stone-800 text-center relative overflow-hidden">
                     <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-emerald-500 to-emerald-700"></div>

                     <div className="relative z-10 -mt-4 mb-6">
                        <div className="w-32 h-32 rounded-full border-4 border-white dark:border-stone-900 shadow-lg mx-auto overflow-hidden relative group cursor-pointer bg-stone-200 dark:bg-stone-800">
                           <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Camera className="text-white" size={24} />
                           </div>
                        </div>
                     </div>

                     <h2 className="text-xl font-black text-stone-900 dark:text-white mb-1">{user.name}</h2>
                     <p className="text-sm text-stone-500 dark:text-stone-400 font-bold mb-4">{user.email}</p>

                     {user.location && (
                        <div className="flex items-center justify-center gap-1 text-stone-500 dark:text-stone-400 text-sm font-bold mb-4">
                           <MapPin size={14} className="text-emerald-500" />
                           {user.location}
                        </div>
                     )}

                     {user.bio && (
                        <div className="bg-stone-50 dark:bg-stone-800/50 rounded-2xl p-4 mb-6 border border-stone-100 dark:border-stone-800">
                           <p className="text-sm font-medium text-stone-600 dark:text-stone-300 italic">"{user.bio}"</p>
                        </div>
                     )}

                     <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl p-4 text-emerald-800 dark:text-emerald-400 text-sm font-bold">
                        {t.member_since} {user.joinDate || '2024'}
                     </div>
                  </div>
               </div>

               {/* Form Section */}
               <div className="md:col-span-2">
                  <form onSubmit={handleSubmit} className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 md:p-12 shadow-xl shadow-stone-200/50 dark:shadow-black/50 border border-stone-100 dark:border-stone-800 hover:shadow-2xl hover:shadow-stone-200/60 dark:hover:shadow-black/60 transition-all duration-500">

                     <div className="space-y-8">
                        {/* Name Input */}
                        <div className="group">
                           <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <User size={16} />
                              {t.name_label}
                           </label>
                           <input
                              type="text"
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              placeholder={language === 'ar' ? 'مثال: مستكشف كنوز' : language === 'tr' ? 'Örn: Kenuz Gezgini' : 'e.g. Kenuz Explorer'}
                              className={`w-full bg-stone-50 hover:bg-white dark:bg-stone-800/80 dark:hover:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 hover:border-stone-200 dark:hover:border-stone-600 rounded-2xl px-6 py-4 font-bold text-stone-800 dark:text-stone-100 focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:shadow-xl focus:shadow-emerald-500/10 transition-all duration-300 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                           />
                        </div>

                        {/* Bio Input */}
                        <div className="group">
                           <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <span className="text-xl leading-none">❝</span>
                              {t.bio_label}
                           </label>
                           <textarea
                              rows={4}
                              value={formData.bio}
                              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                              placeholder={language === 'ar' ? 'أخبرنا عن رحلاتك ومغامراتك...' : language === 'tr' ? 'Bize yolculuklarından ve maceralarından bahset...' : 'Tell us about your travels and adventures...'}
                              className={`w-full bg-stone-50 hover:bg-white dark:bg-stone-800/80 dark:hover:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 hover:border-stone-200 dark:hover:border-stone-600 rounded-2xl px-6 py-4 font-medium text-stone-800 dark:text-stone-100 focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:shadow-xl focus:shadow-emerald-500/10 transition-all duration-300 resize-none ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                           />
                        </div>

                        {/* Location Input */}
                        <div className="group">
                           <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <MapPin size={16} />
                              {t.location_label}
                           </label>
                           <input
                              type="text"
                              value={formData.location}
                              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                              placeholder={language === 'ar' ? 'مثال: دمشق، سوريا' : language === 'tr' ? 'Örn: Şam, Suriye' : 'e.g. Damascus, Syria'}
                              className={`w-full bg-stone-50 hover:bg-white dark:bg-stone-800/80 dark:hover:bg-stone-800 border-2 border-stone-100 dark:border-stone-700 hover:border-stone-200 dark:hover:border-stone-600 rounded-2xl px-6 py-4 font-bold text-stone-800 dark:text-stone-100 focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:shadow-xl focus:shadow-emerald-500/10 transition-all duration-300 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                           />
                        </div>

                        {/* Read-only Email */}
                        <div className="group opacity-60">
                           <label className="block text-sm font-black text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <Mail size={16} />
                              {t.email_label}
                           </label>
                           <input
                              type="text"
                              value={user.email}
                              disabled
                              className={`w-full bg-stone-100 dark:bg-stone-800 border-none rounded-2xl px-6 py-4 font-bold text-stone-600 dark:text-stone-300 cursor-not-allowed ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                           />
                        </div>
                     </div>

                     <div className={`mt-12 pt-8 border-t border-stone-100 dark:border-stone-800 flex ${dir === 'rtl' ? 'justify-start' : 'justify-end'}`}>
                        <button
                           type="submit"
                           disabled={isSaving}
                           className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-emerald-700 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/30 active:scale-95 transition-all duration-300 flex items-center gap-3 disabled:opacity-70 disabled:cursor-wait"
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
                  
                  {/* Favorites Section for Android/Mobile users */}
                  <div className="mt-8">
                     <button
                        onClick={() => navigate('/favorites')}
                        className="w-full bg-white dark:bg-stone-900 rounded-[2.5rem] p-6 shadow-xl shadow-stone-200/50 dark:shadow-black/50 border border-stone-100 dark:border-stone-800 flex items-center justify-between hover:border-orange-500/50 transition-colors group"
                     >
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Star size={24} className="fill-orange-500 text-orange-500" />
                           </div>
                           <h2 className="text-xl font-black text-stone-900 dark:text-white">
                              {t.favorites}
                           </h2>
                        </div>
                        <div className="flex items-center gap-3">
                           {user.favorites && user.favorites.length > 0 && (
                              <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm shadow-orange-200">
                                 {user.favorites.length}
                              </span>
                           )}
                           <ArrowLeft size={20} className={`text-stone-400 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
                        </div>
                     </button>
                  </div>
               </div>
            </div>

            {/* Dashboard Row: Analytics & Badges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
               {/* Travel Analytics Section */}
               <div className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 shadow-xl shadow-stone-200/50 dark:shadow-black/50 border border-stone-100 dark:border-stone-800 hover:-translate-y-1 hover:shadow-2xl transition-all duration-500">
                     <div className="flex items-center gap-3 mb-6 pb-6 border-b border-stone-100 dark:border-stone-800">
                        <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center">
                           <PieChart size={20} />
                        </div>
                        <h2 className="text-2xl font-black text-stone-900 dark:text-white">
                           {language === 'ar' ? 'تحليل السفر الخاص بك' : (language === 'tr' ? 'Gezgin Analizin' : 'Your Travel Analytics')}
                        </h2>
                     </div>

                     <div className="mb-8 bg-stone-50 dark:bg-stone-800/50 rounded-2xl p-6 border border-stone-100 dark:border-stone-800 text-center">
                        <p className="text-sm font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-2">
                           {language === 'ar' ? 'لقبك' : (language === 'tr' ? 'Senin Unvanın' : 'Your Persona')}
                        </p>
                        <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                           {getPersona(language)}
                        </h3>
                     </div>

                     {totalViews === 0 ? (
                        <p className="text-center text-stone-500 dark:text-stone-400 font-medium py-4">
                           {language === 'ar' ? 'قم بزيارة بعض الأماكن لترى إحصائياتك!' : (language === 'tr' ? 'İstatistiklerini görmek için bazı mekanları ziyaret et!' : 'Visit some places to see your stats!')}
                        </p>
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
                                          <span className="font-bold text-stone-700 dark:text-stone-300">
                                             {category === 'Religious' && (language === 'ar' ? 'ديني' : language === 'tr' ? 'Dini' : 'Religious')}
                                             {category === 'History' && (language === 'ar' ? 'تاريخي' : language === 'tr' ? 'Tarih' : 'History')}
                                             {category === 'Nature' && (language === 'ar' ? 'طبيعة' : language === 'tr' ? 'Doğa' : 'Nature')}
                                             {category === 'Fortress' && (language === 'ar' ? 'قلاع' : language === 'tr' ? 'Kale' : 'Fortress')}
                                             {category === 'City' && (language === 'ar' ? 'مدينة' : language === 'tr' ? 'Şehir' : 'City')}
                                             {category === 'Museum' && (language === 'ar' ? 'متحف' : language === 'tr' ? 'Müze' : 'Museum')}
                                             {category === 'Restaurant' && (language === 'ar' ? 'مطعم' : language === 'tr' ? 'Restoran' : 'Restaurant')}
                                          </span>
                                          <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{percentage}%</span>
                                       </div>
                                       <div className="h-3 w-full bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                                          <div 
                                             className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-1000 ease-out"
                                             style={{ width: `${percentage}%` }}
                                          />
                                       </div>
                                    </div>
                                 );
                              })}
                        </div>
                     )}
               </div>

               {/* Badges Section */}
               <div className="bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 shadow-xl shadow-stone-200/50 dark:shadow-black/50 border border-stone-100 dark:border-stone-800 hover:-translate-y-1 hover:shadow-2xl transition-all duration-500">
                     <div className="flex items-center gap-3 mb-6 pb-6 border-b border-stone-100 dark:border-stone-800">
                        <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center">
                           <Award size={20} />
                        </div>
                        <h2 className="text-2xl font-black text-stone-900 dark:text-white">
                           {language === 'ar' ? 'شاراتي' : (language === 'tr' ? 'Rozetlerim' : 'My Badges')}
                        </h2>
                     </div>

                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* History Badge */}
                        <div className={`p-4 rounded-2xl border-2 flex flex-col items-center text-center transition-all ${hasHistoryBadge ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20' : 'border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 opacity-60 grayscale'}`}>
                           <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 shadow-inner ${hasHistoryBadge ? 'bg-amber-100 text-amber-500' : 'bg-stone-200 text-stone-400 dark:bg-stone-700 dark:text-stone-500'}`}>
                              <Trophy size={24} className={hasHistoryBadge ? "fill-amber-500" : ""} />
                           </div>
                           <h3 className={`font-black text-sm mb-1 ${hasHistoryBadge ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-stone-400'}`}>
                              {language === 'ar' ? 'دودة التاريخ' : (language === 'tr' ? 'Tarih Kurdu' : 'History Buff')}
                           </h3>
                           <p className="text-[10px] font-bold text-stone-500 dark:text-stone-400">
                              {language === 'ar' ? '3 أماكن تاريخية' : (language === 'tr' ? '3 Tarihi Yer' : '3 Historic Places')}
                           </p>
                        </div>

                        {/* Food Badge */}
                        <div className={`p-4 rounded-2xl border-2 flex flex-col items-center text-center transition-all ${hasFoodBadge ? 'border-orange-400 bg-orange-50 dark:bg-orange-900/20' : 'border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 opacity-60 grayscale'}`}>
                           <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 shadow-inner ${hasFoodBadge ? 'bg-orange-100 text-orange-500' : 'bg-stone-200 text-stone-400 dark:bg-stone-700 dark:text-stone-500'}`}>
                              <Medal size={24} className={hasFoodBadge ? "fill-orange-500" : ""} />
                           </div>
                           <h3 className={`font-black text-sm mb-1 ${hasFoodBadge ? 'text-orange-700 dark:text-orange-400' : 'text-stone-500 dark:text-stone-400'}`}>
                              {language === 'ar' ? 'ذواق' : (language === 'tr' ? 'Gurme' : 'Foodie')}
                           </h3>
                           <p className="text-[10px] font-bold text-stone-500 dark:text-stone-400">
                              {language === 'ar' ? '2 مطاعم' : (language === 'tr' ? '2 Restoran' : '2 Restaurants')}
                           </p>
                        </div>

                        {/* Traveler Badge */}
                        <div className={`p-4 rounded-2xl border-2 flex flex-col items-center text-center transition-all ${hasTravelerBadge ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' : 'border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 opacity-60 grayscale'}`}>
                           <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 shadow-inner ${hasTravelerBadge ? 'bg-emerald-100 text-emerald-500' : 'bg-stone-200 text-stone-400 dark:bg-stone-700 dark:text-stone-500'}`}>
                              <Star size={24} className={hasTravelerBadge ? "fill-emerald-500" : ""} />
                           </div>
                           <h3 className={`font-black text-sm mb-1 ${hasTravelerBadge ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-500 dark:text-stone-400'}`}>
                              {language === 'ar' ? 'رحالة' : (language === 'tr' ? 'Sıkı Gezgin' : 'Avid Traveler')}
                           </h3>
                           <p className="text-[10px] font-bold text-stone-500 dark:text-stone-400">
                              {language === 'ar' ? '5 أماكن مفضلة' : (language === 'tr' ? '5 Favori Mekan' : '5 Favorite Places')}
                           </p>
                        </div>
                     </div>
                  </div>
            </div>

                  {/* My Reviews Section */}
                  <div className="mt-8 bg-white dark:bg-stone-900 rounded-[2.5rem] p-8 md:p-12 shadow-xl shadow-stone-200/50 dark:shadow-black/50 border border-stone-100 dark:border-stone-800">
                     <div className="flex items-center gap-3 mb-8 pb-6 border-b border-stone-100 dark:border-stone-800">
                        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center">
                           <Star size={20} className="fill-amber-500 text-amber-500" />
                        </div>
                        <h2 className="text-2xl font-black text-stone-900 dark:text-white">
                           {(t as any).my_reviews || 'My Reviews'}
                        </h2>
                     </div>

                     {reviewsLoading ? (
                        <div className="flex justify-center py-8">
                           <div className="w-8 h-8 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
                        </div>
                     ) : userReviews.length === 0 ? (
                        <div className="text-center py-10 bg-stone-50 dark:bg-stone-800/50 rounded-3xl">
                           <p className="text-stone-500 dark:text-stone-400 font-medium">
                              {dir === 'rtl' ? 'لم تقم بتقييم أي مكان بعد.' : 'You haven\'t reviewed any places yet.'}
                           </p>
                        </div>
                     ) : (
                        <div className="space-y-6">
                           {userReviews.map((review) => (
                              <div key={review.id} className="bg-stone-50 dark:bg-stone-800/50 p-6 rounded-3xl">
                                 <div className="flex items-center justify-between mb-4">
                                    <div>
                                       <h4 className="font-bold text-stone-900 dark:text-white mb-1">
                                          {review.placeName || 'Unknown Place'}
                                       </h4>
                                       <div className="flex gap-1">
                                          {[1, 2, 3, 4, 5].map((star) => (
                                             <Star key={star} size={14} className={star <= review.rating ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200 dark:fill-stone-700 dark:text-stone-700"} />
                                          ))}
                                       </div>
                                    </div>
                                    <span className="text-xs font-bold text-stone-500 bg-white dark:bg-stone-900 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700">
                                       {new Date(review.createdAt).toLocaleDateString(dir === 'rtl' ? 'ar-SY' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </span>
                                 </div>
                                 <p className="text-stone-600 dark:text-stone-300 font-medium text-sm leading-relaxed">
                                    {review.text}
                                 </p>
                                 
                                 {/* Admin Reply Section in Profile context */}
                                 {review.reply && (
                                    <div className="mt-4 bg-white dark:bg-stone-900 p-4 rounded-2xl ml-4 md:ml-8 border-l-4 border-emerald-500 dark:border-emerald-500">
                                       <h5 className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                                          {(t as any).owner_reply || 'Owner Reply'}
                                       </h5>
                                       <p className="text-stone-600 dark:text-stone-300 text-sm font-medium">
                                          {review.reply.text}
                                       </p>
                                    </div>
                                 )}
                              </div>
                           ))}
                        </div>
                     )}
                  </div>

                  {/* Logout Button (Important for Mobile) */}
                  <div className="mt-8">
                     <button
                        onClick={async () => {
                           await logout();
                           navigate('/');
                        }}
                        className="w-full bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded-[2.5rem] p-6 shadow-xl shadow-stone-200/50 dark:shadow-black/50 border border-red-100 dark:border-red-900/50 flex items-center justify-center gap-3 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors font-black text-lg"
                     >
                        <LogOut size={24} />
                        {(t as any).logout || 'Çıkış Yap / Log Out'}
                     </button>
                  </div>

         </div>
      </motion.div>
   );
};

export default Profile;

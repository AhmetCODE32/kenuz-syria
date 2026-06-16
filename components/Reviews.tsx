import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { db, auth } from '../services/firebase';
import { Review } from '../types';
import { Star, MessageCircle, Send, AlertCircle, Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ReviewsProps {
  placeId: string;
}

const Reviews: React.FC<ReviewsProps> = ({ placeId }) => {
  const { t, language } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Use translations from global LanguageContext
  const currLang = t;

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!placeId) return;

    try {
      const q = query(
        collection(db, 'reviews'),
        where('placeId', '==', placeId),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeReviews = onSnapshot(q, (snapshot) => {
        const fetchedReviews: Review[] = [];
        snapshot.forEach((doc) => {
          fetchedReviews.push({ id: doc.id, ...doc.data() } as Review);
        });
        setReviews(fetchedReviews);
        setLoading(false);
      }, (err) => {
        console.error("Error fetching reviews:", err);
        setLoading(false);
      });

      return () => unsubscribeReviews();
    } catch (err) {
      console.error("Error setting up auth/firestore for reviews:", err);
      setLoading(false);
    }
  }, [placeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!newText.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      await addDoc(collection(db, 'reviews'), {
        placeId,
        placeName: document.title.split(' | ')[0] || placeId, // Store place name dynamically for Profile page
        userId: user.uid,
        userName: user.displayName || 'Anonymous User',
        userAvatar: user.photoURL || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
        rating: newRating,
        text: newText.trim(),
        createdAt: Date.now()
      });
      setNewText('');
      setNewRating(5);
    } catch (err) {
      console.error("Error adding review: ", err);
      setError((currLang as any).errorSubmitting || 'Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  const hasReviewed = user ? reviews.some(r => r.userId === user.uid) : false;

  return (
    <div className="bg-white dark:bg-stone-900 p-6 md:p-10 rounded-[2rem] md:rounded-[3.5rem] shadow-xl border border-stone-100 dark:border-stone-800 mt-12 w-full max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-stone-100 dark:border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 md:w-14 md:h-14 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl md:rounded-3xl flex items-center justify-center">
            <MessageCircle size={24} />
          </div>
          <h2 className="text-2xl md:text-4xl font-black text-stone-900 dark:text-white">
            {(currLang as any).reviewsTitle || 'User Reviews'}
          </h2>
        </div>
        
        {reviews.length > 0 && (
          <div className="flex items-center gap-2 bg-stone-50 dark:bg-stone-800 px-4 py-2 rounded-2xl">
            <Star size={20} className="fill-amber-400 text-amber-400" />
            <span className="text-xl font-black text-stone-900 dark:text-white">{averageRating}</span>
            <span className="text-sm font-medium text-stone-500">({reviews.length})</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Reviews List */}
          <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {reviews.length === 0 ? (
              <div className="text-center py-10 bg-stone-50 dark:bg-stone-800/50 rounded-3xl">
                <MessageCircle size={40} className="mx-auto text-stone-300 dark:text-stone-600 mb-4" />
                <p className="text-stone-500 dark:text-stone-400 font-medium">{(currLang as any).noReviews || 'No reviews yet. Be the first to share your experience!'}</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-stone-50 dark:bg-stone-800/50 p-6 rounded-3xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src={review.userAvatar} 
                        alt={review.userName} 
                        className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-stone-700 shadow-sm"
                      />
                      <div>
                        <h4 className="font-bold text-stone-900 dark:text-white text-sm">{review.userName}</h4>
                        <span className="text-xs text-stone-500">
                          {new Date(review.createdAt).toLocaleDateString(language === 'ar' ? 'ar-SY' : language === 'tr' ? 'tr-TR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} size={14} className={star <= review.rating ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200 dark:fill-stone-700 dark:text-stone-700"} />
                      ))}
                    </div>
                  </div>
                  <p className="text-stone-600 dark:text-stone-300 font-medium text-sm md:text-base leading-relaxed">
                    {review.text}
                  </p>
                  
                  {/* Admin Reply Section */}
                  {review.reply && (
                     <div className="mt-4 bg-stone-100 dark:bg-stone-800 p-4 rounded-2xl ml-4 md:ml-12 border-l-4 border-emerald-500 dark:border-emerald-500">
                        <div className="flex items-center gap-2 mb-2">
                           <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                              <MessageCircle size={14} />
                           </div>
                           <h5 className="font-bold text-sm text-stone-900 dark:text-white">{(currLang as any).owner_reply || 'Owner'}</h5>
                           <span className="text-xs text-stone-500 ml-auto mr-auto">
                              {new Date(review.reply.createdAt).toLocaleDateString(language === 'ar' ? 'ar-SY' : language === 'tr' ? 'tr-TR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                           </span>
                        </div>
                        <p className="text-stone-600 dark:text-stone-300 text-sm font-medium whitespace-pre-line">
                           {review.reply.text}
                        </p>
                     </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Add Review Form or Login/Already Reviewed Prompt */}
          <div className="mt-8 pt-8 border-t border-stone-100 dark:border-stone-800">
            {user ? (
               hasReviewed ? (
                 <div className="bg-emerald-50 dark:bg-emerald-950/20 p-6 rounded-3xl text-center border border-emerald-100 dark:border-emerald-900/30">
                   <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
                     <Star size={32} className="fill-emerald-600 dark:fill-emerald-400" />
                   </div>
                   <p className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                     {(currLang as any).already_reviewed || 'You have already reviewed this place. Thanks!'}
                   </p>
                 </div>
               ) : (
                 <form onSubmit={handleSubmit} className="bg-stone-50 dark:bg-stone-800 p-6 rounded-3xl">
                   <div className="mb-4 flex items-center justify-between flex-wrap gap-4">
                     <div className="flex items-center gap-3">
                        <img src={user.photoURL || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} className="w-10 h-10 rounded-full border-2 border-white dark:border-stone-700" alt="Avatar"/>
                        <span className="font-bold text-stone-900 dark:text-white">{user.displayName || 'User'}</span>
                     </div>
                     <div className="flex items-center gap-2">
                       <span className="text-sm font-bold text-stone-600 dark:text-stone-300">{(currLang as any).ratingText || 'Rating:'}</span>
                       <div className="flex gap-1">
                         {[1, 2, 3, 4, 5].map((star) => (
                           <button
                             key={star}
                             type="button"
                             onClick={() => setNewRating(star)}
                             className="focus:outline-none transition-transform hover:scale-110"
                           >
                             <Star size={24} className={star <= newRating ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200 dark:fill-stone-700 dark:text-stone-700"} />
                           </button>
                         ))}
                       </div>
                     </div>
                   </div>
                   
                   <textarea
                     value={newText}
                     onChange={(e) => setNewText(e.target.value)}
                     placeholder={(currLang as any).placeholder || 'Share your experience...'}
                     className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-2xl p-4 mb-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium text-stone-700 dark:text-stone-200 resize-none transition-shadow"
                     required
                   />
                   
                   {error && (
                     <div className="flex items-center gap-2 text-red-500 text-sm font-bold mb-4">
                       <AlertCircle size={16} /> {error}
                     </div>
                   )}
                   
                   <div className="flex justify-end">
                     <button
                       type="submit"
                       disabled={isSubmitting || !newText.trim()}
                       className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-black py-3 px-8 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-rose-500/25"
                     >
                       {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className={language === 'ar' ? 'rotate-180' : ''} />}
                       {(currLang as any).submit || 'Submit'}
                     </button>
                   </div>
                 </form>
               )
            ) : (
              <div className="bg-stone-50 dark:bg-stone-800 p-8 rounded-3xl text-center">
                <p className="text-lg font-bold text-stone-600 dark:text-stone-300 text-center mb-4">
                  {(currLang as any).loginPrompt || 'Please login to leave a review.'}
                </p>
                <a href="/login" className="inline-block bg-stone-900 dark:bg-white text-white dark:text-stone-900 font-black py-3 px-8 rounded-xl hover:bg-stone-800 dark:hover:bg-stone-100 transition-colors shadow-lg">
                   {language === 'ar' ? 'تسجيل الدخول' : language === 'tr' ? 'Giriş Yap' : 'Login'}
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reviews;

import React, { useState, useEffect } from 'react';
import { X, Star, Send, CheckCircle2, LogIn } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import { submitSiteFeedback, hasUserAlreadyRated } from '../services/feedbackService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const SiteFeedbackModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { t, dir, language } = useLanguage();
  const { user, login } = useAuth();
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [alreadyRated, setAlreadyRated] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Check if user already rated when modal opens
  useEffect(() => {
    if (isOpen && user) {
      hasUserAlreadyRated(user.id).then(setAlreadyRated);
    }
  }, [isOpen, user]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try { await login(); } finally { setIsLoggingIn(false); }
  };

  const handleSubmit = async () => {
    if (rating === 0 || !user) return;
    setIsSubmitting(true);
    const success = await submitSiteFeedback({
      rating,
      comment,
      userId: user.id,
      userName: user.name,
      createdAt: new Date().toISOString()
    });
    setIsSubmitting(false);
    if (success) {
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setRating(0);
        setComment('');
        onClose();
        onSuccess();
      }, 2500);
    } else {
      // Already rated
      setAlreadyRated(true);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass dark:bg-stone-900/90 rounded-[2.5rem] p-8 w-full max-w-md relative z-10 shadow-2xl overflow-hidden border border-white/20 dark:border-stone-700"
            dir={dir}
          >
            {/* Decorative blobs */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-500/20 rounded-full blur-[60px] pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-orange-500/20 rounded-full blur-[60px] pointer-events-none" />

            <button
              onClick={onClose}
              className={`absolute top-6 ${dir === 'rtl' ? 'left-6' : 'right-6'} p-2 bg-stone-100 dark:bg-stone-800 text-stone-500 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 transition z-20`}
            >
              <X size={20} />
            </button>

            {/* SUCCESS STATE */}
            {isSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-10 relative z-10"
              >
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={44} className="text-emerald-500" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                  {(t as any).rate_site_success}
                </h3>
              </motion.div>
            )}

            {/* ALREADY RATED STATE */}
            {!isSuccess && alreadyRated && (
              <div className="text-center py-10 relative z-10 mt-4">
                <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Star size={40} className="text-orange-400 fill-orange-400" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                  {language === 'ar' ? 'لقد قمت بالتقييم مسبقاً' : language === 'tr' ? 'Zaten Değerlendirdiniz' : 'Already Rated'}
                </h3>
                <p className="text-stone-500 dark:text-stone-400 text-sm">
                  {language === 'ar' ? 'شكراً لك! يمكنك التقييم مرة واحدة فقط.' : language === 'tr' ? 'Teşekkürler! Sadece bir kez değerlendirme yapılabilir.' : 'Thank you! You can only rate once.'}
                </p>
              </div>
            )}

            {/* NOT LOGGED IN STATE */}
            {!isSuccess && !alreadyRated && !user && (
              <div className="text-center py-6 relative z-10 mt-4">
                <div className="w-20 h-20 bg-slate-100 dark:bg-stone-800 rounded-full flex items-center justify-center mx-auto mb-6">
                  <LogIn size={36} className="text-emerald-500" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                  {(t as any).rate_site_title}
                </h3>
                <p className="text-stone-500 dark:text-stone-400 text-sm mb-8">
                  {language === 'ar'
                    ? 'يجب تسجيل الدخول أولاً لإرسال تقييمك.'
                    : language === 'tr'
                    ? 'Değerlendirme yapabilmek için giriş yapmanız gerekiyor.'
                    : 'You need to be logged in to submit a rating.'}
                </p>
                <button
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-emerald-500/20"
                >
                  {isLoggingIn ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <LogIn size={20} />
                      <span>{t.login}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* RATING FORM — logged in and not yet rated */}
            {!isSuccess && !alreadyRated && user && (
              <div className="text-center relative z-10 mt-2">
                {/* User info */}
                <div className={`flex items-center gap-3 mb-6 p-3 bg-stone-50 dark:bg-stone-800/50 rounded-2xl ${dir === 'rtl' ? 'flex-row-reverse text-right' : 'text-left'}`}>
                  <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border-2 border-emerald-200 dark:border-emerald-800 shrink-0" />
                  <div>
                    <p className="text-sm font-black text-slate-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-stone-400">{language === 'ar' ? 'مستكشف موثق' : language === 'tr' ? 'Doğrulanmış Kaşif' : 'Verified Explorer'}</p>
                  </div>
                </div>

                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                  {(t as any).rate_site_title}
                </h2>
                <p className="text-stone-500 dark:text-stone-400 text-sm mb-6 font-medium">
                  {(t as any).rate_site_desc}
                </p>

                {/* Stars */}
                <div className="flex justify-center gap-2 mb-6" dir="ltr">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="p-1 transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        size={40}
                        className={`transition-colors ${
                          (hoverRating || rating) >= star
                            ? 'fill-orange-400 text-orange-400'
                            : 'text-stone-300 dark:text-stone-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {/* Comment */}
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="..."
                  className="w-full bg-white/50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700 rounded-2xl p-4 mb-5 outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-colors resize-none h-24 text-stone-900 dark:text-white"
                />

                {/* Submit */}
                <button
                  onClick={handleSubmit}
                  disabled={rating === 0 || isSubmitting}
                  className={`w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all ${
                    rating === 0 || isSubmitting ? 'opacity-40 cursor-not-allowed' : 'hover:scale-[1.02] shadow-xl'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={20} className={dir === 'rtl' ? 'rotate-180' : ''} />
                      <span className="text-lg">{(t as any).rate_site_submit}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SiteFeedbackModal;

import { collection, addDoc, getAggregateFromServer, average, count, query, where, getDocs } from 'firebase/firestore';
import { db } from './firebase';

export interface SiteFeedback {
  rating: number;
  comment: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export const hasUserAlreadyRated = async (userId: string): Promise<boolean> => {
  try {
    const q = query(collection(db, 'site_feedback'), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch {
    return false;
  }
};

export const submitSiteFeedback = async (feedback: SiteFeedback): Promise<boolean> => {
  try {
    // Double-check: prevent duplicate ratings from same user
    const alreadyRated = await hasUserAlreadyRated(feedback.userId);
    if (alreadyRated) return false;

    const feedbackRef = collection(db, 'site_feedback');
    await addDoc(feedbackRef, feedback);
    return true;
  } catch (error) {
    console.error("Error submitting feedback:", error);
    return false;
  }
};

export const getSiteRatingStats = async () => {
  try {
    const feedbackRef = collection(db, 'site_feedback');
    const snapshot = await getAggregateFromServer(feedbackRef, {
      averageRating: average('rating'),
      totalReviews: count()
    });

    const avg = snapshot.data().averageRating;
    const total = snapshot.data().totalReviews;

    return {
      average: avg !== null ? Number(avg.toFixed(1)) : 5.0,
      total: total || 0
    };
  } catch (error) {
    console.error("Error getting rating stats:", error);
    return { average: 5.0, total: 0 };
  }
};

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { HashRouter, BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import OfflineBanner from './components/OfflineBanner';
import ScrollToTop from './components/ScrollToTop';
import BackButtonHandler from './components/BackButtonHandler';
import AndroidBottomNav from './components/AndroidBottomNav';
import DonationButton from './components/DonationButton';
import CookieConsent from './components/CookieConsent';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { PlacesProvider } from './contexts/PlacesContext';
import { Loader2 } from 'lucide-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/** Returns true when the browser viewport is phone-sized (< 768px) */
const useIsMobileViewport = () => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return isMobile;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
    },
  },
});

// Direct load Home for zero CLS on landing page, lazy load sub-pages
import Home from './pages/Home';
const Explore = lazy(() => import('./pages/Explore'));
const PlaceDetail = lazy(() => import('./pages/PlaceDetail'));
const PlanTrip = lazy(() => import('./pages/PlanTrip'));
const About = lazy(() => import('./pages/About'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const Restaurants = lazy(() => import('./pages/Restaurants'));
const RestaurantDetail = lazy(() => import('./pages/RestaurantDetail'));
const FoodDetail = lazy(() => import('./pages/FoodDetail'));
const Gastronomy = lazy(() => import('./pages/Gastronomy'));
const TimeMachine = lazy(() => import('./pages/TimeMachine'));
const SmartLens = lazy(() => import('./pages/SmartLens'));
const Updates = lazy(() => import('./pages/Updates'));
const NotFound = lazy(() => import('./pages/NotFound'));
import ProtectedRoute from './components/ProtectedRoute';

// Loading fallback component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
  </div>
);

const AppContent: React.FC = () => {
  const { dir } = useLanguage();
  const location = useLocation();
  const isAndroid = Capacitor.getPlatform() === 'android';
  const isMobileViewport = useIsMobileViewport();
  // Treat phone-viewport web browsers the same as native Android
  const isMobileLike = isAndroid || isMobileViewport;
  const isPlaceDetail = location.pathname.startsWith('/place/');
  const isLensPage = location.pathname === '/lens';
  const hideNavs = (isMobileLike && isPlaceDetail) || isLensPage;

  return (
    <>
      <ScrollToTop />
      <BackButtonHandler />
      <div className="flex flex-col min-h-screen font-sans w-full overflow-x-clip" dir={dir}>
        <OfflineBanner />
        {!(isMobileLike && location.pathname === '/') && !hideNavs && <Navbar />}
        <main className={`flex-grow overflow-hidden ${isMobileLike && !hideNavs ? 'pb-[100px]' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={isMobileLike ? { opacity: 0, x: dir === 'rtl' ? -20 : 20 } : { opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={isMobileLike ? { opacity: 0, x: dir === 'rtl' ? 20 : -20 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.22, ease: [0.32, 0, 0.67, 0] }}
            >
              <Suspense fallback={<PageLoader />}>
                <Routes location={location}>
                  <Route path="/" element={<Home />} />
                  <Route path="/explore" element={<Explore />} />
                  <Route path="/restaurants" element={<Restaurants />} />
                  <Route path="/gastronomy" element={<Gastronomy />} />
                  <Route path="/time-machine" element={<TimeMachine />} />
                  <Route path="/lens" element={<SmartLens />} />
                  <Route path="/restaurant/:id" element={<RestaurantDetail />} />
                  <Route path="/place/:id" element={<PlaceDetail />} />
                  <Route path="/food/:id" element={<FoodDetail />} />
                  <Route path="/plan" element={<PlanTrip />} />
                  <Route path="/favorites" element={
                    <ProtectedRoute>
                      <Favorites />
                    </ProtectedRoute>
                  } />
                  <Route path="/about" element={<About />} />
                  <Route path="/updates" element={<Updates />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </motion.div>
          </AnimatePresence>
          <CookieConsent />
        </main>
        {!isMobileLike && !hideNavs && <Footer />}
        {isMobileLike && !hideNavs && <AndroidBottomNav />}
        <DonationButton />
      </div>
    </>
  );
};

import ErrorBoundary from './components/ErrorBoundary';

const App: React.FC = () => {
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      PushNotifications.addListener('registration', (token) => {
        console.log('Push registration success, token: ' + token.value);
      });
      PushNotifications.addListener('registrationError', (error: any) => {
        console.error('Error on registration: ' + JSON.stringify(error));
      });
      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('Push received: ' + JSON.stringify(notification));
      });
      PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
        console.log('Push action performed: ' + JSON.stringify(notification));
      });
    }
  }, []);

  const AppRouter = Capacitor.getPlatform() === 'web' ? BrowserRouter : HashRouter;

  return (
    <HelmetProvider>
      <Helmet>
        <title>Kenuz Syria | مهد الحضارات</title>
        <meta
          name="description"
          content="استكشف المعالم التاريخية والمتاحف في سوريا مع دليلنا الذكي."
        />
      </Helmet>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AppRouter>
            <LanguageProvider>
              <ThemeProvider>
                <PlacesProvider>
                  <AuthProvider>
                    <AppContent />
                  </AuthProvider>
                </PlacesProvider>
              </ThemeProvider>
            </LanguageProvider>
          </AppRouter>
        </QueryClientProvider>
      </ErrorBoundary>
    </HelmetProvider>
  );
};

export default App;

import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home, Compass, Map, User, LogIn,
  Landmark, Utensils, Coffee, Settings as SettingsIcon, X, Camera
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

const AndroidBottomNav: React.FC = () => {
  const location = useLocation();
  const { language, t } = useLanguage();
  const { user, login } = useAuth();

  const [showExploreMenu, setShowExploreMenu] = useState(false);
  const exploreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exploreMenuRef.current && !exploreMenuRef.current.contains(event.target as Node)) {
        setShowExploreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    {
      name: t.home,
      path: '/',
      icon: Home,
    },
    {
      name: t.plan,
      path: '/plan',
      icon: Map,
    },
    {
      name: language === 'ar' ? 'استكشف' : (language === 'tr' ? 'Keşfet' : 'Explore'),
      path: '/explore-menu',
      icon: Compass,
      activePaths: ['/explore', '/restaurants', '/gastronomy', '/lens'],
    },
    {
      name: user ? t.profile : t.login,
      path: '/profile',
      icon: user ? User : LogIn,
    },
    {
      name: language === 'ar' ? 'الإعدادات' : (language === 'tr' ? 'Ayarlar' : 'Settings'),
      path: '/settings',
      icon: SettingsIcon,
    },
  ];

  const isActive = (path: string, activePaths?: string[]) => {
    if (activePaths) {
      return activePaths.some(p => location.pathname === p || location.pathname.startsWith(p + '/'));
    }
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  const handleItemClick = async (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    path: string
  ) => {
    if (path === '/explore-menu') {
      e.preventDefault();
      setShowExploreMenu(prev => !prev);
      return;
    }
    setShowExploreMenu(false);
    if (path === '/profile' && !user) {
      e.preventDefault();
      try { await login(); } catch { /* silent */ }
    }
  };

  const ACCENT = '#10b981'; // emerald-500

  return (
    <>
      {/* ── Explore Popup Sheet ── */}
      {showExploreMenu && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[99] bg-black/30 backdrop-blur-sm"
            onClick={() => setShowExploreMenu(false)}
          />

          {/* Sheet */}
          <div
            ref={exploreMenuRef}
            className="fixed left-3 right-3 z-[101] bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-100 dark:border-stone-800 overflow-hidden animate-fade-in-up"
            style={{ bottom: `calc(72px + env(safe-area-inset-bottom, 0px) + 8px)` }}
          >
            {/* Sheet header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-stone-100 dark:border-stone-800">
              <span className="font-black text-stone-900 dark:text-white text-base">
                {language === 'ar' ? 'استكشف' : language === 'tr' ? 'Keşfet' : 'Explore'}
              </span>
              <button
                onClick={() => setShowExploreMenu(false)}
                className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 active-press"
              >
                <X size={16} />
              </button>
            </div>

            {/* Menu items */}
            {[
              {
                to: '/explore',
                icon: Landmark,
                iconBg: '#ecfdf5',
                iconBgDark: 'rgba(16,185,129,0.15)',
                iconColor: '#059669',
                title: language === 'ar' ? 'الأماكن التاريخية' : language === 'tr' ? 'Tarihi Yerler' : 'Historical Places',
                desc: language === 'ar' ? 'اكتشف المعالم' : language === 'tr' ? 'Müzeleri ve kaleleri keşfedin' : 'Discover museums & castles',
              },
              {
                to: '/restaurants',
                icon: Utensils,
                iconBg: '#fff7ed',
                iconBgDark: 'rgba(249,115,22,0.15)',
                iconColor: '#ea580c',
                title: language === 'ar' ? 'المطاعم' : language === 'tr' ? 'Restoranlar' : 'Restaurants',
                desc: language === 'ar' ? 'أفضل الأماكن لتناول الطعام' : language === 'tr' ? 'En iyi yeme-içme mekanları' : 'Best places to eat',
              },
              {
                to: '/gastronomy',
                icon: Coffee,
                iconBg: '#fffbeb',
                iconBgDark: 'rgba(245,158,11,0.15)',
                iconColor: '#d97706',
                title: language === 'ar' ? 'الأطباق المحلية' : language === 'tr' ? 'Yöresel Lezzetler' : 'Gastronomy',
                desc: language === 'ar' ? 'تعرف على ثقافتنا الغذائية' : language === 'tr' ? 'Mutfak kültürünü keşfedin' : 'Explore culinary culture',
              },
              {
                to: '/lens',
                icon: Camera,
                iconBg: '#eff6ff',
                iconBgDark: 'rgba(59,130,246,0.15)',
                iconColor: '#2563eb',
                title: (t as any).lens_nav || (language === 'ar' ? 'العدسة الذكية' : language === 'tr' ? 'Akıllı Lens' : 'Smart Lens'),
                desc: language === 'ar' ? 'التعرف على المعالم عبر الكاميرا' : language === 'tr' ? 'Kamerayla tarihi yapıları keşfet' : 'Identify monuments with camera',
              },
            ].map((item, i) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setShowExploreMenu(false)}
                className="flex items-center gap-4 px-5 py-4 active-press"
                style={{
                  borderBottom: i < 3 ? '1px solid' : 'none',
                  borderColor: 'rgba(0,0,0,0.05)',
                }}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: item.iconBg }}
                >
                  <item.icon size={22} style={{ color: item.iconColor }} />
                </div>
                <div>
                  <p className="font-black text-stone-900 dark:text-white text-[15px] leading-tight">{item.title}</p>
                  <p className="text-stone-400 dark:text-stone-500 text-xs font-semibold mt-0.5">{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* ── Floating Pill Navbar (Perfectly Aligned) ── */}
      <div
        className="fixed left-4 right-4 z-[100] pointer-events-none"
        style={{ bottom: `calc(16px + env(safe-area-inset-bottom, 0px))` }}
      >
        <div className="mx-auto max-w-[400px] bg-white/90 dark:bg-stone-900/90 backdrop-blur-3xl border border-stone-200/50 dark:border-stone-700/50 rounded-[2rem] shadow-[0_8px_32px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex justify-around items-center h-[64px] px-2 pointer-events-auto">
          {navItems.map((item) => {
            const active = isActive(item.path, item.activePaths);
            const isButton = item.path === '/explore-menu';
            const IconComp = item.icon;

            const content = (
              <div className="relative flex flex-col items-center justify-center w-full h-full group gap-1">
                <IconComp
                  size={isButton ? 28 : 24}
                  style={{ color: active ? ACCENT : (isButton ? ACCENT : '#9ca3af') }}
                  strokeWidth={active || isButton ? 2.5 : 2}
                  className={`transition-all duration-300 ${active ? '-translate-y-1' : 'translate-y-0 group-hover:-translate-y-0.5'}`}
                />
                
                {/* Minimalist Active Dot */}
                <div 
                  className={`absolute bottom-1 w-1.5 h-1.5 rounded-full bg-emerald-500 transition-all duration-300 ${active ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
                />
              </div>
            );

            return (
              <div key={item.path} className="flex flex-1 items-center justify-center h-full">
                {isButton ? (
                  <button
                    onClick={(e) => handleItemClick(e, item.path)}
                    className="flex items-center justify-center w-full h-full outline-none active-press"
                  >
                    {content}
                  </button>
                ) : (
                  <Link
                    to={item.path}
                    onClick={(e) => handleItemClick(e, item.path)}
                    className="flex items-center justify-center w-full h-full outline-none active-press"
                  >
                    {content}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default AndroidBottomNav;

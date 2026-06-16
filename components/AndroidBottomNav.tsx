import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Compass, Map, User, LogIn, Landmark, Utensils, Coffee, History } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

const AndroidBottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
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
      icon: <Home size={24} />,
    },
    {
      name: language === 'ar' ? 'استكشف' : (language === 'tr' ? 'Keşfet' : 'Explore'),
      path: '/explore-menu',
      icon: <Compass size={24} />,
      activePaths: ['/explore', '/restaurants', '/gastronomy']
    },
    {
      name: t.plan,
      path: '/plan',
      icon: <Map size={24} />,
    },
    {
      name: user ? t.profile : t.login,
      path: '/profile',
      icon: user ? <User size={24} /> : <LogIn size={24} />,
    },
  ];

  const isActive = (path: string, activePaths?: string[]) => {
    if (activePaths) {
      return activePaths.some(p => location.pathname === p || location.pathname.startsWith(p + '/'));
    }
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  const handleItemClick = async (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, path: string) => {
    if (path === '/explore-menu') {
      e.preventDefault();
      setShowExploreMenu(!showExploreMenu);
      return;
    }
    
    setShowExploreMenu(false);

    if (path === '/profile' && !user) {
      e.preventDefault();
      try {
        await login();
      } catch (error) {
        console.error('Login failed:', error);
      }
    }
  };

  return (
    <>
      {/* Explore Popup Menu */}
      {showExploreMenu && (
        <div ref={exploreMenuRef} className="fixed bottom-20 left-4 right-4 z-[101] bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-100 dark:border-stone-800 p-2 animate-fade-in-up">
          <Link
            to="/explore"
            onClick={() => setShowExploreMenu(false)}
            className="flex items-center gap-4 p-4 rounded-2xl hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
              <Landmark size={24} />
            </div>
            <div>
              <h3 className="font-black text-stone-900 dark:text-white text-lg">
                {language === 'ar' ? 'الأماكن التاريخية' : language === 'tr' ? 'Tarihi Yerler' : 'Historical Places'}
              </h3>
              <p className="text-stone-500 dark:text-stone-400 text-xs font-bold">
                {language === 'ar' ? 'اكتشف المعالم' : language === 'tr' ? 'Müzeleri ve kaleleri keşfedin' : 'Discover museums and castles'}
              </p>
            </div>
          </Link>
          
          <div className="h-px bg-stone-100 dark:bg-stone-800 mx-4 my-1"></div>
          
          <Link
            to="/restaurants"
            onClick={() => setShowExploreMenu(false)}
            className="flex items-center gap-4 p-4 rounded-2xl hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-xl flex items-center justify-center">
              <Utensils size={24} />
            </div>
            <div>
              <h3 className="font-black text-stone-900 dark:text-white text-lg">
                {language === 'ar' ? 'المطاعم' : language === 'tr' ? 'Restoranlar' : 'Restaurants'}
              </h3>
              <p className="text-stone-500 dark:text-stone-400 text-xs font-bold">
                {language === 'ar' ? 'أفضل الأماكن لتناول الطعام' : language === 'tr' ? 'Yemek yiyebileceğiniz en iyi yerler' : 'Best places to eat'}
              </p>
            </div>
          </Link>
          
          <div className="h-px bg-stone-100 dark:bg-stone-800 mx-4 my-1"></div>
          
          <Link
            to="/gastronomy"
            onClick={() => setShowExploreMenu(false)}
            className="flex items-center gap-4 p-4 rounded-2xl hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center">
              <Coffee size={24} />
            </div>
            <div>
              <h3 className="font-black text-stone-900 dark:text-white text-lg">
                {language === 'ar' ? 'الأطباق المحلية' : language === 'tr' ? 'Yöresel Lezzetler' : 'Gastronomy'}
              </h3>
              <p className="text-stone-500 dark:text-stone-400 text-xs font-bold">
                {language === 'ar' ? 'تعرف على ثقافتنا الغذائية' : language === 'tr' ? 'Mutfak kültürünü keşfedin' : 'Explore culinary culture'}
              </p>
            </div>
          </Link>
          
          <div className="h-px bg-stone-100 dark:bg-stone-800 mx-4 my-1"></div>
          
          <Link
            to="/time-machine"
            onClick={() => setShowExploreMenu(false)}
            className="flex items-center gap-4 p-4 rounded-2xl hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
          >
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <History size={24} />
            </div>
            <div>
              <h3 className="font-black text-stone-900 dark:text-white text-lg">
                {language === 'ar' ? 'آلة الزمن' : language === 'tr' ? 'Zaman Makinesi' : 'Time Machine'}
              </h3>
              <p className="text-stone-500 dark:text-stone-400 text-xs font-bold">
                {language === 'ar' ? 'سافر عبر العصور' : language === 'tr' ? 'Çağlar arası yolculuk yapın' : 'Travel through eras'}
              </p>
            </div>
          </Link>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-[100] bg-white/90 dark:bg-stone-950/90 backdrop-blur-xl border-t border-stone-200 dark:border-white/10 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.4)]">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const active = isActive(item.path, item.activePaths);
            const isButton = item.path === '/explore-menu';
            
            const content = (
              <>
                <div className={`p-1.5 rounded-xl transition-all ${active ? 'bg-emerald-50 dark:bg-emerald-900/30' : ''}`}>
                  {item.icon}
                </div>
                <span className="text-[10px] leading-none">{item.name}</span>
              </>
            );

            const className = `flex flex-col items-center justify-center w-full h-full space-y-1 transition-all ${
              active 
                ? 'text-emerald-600 dark:text-emerald-400 font-bold -translate-y-1' 
                : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`;

            return (
              <div key={item.path} className="flex-1 flex justify-center h-full">
                {isButton ? (
                  <button onClick={(e) => handleItemClick(e, item.path)} className={className}>
                    {content}
                  </button>
                ) : (
                  <Link to={item.path} onClick={(e) => handleItemClick(e, item.path)} className={className}>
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

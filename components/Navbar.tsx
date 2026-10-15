
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Landmark, Compass, User, LogOut, ChevronDown, Loader2, Languages, Check, Sun, Moon, Monitor, Camera } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import SyriaFlag from './SyriaFlag';
import TurkeyFlag from './TurkeyFlag';
import EnglishFlag from './EnglishFlag';
import PlaceWeather from './PlaceWeather';
import { Capacitor } from '@capacitor/core';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showPlacesMenu, setShowPlacesMenu] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const placesMenuRef = useRef<HTMLDivElement>(null);
  const themeMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const { language, setLanguage, t, dir } = useLanguage();
  const { theme, setTheme } = useTheme();

  const platform = Capacitor.getPlatform();
  const isAndroid = platform === 'android';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setShowUserMenu(false);
    setShowLangMenu(false);
    setShowThemeMenu(false);
    setShowPlacesMenu(false);
    setShowLoginModal(false);
  }, [location]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setShowLangMenu(false);
      }
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) {
        setShowThemeMenu(false);
      }
      if (placesMenuRef.current && !placesMenuRef.current.contains(event.target as Node)) {
        setShowPlacesMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: t.home, path: '/' },
    {
      name: language === 'ar' ? 'استكشف المعالم' : (language === 'tr' ? 'Yerler' : 'Places'),
      dropdown: true,
      subLinks: [
        { name: t.nav_explore, path: '/explore' },
        { name: t.nav_gastronomy, path: '/gastronomy' },
        { name: t.nav_restaurants, path: '/restaurants' },
        { name: language === 'ar' ? 'آلة الزمن' : (language === 'tr' ? 'Zaman Makinesi' : 'Time Machine'), path: '/time-machine' },
      ]
    },
    { name: t.plan, path: '/plan' },
    { name: t.about, path: '/about' },
    { name: (t as any).updates_nav || (language === 'ar' ? 'سجل التحديثات' : language === 'tr' ? 'Yenilikler' : 'Updates'), path: '/updates' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      await login();
      setShowLoginModal(false);
    } catch (error) {
      console.error("Login failed", error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  const languages = [
    { code: 'ar', name: 'العربية', flag: <SyriaFlag className="w-6 h-4 inline-block" /> },
    { code: 'tr', name: 'Türkçe', flag: <TurkeyFlag className="w-6 h-4 inline-block" /> },
    { code: 'en', name: 'English', flag: <EnglishFlag className="w-6 h-4 inline-block" /> }
  ] as const;

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${scrolled ? 'bg-white/90 dark:bg-stone-950/90 backdrop-blur-xl py-4 shadow-xl shadow-slate-200/20 dark:shadow-black/40' : 'bg-transparent py-8'
        }`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center">

            <div className="flex flex-1 justify-start">
              <Link to="/" className="flex items-center gap-2 md:gap-4 group shrink-0">
                <div className={`w-10 h-10 md:w-14 md:h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all group-hover:rotate-6 ${scrolled ? 'scale-90' : ''}`}>
                  <Landmark size={scrolled ? 20 : 28} />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-lg md:text-2xl font-black text-slate-900 dark:text-white tracking-tighter">
                    {language === 'ar' ? 'كنوز سوريا' : 'Kenuz Syria'}
                  </span>
                  <span className="text-[8px] md:text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] md:tracking-[0.4em]">
                    {language === 'ar' ? 'الحضارة تتجدد' : language === 'tr' ? 'Uygarlık Yenileniyor' : 'Civilization Renewed'}
                  </span>
                </div>
              </Link>
            </div>

            {!isAndroid && (
              <div className="hidden lg:flex items-center justify-center shrink-0 bg-slate-100/50 dark:bg-stone-900/50 p-1 rounded-2xl border border-white/20 dark:border-white/5 mx-2">
                {navLinks.map((link) => {
                  if (link.dropdown) {
                    return (
                      <div className="relative" key="places-dropdown" ref={placesMenuRef} onMouseEnter={() => setShowPlacesMenu(true)} onMouseLeave={() => setShowPlacesMenu(false)}>
                        <button
                          aria-label={language === 'ar' ? 'استكشف المعالم' : (language === 'tr' ? 'Yerler Menüsü' : 'Places Menu')}
                          className={`flex items-center gap-1 px-2 lg:px-3 xl:px-4 py-2 rounded-xl text-[11px] lg:text-xs xl:text-sm font-black transition-all text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white`}
                        >
                          {link.name}
                          <ChevronDown size={14} className={`transition-transform ${showPlacesMenu ? 'rotate-180' : ''}`} />
                        </button>
                        {showPlacesMenu && (
                          <div className={`absolute top-full ${dir === 'rtl' ? 'right-0' : 'left-0'} pt-2 w-48`}>
                            <div className="glass rounded-2xl shadow-xl border border-white/40 p-2 animate-fade-in-up">
                              {link.subLinks?.map((sub) => (
                                <Link
                                  key={sub.path}
                                  to={sub.path}
                                  onClick={() => setShowPlacesMenu(false)}
                                  className={`block w-full text-left px-4 py-2.5 rounded-xl transition-all text-sm font-bold ${isActive(sub.path) ? 'bg-emerald-50 text-emerald-700' : 'text-stone-600 hover:bg-stone-50'}`}
                                >
                                  {sub.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.path}
                      to={link.path!}
                      className={`px-2 lg:px-3 xl:px-4 py-2 rounded-xl text-[11px] lg:text-xs xl:text-sm font-black transition-all ${isActive(link.path!)
                        ? 'bg-white dark:bg-stone-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                    >
                      {link.name}
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="flex flex-1 justify-end items-center gap-1.5 md:gap-2 lg:gap-3 shrink-0">
              <div className="hidden lg:block">
                <PlaceWeather locationName="Şam" />
              </div>
              {/* Theme Dropdown */}
              <div className="relative hidden lg:block" ref={themeMenuRef}>
                <button
                  onClick={() => setShowThemeMenu(!showThemeMenu)}
                  className="relative p-3 bg-white/50 dark:bg-white/5 backdrop-blur-sm border border-stone-100 dark:border-white/10 rounded-2xl text-slate-700 dark:text-stone-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all font-black group flex items-center gap-2"
                  aria-label="Theme Menu"
                >
                  {theme === 'dark' && <Moon size={20} className="group-hover:-rotate-12 transition-transform" />}
                  {theme === 'light' && <Sun size={20} className="group-hover:rotate-45 transition-transform" />}
                  {theme === 'system' && <Monitor size={20} className="group-hover:scale-110 transition-transform" />}
                  <ChevronDown size={14} className={`text-stone-400 transition-transform ${showThemeMenu ? 'rotate-180' : ''}`} />

                  {theme === 'system' && (
                    <span className="absolute bottom-1.5 left-1.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border-2 border-white dark:border-stone-950"></span>
                    </span>
                  )}
                </button>

                {showThemeMenu && (
                  <div className={`absolute top-full ${dir === 'rtl' ? 'left-0' : 'right-0'} mt-4 w-40 glass rounded-3xl shadow-2xl border border-white/40 p-2 animate-fade-in-up ring-1 ring-black/5`}>
                    {[
                      { id: 'light', icon: <Sun size={18} />, label: language === 'ar' ? 'نهاري' : language === 'tr' ? 'Aydınlık' : 'Light' },
                      { id: 'dark', icon: <Moon size={18} />, label: language === 'ar' ? 'ليلي' : language === 'tr' ? 'Karanlık' : 'Dark' },
                      { id: 'system', icon: <Monitor size={18} />, label: language === 'ar' ? 'تلقائي' : language === 'tr' ? 'Sistem' : 'System' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => { setTheme(opt.id as any); setShowThemeMenu(false); }}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all mb-1 last:mb-0 ${theme === opt.id
                          ? 'bg-emerald-50 text-emerald-700 font-black'
                          : 'text-stone-600 hover:bg-stone-50 font-bold'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          {opt.icon}
                          <span className="text-sm">{opt.label}</span>
                        </div>
                        {theme === opt.id && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Language Dropdown */}
              <div className="relative hidden lg:block" ref={langMenuRef}>
                <button
                  aria-label="Language Selector"
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="p-3 bg-white/50 dark:bg-white/5 backdrop-blur-sm border border-stone-100 dark:border-white/10 rounded-2xl text-slate-700 dark:text-stone-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all flex items-center gap-2 font-black text-sm group"
                >
                  <Languages size={20} className="group-hover:rotate-12 transition-transform" />
                  <span className="hidden md:inline uppercase">{language}</span>
                  <ChevronDown size={14} className={`text-stone-400 transition-transform ${showLangMenu ? 'rotate-180' : ''}`} />
                </button>

                {showLangMenu && (
                  <div className={`absolute top-full ${dir === 'rtl' ? 'left-0' : 'right-0'} mt-4 w-48 glass rounded-3xl shadow-2xl border border-white/40 p-2 animate-fade-in-up ring-1 ring-black/5`}>
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setShowLangMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all mb-1 last:mb-0 ${language === lang.code
                          ? 'bg-emerald-50 text-emerald-700 font-black'
                          : 'text-stone-600 hover:bg-stone-50 font-bold'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl flex items-center">{lang.flag}</span>
                          <span className="text-sm">{lang.name}</span>
                        </div>
                        {language === lang.code && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/explore" aria-label={t.explore} className="p-3 text-slate-500 dark:text-stone-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors hidden md:block">
                <Search size={24} />
              </Link>

              {!isAndroid && (
                <>
                  {user ? (
                    <div className="relative" ref={userMenuRef}>
                      <button
                        aria-label="User Profile Menu"
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center gap-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 pl-4 pr-2 py-1.5 rounded-full hover:shadow-md transition-all"
                      >
                        <div className="flex flex-col items-end hidden sm:flex">
                          <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{user.name}</span>
                          <span className="text-[10px] text-stone-500 dark:text-stone-400">
                            {language === 'ar' ? 'مستكشف' : language === 'tr' ? 'Kaşif' : 'Explorer'}
                          </span>
                        </div>
                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border-2 border-emerald-100 dark:border-emerald-900" />
                        <ChevronDown size={14} className={`text-stone-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                      </button>

                      {showUserMenu && (
                        <div className={`absolute top-full ${dir === 'rtl' ? 'left-0' : 'right-0'} mt-4 w-60 glass rounded-3xl shadow-2xl border border-white/40 dark:border-white/10 p-2 animate-fade-in-up ring-1 ring-black/5`}>
                          <div className="p-4 border-b border-stone-100 dark:border-stone-800 mb-2">
                            <p className="text-stone-400 dark:text-stone-500 text-[10px] font-black uppercase tracking-widest mb-1">{t.welcome_back}</p>
                            <p className="text-stone-900 dark:text-stone-100 text-sm font-black truncate">{user.name}</p>
                          </div>
                          <Link to="/profile" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors text-sm font-bold">
                            <User size={18} />
                            {t.profile}
                          </Link>
                          <Link to="/favorites" className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors text-sm font-bold">
                            <div className="flex items-center gap-3">
                              <Compass size={18} />
                              {t.favorites}
                            </div>
                            {user.favorites && user.favorites.length > 0 && (
                              <span className="bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm shadow-orange-200">
                                {user.favorites.length}
                              </span>
                            )}
                          </Link>
                          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 text-red-500 dark:text-red-400 transition-colors text-sm font-bold mt-1">
                            <LogOut size={18} />
                            {t.logout}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowLoginModal(true)}
                      className="bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-6 py-3 rounded-xl font-black text-sm hover:bg-emerald-600 dark:hover:bg-emerald-500 dark:hover:text-white transition-all shadow-lg shadow-stone-200 dark:shadow-none hidden sm:flex items-center gap-2"
                    >
                      <User size={18} />
                      {t.login}
                    </button>
                  )}
                </>
              )}

              {!isAndroid && (
                <button
                  aria-label={isOpen ? 'Close menu' : 'Open menu'}
                  onClick={() => setIsOpen(!isOpen)}
                  className="lg:hidden p-3 bg-slate-100 dark:bg-stone-800 rounded-xl dark:text-white"
                >
                  {isOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden glass-dark text-white fixed inset-0 z-50 p-6 md:p-8 animate-fade-in flex flex-col justify-between overflow-y-auto w-full h-full">
            <div>
              <div className="flex justify-between items-center mb-12">
                <span className="text-3xl font-black">{language === 'ar' ? 'القائمة' : language === 'tr' ? 'Menü' : 'Menu'}</span>
                <button onClick={() => setIsOpen(false)} className="p-3 bg-white/10 rounded-full"><X size={28} /></button>
              </div>
              <div className="flex flex-col space-y-6">
                {navLinks.map((link) => {
                  if (link.dropdown) {
                    return (
                      <div key="mobile-places">
                        <div className="text-xl md:text-2xl font-black text-stone-400 mb-4">{link.name}</div>
                        <div className={`flex flex-col space-y-4 ${dir === 'rtl' ? 'mr-4 border-r border-white/20 pr-4' : 'ml-4 border-l border-white/20 pl-4'}`}>
                          {link.subLinks?.map(sub => (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              onClick={() => setIsOpen(false)}
                              className={`text-2xl md:text-3xl font-black ${isActive(sub.path) ? 'text-emerald-400' : 'text-stone-100'}`}
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )
                  }
                  return (
                    <Link
                      key={link.path}
                      to={link.path!}
                      onClick={() => setIsOpen(false)}
                      className={`text-3xl md:text-4xl font-black ${isActive(link.path!) ? 'text-emerald-400' : 'text-stone-100'
                        }`}
                    >
                      {link.name}
                    </Link>
                  )
                })}
                {!user ? (
                  <button
                    onClick={() => { setIsOpen(false); setShowLoginModal(true); }}
                    className={`text-3xl md:text-4xl font-black text-stone-100 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                  >
                    {t.login}
                  </button>
                ) : (
                  <>
                    <Link to="/profile" onClick={() => setIsOpen(false)} className="text-3xl md:text-4xl font-black text-stone-100">{t.profile}</Link>
                    <Link to="/favorites" onClick={() => setIsOpen(false)} className="flex items-center justify-between text-3xl md:text-4xl font-black text-stone-100">
                      <span>{t.favorites}</span>
                      {user.favorites && user.favorites.length > 0 && (
                        <span className="bg-orange-500 text-white text-xl px-4 py-1 rounded-full shadow-lg">
                          {user.favorites.length}
                        </span>
                      )}
                    </Link>
                    <button onClick={() => { handleLogout(); setIsOpen(false); }} className={`text-3xl md:text-4xl font-black text-red-400 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.logout}</button>
                  </>
                )}

                {/* Mobile Theme Selection */}
                <div className="pt-8 border-t border-stone-100/20 grid grid-cols-1 gap-4">
                  <p className="text-stone-400 font-black uppercase tracking-widest text-xs mb-2">
                    {language === 'ar' ? 'المظهر' : language === 'tr' ? 'Görünüm' : 'Appearance'}
                  </p>
                  <div className="flex gap-2">
                    {[
                      { id: 'light', icon: <Sun size={24} className={theme === 'light' ? 'text-orange-400' : 'text-stone-400'} />, label: language === 'ar' ? 'نهاري' : language === 'tr' ? 'Aydınlık' : 'Light' },
                      { id: 'dark', icon: <Moon size={24} className={theme === 'dark' ? 'text-emerald-400' : 'text-stone-400'} />, label: language === 'ar' ? 'ليلي' : language === 'tr' ? 'Karanlık' : 'Dark' },
                      { id: 'system', icon: <Monitor size={24} className={theme === 'system' ? 'text-blue-400' : 'text-stone-400'} />, label: language === 'ar' ? 'تلقائي' : language === 'tr' ? 'Sistem' : 'System' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => { setTheme(opt.id as any); setIsOpen(false); }}
                        className={`flex-1 flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${theme === opt.id ? 'bg-white/10 border-white/20 text-white' : 'border-white/5 text-stone-400 hover:bg-white/5'}`}
                      >
                        {opt.icon}
                        <span className="text-xs font-bold mt-2">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Language Selection */}
                <div className="pt-8 border-t border-stone-100/20 grid grid-cols-1 gap-4">
                  <p className="text-stone-400 font-black uppercase tracking-widest text-xs mb-2">
                    {language === 'ar' ? 'اختر اللغة' : language === 'tr' ? 'Dil Seçin' : 'Select Language'}
                  </p>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setIsOpen(false);
                      }}
                      className={`text-3xl md:text-4xl font-black flex items-center gap-4 ${language === lang.code ? 'text-emerald-400' : 'text-stone-100'}`}
                    >
                      <span className="flex items-center">{lang.flag}</span>
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {showLoginModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={() => setShowLoginModal(false)}></div>
          <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-8 md:p-10 w-full max-w-md relative z-10 shadow-2xl animate-fade-in-up border border-stone-100 dark:border-stone-800">
            <button onClick={() => setShowLoginModal(false)} className={`absolute top-6 ${dir === 'rtl' ? 'left-6' : 'right-6'} p-2 text-stone-400 hover:text-stone-900 dark:hover:text-white bg-stone-100 dark:bg-stone-800 rounded-full transition-colors`}>
              <X size={20} />
            </button>

            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-teal-50 dark:from-emerald-900/40 dark:to-teal-900/20 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm border border-emerald-100 dark:border-emerald-800/50">
                <Landmark size={32} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-2xl font-black text-stone-900 dark:text-white mb-2">{language === 'ar' ? 'سجل دخولك أو أنشئ حساباً' : language === 'tr' ? 'Giriş Yap veya Üye Ol' : 'Log In or Sign Up'}</h2>
              <p className="text-stone-500 dark:text-stone-400 text-sm leading-relaxed">{t.login_subtitle}</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="w-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-3 transition-all hover:bg-stone-50 dark:hover:bg-stone-700 hover:shadow-md disabled:opacity-50"
              >
                {isLoggingIn ? (
                  <Loader2 className="animate-spin text-stone-500" />
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span>{language === 'ar' ? 'المتابعة باستخدام Google' : language === 'tr' ? 'Google ile Devam Et' : 'Continue with Google'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-stone-100 dark:border-stone-800">
              <p className="text-center text-[11px] text-stone-400 dark:text-stone-500 font-medium leading-relaxed">
                {language === 'ar' ? 'بمتابعتك، أنت توافق على شروط الخدمة وتؤكد قراءتك لسياسة الخصوصية الخاصة بنا.' : language === 'tr' ? 'Devam ederek Hizmet Şartlarımızı kabul etmiş ve Gizlilik Politikamızı okuduğunuzu onaylamış olursunuz.' : 'By continuing, you agree to our Terms of Service and acknowledge you have read our Privacy Policy.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;

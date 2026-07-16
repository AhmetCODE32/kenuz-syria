import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { Settings as SettingsIcon, Moon, Sun, Download, Trash2, MapPin, Bell, Wifi, UserX, Database, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const Settings: React.FC = () => {
  const { t, language, setLanguage, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  // Settings States
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [distanceUnit, setDistanceUnit] = useState<'km' | 'mi'>('km');
  
  const [notifications, setNotifications] = useState(() => {
    return localStorage.getItem('kenuz_notifications') === 'true';
  });
  
  const [dataSaver, setDataSaver] = useState(false);

  const handleToggleNotifications = async () => {
    const newVal = !notifications;
    
    if (newVal) {
      if (Capacitor.isNativePlatform()) {
        try {
          let permStatus = await PushNotifications.checkPermissions();
          if (permStatus.receive !== 'granted') {
            permStatus = await PushNotifications.requestPermissions();
          }
          if (permStatus.receive === 'granted') {
            await PushNotifications.register();
            setNotifications(true);
            localStorage.setItem('kenuz_notifications', 'true');
            alert(language === 'tr' ? 'Bildirimler başarıyla açıldı!' : 'Notifications enabled successfully!');
          } else {
            alert(language === 'tr' ? 'Bildirim izni reddedildi. Ayarlardan izin vermelisiniz.' : 'Permission denied. Please enable in settings.');
          }
        } catch (error) {
          console.error("Push notification error:", error);
          alert(language === 'tr' ? 'Bildirim sistemi başlatılamadı.' : 'Could not initialize notifications.');
        }
      } else {
        // Web fallback for testing UI
        setNotifications(true);
        localStorage.setItem('kenuz_notifications', 'true');
        alert(language === 'tr' ? '(Web) Bildirimler açık görünüyor ama sadece mobilde çalışır.' : '(Web) Notifications appear ON but only work on mobile.');
      }
    } else {
      setNotifications(false);
      localStorage.setItem('kenuz_notifications', 'false');
    }
  };

  const handleDownloadOffline = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      setIsOfflineReady(true);
    }, 2000);
  };

  const clearCache = () => {
    if (window.confirm(language === 'tr' ? 'Önbelleği temizlemek istediğinize emin misiniz?' : 'Are you sure you want to clear cache?')) {
      setIsOfflineReady(false);
      alert(language === 'tr' ? 'Önbellek temizlendi (45 MB)' : 'Cache cleared (45 MB)');
    }
  };

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => (
    <button 
      onClick={onChange}
      className={`relative w-14 h-8 rounded-full p-1 transition-colors ${checked ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-700'}`}
    >
      <div className={`w-6 h-6 rounded-full bg-white transition-transform ${checked ? (dir === 'rtl' ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'}`} />
    </button>
  );

  return (
    <div className={`min-h-screen bg-[#F8FAF9] dark:bg-stone-950 pb-24 font-sans animate-fade-in ${language === 'ar' ? "font-['Cairo']" : ""}`} dir={dir}>
      <Helmet>
        <title>{language === 'tr' ? 'Ayarlar' : language === 'ar' ? 'الإعدادات' : 'Settings'} | Kenuz Syria</title>
      </Helmet>
      
      <div className="bg-white dark:bg-stone-900 px-5 pt-16 pb-6 shadow-sm border-b border-stone-100 dark:border-stone-800">
        <h1 className="text-3xl font-black text-stone-900 dark:text-white flex items-center gap-3">
          <SettingsIcon size={28} className="text-emerald-500" />
          {language === 'tr' ? 'Ayarlar' : language === 'ar' ? 'الإعدادات' : 'Settings'}
        </h1>
      </div>

      <div className="p-5 space-y-8 mt-4">
        
        {/* Appearance & Language */}
        <div className="space-y-4">
          <h2 className="text-sm font-black text-stone-400 uppercase tracking-widest px-2">
             {language === 'tr' ? 'Görünüm & Dil' : language === 'ar' ? 'المظهر واللغة' : 'Appearance & Language'}
          </h2>
          <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-2 shadow-sm border border-stone-100 dark:border-stone-800 overflow-hidden">
            
            {/* Theme */}
            <div className="flex items-center justify-between p-4 border-b border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-500/10 text-orange-500 flex items-center justify-center">
                  {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-white text-lg">
                    {language === 'tr' ? 'Gece Modu' : language === 'ar' ? 'الوضع الليلي' : 'Dark Mode'}
                  </h3>
                </div>
              </div>
              <ToggleSwitch checked={theme === 'dark'} onChange={toggleTheme} />
            </div>

            {/* Language */}
            <div className="p-4">
              <div className="grid grid-cols-3 gap-2">
                {[ { code: 'tr', label: 'TR' }, { code: 'ar', label: 'AR' }, { code: 'en', label: 'EN' }].map((lang) => (
                  <button 
                    key={lang.code}
                    onClick={() => setLanguage(lang.code as 'tr' | 'ar' | 'en')}
                    className={`py-3 rounded-2xl font-black text-sm transition-colors ${
                      language === lang.code 
                        ? 'bg-emerald-500 text-white shadow-md' 
                        : 'bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="space-y-4">
          <h2 className="text-sm font-black text-stone-400 uppercase tracking-widest px-2">
             {language === 'tr' ? 'Tercihler' : language === 'ar' ? 'التفضيلات' : 'Preferences'}
          </h2>
          <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-2 shadow-sm border border-stone-100 dark:border-stone-800 overflow-hidden">
            
            {/* Units */}
            <div className="flex items-center justify-between p-4 border-b border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-white text-lg">
                    {language === 'tr' ? 'Ölçü Birimi' : language === 'ar' ? 'وحدة القياس' : 'Distance Unit'}
                  </h3>
                </div>
              </div>
              <div className="flex bg-stone-100 dark:bg-stone-800 rounded-xl p-1">
                <button onClick={() => setDistanceUnit('km')} className={`px-4 py-1.5 rounded-lg font-black text-xs transition-colors ${distanceUnit === 'km' ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-sm' : 'text-stone-500'}`}>KM</button>
                <button onClick={() => setDistanceUnit('mi')} className={`px-4 py-1.5 rounded-lg font-black text-xs transition-colors ${distanceUnit === 'mi' ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-sm' : 'text-stone-500'}`}>MI</button>
              </div>
            </div>

            {/* Notifications */}
            <div className="flex items-center justify-between p-4 border-b border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <Bell size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-white text-lg">
                    {language === 'tr' ? 'Bildirimler' : language === 'ar' ? 'الإشعارات' : 'Notifications'}
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">{language === 'tr' ? 'Yakındaki mekanları bildir' : 'Notify nearby places'}</p>
                </div>
              </div>
              <ToggleSwitch checked={notifications} onChange={handleToggleNotifications} />
            </div>

            {/* Data Saver */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                  <Wifi size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-white text-lg">
                    {language === 'tr' ? 'Veri Tasarrufu' : language === 'ar' ? 'توفير البيانات' : 'Data Saver'}
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">{language === 'tr' ? 'Düşük çözünürlüklü görseller' : 'Low quality images'}</p>
                </div>
              </div>
              <ToggleSwitch checked={dataSaver} onChange={() => setDataSaver(!dataSaver)} />
            </div>

          </div>
        </div>

        {/* Offline Mode */}
        <div className="space-y-4">
          <h2 className="text-sm font-black text-stone-400 uppercase tracking-widest px-2">
             {language === 'tr' ? 'Çevrimdışı' : language === 'ar' ? 'بدون إنترنت' : 'Offline Mode'}
          </h2>
          <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-4 shadow-sm border border-stone-100 dark:border-stone-800">
            {!isOfflineReady ? (
              <button onClick={handleDownloadOffline} disabled={isDownloading} className="w-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 font-black p-4 rounded-2xl flex items-center justify-center gap-3 active:scale-95 transition-transform">
                {isDownloading ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
                {isDownloading 
                  ? (language === 'tr' ? 'İndiriliyor (45 MB)...' : 'Downloading...') 
                  : (language === 'tr' ? 'Tüm Haritaları İndir' : 'Download All Maps')}
              </button>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="bg-emerald-500 text-white font-black p-4 rounded-2xl flex items-center justify-center gap-2">
                  <Database size={20} /> {language === 'tr' ? 'Çevrimdışı Kullanıma Hazır' : 'Ready for Offline'}
                </div>
                <button onClick={clearCache} className="text-stone-500 font-bold text-sm py-2">
                  {language === 'tr' ? 'Önbelleği Temizle (45 MB)' : 'Clear Cache (45 MB)'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Account & Privacy */}
        {user && (
          <div className="space-y-4">
            <h2 className="text-sm font-black text-red-400 uppercase tracking-widest px-2">
               {language === 'tr' ? 'Hesap' : language === 'ar' ? 'الحساب' : 'Account'}
            </h2>
            <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-2 shadow-sm border border-red-100 dark:border-red-900/30 overflow-hidden">
              <button className="w-full flex items-center gap-4 p-4 text-red-500 active:bg-red-50 dark:active:bg-red-500/10 transition-colors">
                <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
                  <UserX size={20} />
                </div>
                <h3 className="font-bold text-lg">{language === 'tr' ? 'Hesabı Sil' : 'Delete Account'}</h3>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Settings;

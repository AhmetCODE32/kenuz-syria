
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Image, MapPin, Type, FileText, Utensils, History, CheckCircle2, Loader2, X } from 'lucide-react';
import { doc, setDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';

interface AdminFormsProps {
  onSuccess: () => void;
}

const AdminForms: React.FC<AdminFormsProps> = ({ onSuccess }) => {
  const [activeTab, setActiveTab] = useState<'place' | 'food' | 'restaurant'>('place');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form states
  const [placeData, setPlaceData] = useState({
    id: '',
    name: '',
    nameEn: '',
    nameTr: '',
    category: 'History',
    location: 'دمشق',
    imageUrl: '',
    description: '',
    descriptionEn: '',
    descriptionTr: '',
    fullDescription: '',
    fullDescriptionEn: '',
    fullDescriptionTr: '',
    history: '',
    historyEn: '',
    historyTr: '',
    tips: '',
  });

  const [foodData, setFoodData] = useState({
    id: '',
    name: '',
    nameEn: '',
    nameTr: '',
    city: 'Damascus',
    category: 'Main',
    description: '',
    descriptionEn: '',
    descriptionTr: '',
    history: '',
    historyEn: '',
    historyTr: '',
    imageUrl: '',
  });

  const [resData, setResData] = useState({
    id: '',
    name: '',
    nameEn: '',
    nameTr: '',
    location: 'Damascus',
    cuisine: '',
    cuisineTr: '',
    priceRange: '$$',
    imageUrl: '',
    description: '',
    descriptionTr: '',
    address: '',
    phoneNumber: '',
  });

  // Smart ID Logic
  const getNextId = async (collectionName: string, prefix: string) => {
    try {
      const q = collection(db, collectionName);
      const snapshot = await getDocs(q);
      const count = snapshot.size;
      return `${prefix}${count + 1}`;
    } catch (e) {
      return `${prefix}${Date.now()}`;
    }
  };

  const handleSuggestId = async () => {
    if (activeTab === 'place') {
      const id = await getNextId('places_details', 'p');
      setPlaceData(prev => ({ ...prev, id }));
    } else if (activeTab === 'food') {
      const id = await getNextId('gastronomy', 'f');
      setFoodData(prev => ({ ...prev, id }));
    } else {
      const id = await getNextId('restaurants_details', 'r');
      setResData(prev => ({ ...prev, id }));
    }
  };

  const handlePlaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = placeData.id || `p${Date.now()}`;
      const docRef = doc(db, 'places_details', id);
      
      const payload = {
        ...placeData,
        id,
        updatedAt: new Date().toISOString(),
        translations: {
          ar: { name: placeData.name, fullDescription: placeData.fullDescription, history: placeData.history, tips: placeData.tips.split('\n') },
          en: { name: placeData.nameEn, fullDescription: placeData.fullDescriptionEn, history: placeData.historyEn, tips: placeData.tips.split('\n') },
          tr: { name: placeData.nameTr, fullDescription: placeData.fullDescriptionTr, history: placeData.historyTr, tips: placeData.tips.split('\n') },
        }
      };

      await setDoc(docRef, payload, { merge: true });
      setSuccess(true);
      setTimeout(() => { setSuccess(false); onSuccess(); }, 2000);
    } catch (err) {
      console.error(err);
      alert("Error saving place");
    } finally {
      setLoading(false);
    }
  };

  const handleFoodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = foodData.id || await getNextId('gastronomy', 'f');
      const docRef = doc(db, 'gastronomy', id);
      
      await setDoc(docRef, {
        ...foodData,
        id,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      
      setSuccess(true);
      setTimeout(() => { setSuccess(false); onSuccess(); }, 2000);
    } catch (err) {
      alert("Error saving food");
    } finally {
      setLoading(false);
    }
  };

  const handleResSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = resData.id || await getNextId('restaurants_details', 'r');
      const docRef = doc(db, 'restaurants_details', id);
      
      await setDoc(docRef, {
        ...resData,
        id,
        updatedAt: new Date().toISOString(),
        category: 'Restaurant'
      }, { merge: true });
      
      setSuccess(true);
      setTimeout(() => { setSuccess(false); onSuccess(); }, 2000);
    } catch (err) {
      alert("Error saving restaurant");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-stone-100 dark:bg-stone-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl px-6 py-4 font-medium transition-all outline-none";
  const labelClass = "text-[10px] font-black uppercase tracking-widest text-stone-400 mb-2 block ml-2";

  return (
    <div className="space-y-8">
      {/* Tab Switcher */}
      <div className="flex gap-2 p-1.5 bg-stone-100 dark:bg-stone-800 rounded-3xl overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('place')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'place' ? 'bg-white dark:bg-stone-700 shadow-lg text-indigo-600' : 'text-stone-500'}`}
        >
          <MapPin size={16} />
          Mekan
        </button>
        <button 
          onClick={() => setActiveTab('food')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'food' ? 'bg-white dark:bg-stone-700 shadow-lg text-orange-600' : 'text-stone-500'}`}
        >
          <Utensils size={16} />
          Yemek
        </button>
        <button 
          onClick={() => setActiveTab('restaurant')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'restaurant' ? 'bg-white dark:bg-stone-700 shadow-lg text-emerald-600' : 'text-stone-500'}`}
        >
          <Utensils size={16} />
          Restoran
        </button>
      </div>

      <div className="flex justify-end">
        <button 
          type="button"
          onClick={handleSuggestId}
          className="text-[10px] font-black text-indigo-500 hover:text-indigo-600 flex items-center gap-1 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-xl transition-all"
        >
          <Plus size={14} />
          Sıradaki ID'yi Öner
        </button>
      </div>

      {activeTab === 'place' ? (
        <form onSubmit={handlePlaceSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>ID (Sıradaki: pX)</label>
              <input value={placeData.id} onChange={e => setPlaceData({...placeData, id: e.target.value})} className={inputClass} placeholder="p141..." required />
            </div>
            <div>
              <label className={labelClass}>Mekan Adı (AR)</label>
              <input value={placeData.name} onChange={e => setPlaceData({...placeData, name: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Mekan Adı (EN)</label>
              <input value={placeData.nameEn} onChange={e => setPlaceData({...placeData, nameEn: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Mekan Adı (TR)</label>
              <input value={placeData.nameTr} onChange={e => setPlaceData({...placeData, nameTr: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select value={placeData.category} onChange={e => setPlaceData({...placeData, category: e.target.value})} className={inputClass}>
                <option value="History">Tarih</option>
                <option value="Museum">Müze</option>
                <option value="Nature">Doğa</option>
                <option value="City">Şehir</option>
                <option value="Religious">Dini</option>
                <option value="Fortress">Kale</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Görsel URL</label>
            <input value={placeData.imageUrl} onChange={e => setPlaceData({...placeData, imageUrl: e.target.value})} className={inputClass} placeholder="https://..." required />
          </div>

          <div>
            <label className={labelClass}>Açıklama (TR)</label>
            <textarea value={placeData.descriptionTr} onChange={e => setPlaceData({...placeData, descriptionTr: e.target.value})} className={inputClass} rows={3} required />
          </div>

          <div>
            <label className={labelClass}>Tarihçe (TR)</label>
            <textarea value={placeData.historyTr} onChange={e => setPlaceData({...placeData, historyTr: e.target.value})} className={inputClass} rows={4} required />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-6 rounded-[2rem] font-black text-lg transition-all flex items-center justify-center gap-3 ${success ? 'bg-green-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-200 dark:shadow-none'}`}
          >
            {loading ? <Loader2 size={24} className="animate-spin" /> : success ? <CheckCircle2 size={24} /> : <Plus size={24} />}
            {loading ? 'KAYDEDİLİYOR...' : success ? 'KAYDEDİLDİ!' : 'MEKANI SİSTEME EKLE'}
          </button>
        </form>
      ) : activeTab === 'food' ? (
        <form onSubmit={handleFoodSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>ID (Sıradaki: fX)</label>
              <input value={foodData.id} onChange={e => setFoodData({...foodData, id: e.target.value})} className={inputClass} placeholder="f141..." required />
            </div>
            <div>
              <label className={labelClass}>Yemek Adı (AR)</label>
              <input value={foodData.name} onChange={e => setFoodData({...foodData, name: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Yemek Adı (TR)</label>
              <input value={foodData.nameTr} onChange={e => setFoodData({...foodData, nameTr: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Şehir</label>
              <input value={foodData.city} onChange={e => setFoodData({...foodData, city: e.target.value})} className={inputClass} placeholder="دمشق, حلب..." required />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select value={foodData.category} onChange={e => setFoodData({...foodData, category: e.target.value as any})} className={inputClass}>
                <option value="Main">Ana Yemek</option>
                <option value="Sweet">Tatlı</option>
                <option value="Appetizer">Meze</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Görsel URL</label>
            <input value={foodData.imageUrl} onChange={e => setFoodData({...foodData, imageUrl: e.target.value})} className={inputClass} placeholder="https://..." required />
          </div>

          <div>
            <label className={labelClass}>Açıklama (TR)</label>
            <textarea value={foodData.descriptionTr} onChange={e => setFoodData({...foodData, descriptionTr: e.target.value})} className={inputClass} rows={3} required />
          </div>

          <div>
            <label className={labelClass}>Tarihçe ve Hikaye (TR)</label>
            <textarea value={foodData.historyTr} onChange={e => setFoodData({...foodData, historyTr: e.target.value})} className={inputClass} rows={4} required />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-6 rounded-[2rem] font-black text-lg transition-all flex items-center justify-center gap-3 ${success ? 'bg-green-500 text-white' : 'bg-orange-600 text-white hover:bg-orange-700 shadow-xl shadow-orange-200 dark:shadow-none'}`}
          >
            {loading ? <Loader2 size={24} className="animate-spin" /> : success ? <CheckCircle2 size={24} /> : <Plus size={24} />}
            {loading ? 'KAYDEDİLİYOR...' : success ? 'KAYDEDİLDİ!' : 'YEMEĞİ SİSTEME EKLE'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>ID (Sıradaki: rX)</label>
              <input value={resData.id} onChange={e => setResData({...resData, id: e.target.value})} className={inputClass} placeholder="r1..." required />
            </div>
            <div>
              <label className={labelClass}>Restoran Adı (AR)</label>
              <input value={resData.name} onChange={e => setResData({...resData, name: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Restoran Adı (TR)</label>
              <input value={resData.nameTr} onChange={e => setResData({...resData, nameTr: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Şehir</label>
              <select value={resData.location} onChange={e => setResData({...resData, location: e.target.value})} className={inputClass}>
                <option value="Damascus">Damascus (Şam)</option>
                <option value="Aleppo">Aleppo (Halep)</option>
                <option value="Homs">Homs (Humus)</option>
                <option value="Lattakia">Lattakia (Lazkiye)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Mutfak Türü (TR)</label>
              <input value={resData.cuisineTr} onChange={e => setResData({...resData, cuisineTr: e.target.value})} className={inputClass} placeholder="Suriye Mutfağı..." required />
            </div>
            <div>
              <label className={labelClass}>Fiyat Aralığı</label>
              <select value={resData.priceRange} onChange={e => setResData({...resData, priceRange: e.target.value as any})} className={inputClass}>
                <option value="$">$ (Ekonomik)</option>
                <option value="$$">$$ (Orta)</option>
                <option value="$$$">$$$ (Lüks)</option>
                <option value="$$$$">$$$$ (Çok Lüks)</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Görsel URL</label>
            <input value={resData.imageUrl} onChange={e => setResData({...resData, imageUrl: e.target.value})} className={inputClass} placeholder="https://..." required />
          </div>

          <div>
            <label className={labelClass}>Kısa Açıklama (TR)</label>
            <textarea value={resData.descriptionTr} onChange={e => setResData({...resData, descriptionTr: e.target.value})} className={inputClass} rows={2} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Adres (TR)</label>
              <input value={resData.address} onChange={e => setResData({...resData, address: e.target.value})} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Telefon</label>
              <input value={resData.phoneNumber} onChange={e => setResData({...resData, phoneNumber: e.target.value})} className={inputClass} required />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-6 rounded-[2rem] font-black text-lg transition-all flex items-center justify-center gap-3 ${success ? 'bg-green-500 text-white' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xl shadow-emerald-200 dark:shadow-none'}`}
          >
            {loading ? <Loader2 size={24} className="animate-spin" /> : success ? <CheckCircle2 size={24} /> : <Plus size={24} />}
            {loading ? 'KAYDEDİLİYOR...' : success ? 'KAYDEDİLDİ!' : 'RESTORANI SİSTEME EKLE'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AdminForms;

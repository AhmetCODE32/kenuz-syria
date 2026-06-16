<div align="center">

<img src="https://raw.githubusercontent.com/AhmetCODE32/kenuz-syria-images/main/p1.jpg" width="100%" style="border-radius: 30px; box-shadow: 0 20px 40px rgba(0,0,0,0.3);" alt="Kenuz Syria Hero" />

<br/>
<br/>

# Suriye Hazineleri

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_&_DB-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Gemini](https://img.shields.io/badge/Gemini-AI_Powered-8E75B2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)

<br/>

[English](README.md) | **Türkçe** | [العربية](README-AR.md)

<br/>
</div>

---

**Kenuz Syria**, Suriye'nin 10.000 yıllık zengin tarihi mirasını, mutfak kültürünü ve eşsiz coğrafyasını **Google Gemini AI**, **Framer Motion** ve **Firebase** gibi modern web teknolojileriyle harmanlayan, etkileşimli ve kapsamlı bir dijital keşif platformudur.

[Temel Özellikler](#özellikler) · [Mimari](#mimari) · [Yol Haritası](#yol-haritası) · [Geliştirici](#developer)

---

<a name="özellikler"></a>
## Temel Özellikler

<table>
<tr>
<td width="50%">

#### Yapay Zeka Seyahat Planlayıcı
- **Gemini AI Entegrasyonu** — Özel ilgi alanlarınıza ve sürenize göre saniyeler içinde kişiselleştirilmiş rota oluşturma.
- **Güvenli Çıktı (XSS Safe)** — Tüm AI yanıtları filtrelenerek zararlı kod enjeksiyonlarına karşı tam koruma sağlar.

</td>
<td width="50%">

#### Tam Çoklu Dil & RTL Sistemi
- **3 Farklı Dil** — İngilizce, Türkçe ve Arapça ile kusursuz yerelleştirme deneyimi.
- **Dinamik RTL** — Arapça seçildiğinde tüm arayüz, menüler ve bileşenler sağdan sola akacak şekilde otomatik optimize edilir.

</td>
</tr>
<tr>
<td width="50%">

#### Gelişmiş Keşif Modülü
- **Çift Görünüm Modu** — Mekanları modern 'Grid' kartlarıyla veya interaktif 'Harita' (Map) görünümü üzerinde keşfedin.
- **Derin Filtreleme** — Kategori (Müze, Doğa, Restoran) ve şehirlere göre anında çalışan güçlü arama ve filtreleme.

</td>
<td width="50%">

#### Sürükleyici Hikaye Formatı
- **Instagram Tarzı Hikayeler** — Tarihi mekanların ruhunu yansıtan dikey, tam ekran hikaye formatıyla görsel bir şölen.
- **Framer Animasyonları** — Her dokunuşta akıcı, tereyağı pürüzsüzlüğünde sayfa geçişleri.

</td>
</tr>
<tr>
<td width="50%">

#### Gastronomi Kültürü
- **Geleneksel Mutfak** — Binlerce yıllık Suriye mutfak kültürünün tarihi kökenleri ve lezzet sırları.
- **Restoran Rehberi** — Ülkenin en seçkin lezzet durakları, menü detayları ve mekan atmosferleri.

</td>
<td width="50%">

#### Gelişmiş Kullanıcı Yönetimi
- **Firebase Auth & DB** — Güvenli üyelik ve kişisel profil ekranları.
- **Yorumlar & Favoriler** — Mekanlara 5 yıldızlı değerlendirme yapma, favorilere ekleme ve Yönetici Yanıtlarını (Owner Reply) okuma.
- **Admin Sistem Araçları** — Sadece geliştiriciler için tek tıkla yerel JSON verilerini Firestore veritabanına senkronize etme.

</td>
</tr>
</table>

---

<a name="mimari"></a>
## Mimari ve İşleyiş

Sistem, yüksek performanslı bileşenlerin modüler bir uyum içinde çalışmasıyla tasarlanmıştır:

```mermaid
flowchart TD
    UI[Kullanıcı Arayüzü] -->|React 19 & Framer Motion| App[Kenuz Syria Uygulaması]
    App -->|Auth, DB & Storage| Firebase[(Firebase Servisleri)]
    App -->|AI Seyahat Planlayıcı| Gemini[Google Gemini API]
    
    style UI fill:#38B2AC,stroke:#fff,stroke-width:2px,color:#fff
    style App fill:#646CFF,stroke:#fff,stroke-width:2px,color:#fff
    style Firebase fill:#FFCA28,stroke:#fff,stroke-width:2px,color:#000
    style Gemini fill:#8E75B2,stroke:#fff,stroke-width:2px,color:#fff
```

---

<a name="yol-haritası"></a>
## Yol Haritası

- [x] Temel sayfaların (Explore, Gastronomi) oluşturulması
- [x] Firebase entegrasyonu (Kullanıcı giriş & Veritabanı senkronizasyonu)
- [x] Gemini AI Seyahat Planlayıcı Asistanı
- [x] SEO (Helmet) ve Güvenlik (XSS) onarımlarının tamamlanması
- [ ] Çevrimdışı okuma için tam PWA entegrasyonu
- [ ] Capacitor ile Native Android/iOS uygulamasının yayınlanması
- [ ] Tüm makaleler için AI destekli Sesli Okuma (Text-to-Speech)

<br/>
<br/>

---

<a name="developer"></a>
<div align="center">

## Geliştirici

<img src="https://img.shields.io/badge/Built_with-❤️-FF0040?style=for-the-badge" alt="Built with love"/>

### **Ahmet Seyceri**
#### Software Developer & Cultural Preservation Enthusiast

[![GitHub](https://img.shields.io/badge/GitHub-AhmetCODE32-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/AhmetCODE32)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ahmet_Seyceri-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ahmet-seyceri-2b8570327/)
[![Instagram](https://img.shields.io/badge/Instagram-unseen0__u-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/unseen0_u/)

<br/>

<sub>Kültürün beşiğini dünyayla paylaşmak için büyük bir tutkuyla hazırlandı 🌍</sub>

---

<sub>© 2026 Ahmet Seyceri — Kenuz Syria. Tüm Hakları Saklıdır.</sub>

</div>

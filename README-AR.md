<div align="center">

<img src="https://raw.githubusercontent.com/AhmetCODE32/kenuz-syria-images/main/p1.jpg" width="100%" style="border-radius: 30px; box-shadow: 0 20px 40px rgba(0,0,0,0.3);" alt="Kenuz Syria Hero" />

<br/>
<br/>

# كنوز سوريا

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_&_DB-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Gemini](https://img.shields.io/badge/Gemini-AI_Powered-8E75B2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)

<br/>

[English](README.md) | [Türkçe](README-TR.md) | **العربية**

<br/>
</div>

<div dir="rtl" align="right">

---

**كنوز سوريا** هي منصة رقمية شاملة للاستكشاف تدمج التراث التاريخي الغني لسوريا الممتد لـ 10,000 عام، وثقافة الطهي، والجغرافيا الفريدة مع تقنيات الويب الحديثة مثل **Google Gemini AI**، و **Framer Motion**، و **Firebase**.

<div align="right">
<a href="#الميزات">الميزات الرئيسية</a> · <a href="#الهيكلية">الهيكلية</a> · <a href="#خريطة-الطريق">خريطة الطريق</a> · <a href="#developer">المطور</a>
</div>

---

<a name="الميزات"></a>
## الميزات الرئيسية

<table>
<tr dir="rtl">
<td width="50%" align="right">

#### مخطط الرحلات بالذكاء الاصطناعي
- **تكامل Gemini AI** — إنشاء مسارات مخصصة في ثوانٍ بناءً على اهتماماتك المحددة ومدتك.
- **مخرجات آمنة (XSS Safe)** — يتم تصفية جميع استجابات الذكاء الاصطناعي لتوفير حماية كاملة ضد حقن الأكواد الضارة.

</td>
<td width="50%" align="right">

#### نظام متعدد اللغات و RTL بالكامل
- **3 لغات** — تجربة تعريب خالية من العيوب باللغات الإنجليزية والتركية والعربية.
- **RTL ديناميكي** — يقوم تلقائياً بتحسين الواجهة بأكملها والقوائم والمكونات لتتدفق من اليمين إلى اليسار عند اختيار اللغة العربية.

</td>
</tr>
<tr dir="rtl">
<td width="50%" align="right">

#### وحدة استكشاف متقدمة
- **وضع العرض المزدوج** — اكتشف الأماكن باستخدام بطاقات 'الشبكة' الحديثة أو عرض 'الخريطة' التفاعلي.
- **تصفية عميقة** — بحث وتصفية قوية حسب الفئة (متحف، طبيعة، مطعم) والمدن.

</td>
<td width="50%" align="right">

#### تنسيق القصة الغامر
- **قصص بأسلوب إنستغرام** — وليمة بصرية مع قصص رأسية بملء الشاشة تعكس روح المواقع التاريخية.
- **رسوم متحركة Framer** — انتقالات سلسة وانسيابية للصفحات مع كل لمسة.

</td>
</tr>
<tr dir="rtl">
<td width="50%" align="right">

#### ثقافة فن الطهي
- **المطبخ التقليدي** — الأصول التاريخية وأسرار النكهة لثقافة الطهي السورية القديمة.
- **دليل المطاعم** — أبرز أماكن تناول الطعام في البلاد، تفاصيل القائمة، والأجواء.

</td>
<td width="50%" align="right">

#### إدارة متقدمة للمستخدمين
- **Firebase Auth & DB** — عضوية آمنة وشاشات ملف شخصي.
- **التقييمات والمفضلة** — تقييم الأماكن بـ 5 نجوم، الإضافة إلى المفضلة، وقراءة ردود المالك.
- **أدوات نظام الإدارة** — مزامنة بيانات JSON المحلية مع قاعدة بيانات Firestore بنقرة واحدة للمطورين.

</td>
</tr>
</table>

---

<a name="الهيكلية"></a>
## الهيكلية وسير العمل

تم تصميم النظام بمكونات عالية الأداء تعمل بتناغم معياري:

```mermaid
flowchart TD
    UI[واجهة المستخدم] -->|React 19 & Framer Motion| App[تطبيق كنوز سوريا]
    App -->|Auth, DB & Storage| Firebase[(خدمات Firebase)]
    App -->|AI Trip Planner| Gemini[Google Gemini API]
    
    style UI fill:#38B2AC,stroke:#fff,stroke-width:2px,color:#fff
    style App fill:#646CFF,stroke:#fff,stroke-width:2px,color:#fff
    style Firebase fill:#FFCA28,stroke:#fff,stroke-width:2px,color:#000
    style Gemini fill:#8E75B2,stroke:#fff,stroke-width:2px,color:#fff
```

---

<a name="خريطة-الطريق"></a>
## خريطة الطريق

- [x] إنشاء الصفحات الأساسية (الاستكشاف، فن الطهي)
- [x] تكامل Firebase (تسجيل الدخول ومزامنة قاعدة البيانات)
- [x] مساعد تخطيط الرحلات Gemini AI
- [x] الانتهاء من إصلاحات SEO و الأمان (XSS)
- [ ] تكامل PWA الكامل للقراءة دون اتصال
- [ ] إصدار تطبيق Android/iOS أصلي عبر Capacitor
- [ ] تحويل النص إلى كلام مدعوم بالذكاء الاصطناعي لجميع المقالات

</div>

<br/>
<br/>

---

<a name="developer"></a>
<div align="center" dir="ltr">

## Developer

<img src="https://img.shields.io/badge/Built_with-❤️-FF0040?style=for-the-badge" alt="Built with love"/>

### **Ahmet Seyceri**
#### Software Developer & Cultural Preservation Enthusiast

[![GitHub](https://img.shields.io/badge/GitHub-AhmetCODE32-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/AhmetCODE32)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ahmet_Seyceri-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ahmet-seyceri-2b8570327/)
[![Instagram](https://img.shields.io/badge/Instagram-unseen0__u-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/unseen0_u/)

<br/>

<sub>تم صنعه بشغف لمشاركة مهد الثقافة مع العالم 🌍</sub>

---

<sub>© 2026 Ahmet Seyceri — Kenuz Syria. All Rights Reserved.</sub>

</div>

<div align="center">

<img src="https://raw.githubusercontent.com/AhmetCODE32/kenuz-syria-images/main/p1.jpg" width="100%" style="border-radius: 30px; box-shadow: 0 20px 40px rgba(0,0,0,0.3);" alt="Kenuz Syria Hero" />

<br/>
<br/>

# Kenuz Syria

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_&_DB-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Gemini](https://img.shields.io/badge/Gemini-AI_Powered-8E75B2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)

<br/>

**English** | [Türkçe](README-TR.md) | [العربية](README-AR.md)

<br/>
</div>

---

**Kenuz Syria** is a comprehensive digital exploration platform that blends Syria's rich 10,000-year historical heritage, culinary culture, and unique geography with modern web technologies like **Google Gemini AI**, **Framer Motion**, and **Firebase**.

[Features](#features) · [Architecture](#architecture) · [Roadmap](#roadmap) · [Developer](#developer)

---

<a name="features"></a>
## Key Features

<table>
<tr>
<td width="50%">

#### AI Trip Planner
- **Gemini AI Integration** — Generates personalized itineraries in seconds based on your specific interests and duration.
- **Secure Output (XSS Safe)** — All AI responses are filtered to provide full protection against malicious code injections.

</td>
<td width="50%">

#### Full Multilingual & RTL System
- **3 Languages** — Flawless localization experience in English, Turkish, and Arabic.
- **Dynamic RTL** — Automatically optimizes the entire interface, menus, and components to flow right-to-left when Arabic is selected.

</td>
</tr>
<tr>
<td width="50%">

#### Advanced Explore Module
- **Dual View Mode** — Discover places with modern 'Grid' cards or an interactive 'Map' view.
- **Deep Filtering** — Powerful search and filtering by category (Museum, Nature, Restaurant) and cities.

</td>
<td width="50%">

#### Immersive Story Format
- **Instagram-Style Stories** — A visual feast with vertical, full-screen stories reflecting the spirit of historical sites.
- **Framer Animations** — Fluid, butter-smooth page transitions with every touch.

</td>
</tr>
<tr>
<td width="50%">

#### Gastronomy Culture
- **Traditional Cuisine** — Historical origins and flavor secrets of the ancient Syrian culinary culture.
- **Restaurant Guide** — The country's most exclusive dining spots, menu details, and atmospheres.

</td>
<td width="50%">

#### Advanced User Management
- **Firebase Auth & DB** — Secure membership and personal profile screens.
- **Reviews & Favorites** — Rate places with 5 stars, add to favorites, and read Owner Replies.
- **Admin System Tools** — One-click synchronization of local JSON data to the Firestore database for developers.

</td>
</tr>
</table>

---

<a name="architecture"></a>
## Architecture & Workflow

The system is designed with high-performance components working in modular harmony:

```mermaid
flowchart TD
    UI[User Interface] -->|React 19 & Framer Motion| App[Kenuz Syria Application]
    App -->|Auth, DB & Storage| Firebase[(Firebase Services)]
    App -->|AI Trip Planner| Gemini[Google Gemini API]
    
    style UI fill:#38B2AC,stroke:#fff,stroke-width:2px,color:#fff
    style App fill:#646CFF,stroke:#fff,stroke-width:2px,color:#fff
    style Firebase fill:#FFCA28,stroke:#fff,stroke-width:2px,color:#000
    style Gemini fill:#8E75B2,stroke:#fff,stroke-width:2px,color:#fff
```

---

<a name="roadmap"></a>
## Roadmap

- [x] Creation of core pages (Explore, Gastronomy)
- [x] Firebase integration (User login & DB sync)
- [x] Gemini AI Trip Planner Assistant
- [x] Completion of SEO (Helmet) and Security (XSS) fixes
- [ ] Full PWA integration for offline reading
- [ ] Native Android/iOS app release via Capacitor
- [ ] AI-powered Text-to-Speech for all articles

<br/>
<br/>

---

<a name="developer"></a>
<div align="center">

## Developer

<img src="https://img.shields.io/badge/Built_with-❤️-FF0040?style=for-the-badge" alt="Built with love"/>

### **Ahmet Seyceri**
#### Software Developer & Cultural Preservation Enthusiast

[![GitHub](https://img.shields.io/badge/GitHub-AhmetCODE32-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/AhmetCODE32)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ahmet_Seyceri-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ahmet-seyceri-2b8570327/)
[![Instagram](https://img.shields.io/badge/Instagram-unseen0__u-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/unseen0_u/)

<br/>

<sub>Crafted with passion to share the cradle of culture with the world 🌍</sub>

---

<sub>© 2026 Ahmet Seyceri — Kenuz Syria. All Rights Reserved.</sub>

</div>

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../contexts/LanguageContext';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  path?: string;
  type?: 'website' | 'article' | 'place' | 'restaurant' | 'food';
  schema?: Record<string, any> | Array<Record<string, any>>;
}

const DOMAIN = 'https://kenuzsyria.com';
const DEFAULT_IMAGE = 'https://raw.githubusercontent.com/AhmetCODE32/kenuz-syria-images/main/p1.jpg';

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  image = DEFAULT_IMAGE,
  path = '',
  type = 'website',
  schema,
}) => {
  const { language } = useLanguage();

  // Normalize path (ensure leading slash and strip query/hash for canonical)
  const cleanPath = path ? (path.startsWith('/') ? path : `/${path}`).split('?')[0].split('#')[0] : '';
  const canonicalUrl = `${DOMAIN}${cleanPath === '/' ? '' : cleanPath}`;
  
  const siteTitle = 'كنوز سوريا | Kenuz Syria';
  const fullTitle = title 
    ? (title.includes('Kenuz Syria') || title.includes('كنوز سوريا') ? title : `${title} | ${siteTitle}`)
    : 'كنوز سوريا | Kenuz Syria - دليل سوريا السياحي والتاريخي';

  const metaDescription = description || (
    language === 'tr' 
      ? 'Kenuz Syria - Suriye’nin tarihi mekanlarını, müzelerini, kalelerini ve geleneksel mutfağını yapay zeka rehberiyle keşfedin.'
      : language === 'ar'
      ? 'موقع كنوز سوريا (Kenuz Syria) هو الدليل السياحي والتاريخي الشامل لاستكشاف معالم سوريا، المتاحف، القلاع، والأطباق الشعبية.'
      : 'Kenuz Syria is the comprehensive tourism and historical guide to explore Syrian landmarks, museums, citadels, and traditional gastronomy.'
  );

  const fullImageUrl = image.startsWith('http') ? image : `${DOMAIN}${image.startsWith('/') ? '' : '/'}${image}`;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={metaDescription} />

      {/* Canonical Link - Crucial for solving Google duplicate content warnings */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Language Alternates (hrefLang) */}
      <link rel="alternate" hrefLang="ar" href={`${canonicalUrl}${cleanPath ? '?lang=ar' : '/?lang=ar'}`} />
      <link rel="alternate" hrefLang="tr" href={`${canonicalUrl}${cleanPath ? '?lang=tr' : '/?lang=tr'}`} />
      <link rel="alternate" hrefLang="en" href={`${canonicalUrl}${cleanPath ? '?lang=en' : '/?lang=en'}`} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type === 'article' ? 'article' : 'website'} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={fullImageUrl} />
      <meta property="og:site_name" content="كنوز سوريا - Kenuz Syria" />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonicalUrl} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={metaDescription} />
      <meta property="twitter:image" content={fullImageUrl} />

      {/* Structured Data (Schema.org JSON-LD) */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(Array.isArray(schema) ? schema : schema)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;

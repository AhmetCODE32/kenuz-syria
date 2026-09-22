import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.resolve(__dirname, '../dist');
const publicDir = path.resolve(__dirname, '../public');
const dataDir = path.resolve(__dirname, '../data');

function extractDataFromTS(filePath, defaultType = 'place') {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const items = [];
  
  const objects = content.split('{');
  
  for (let i = 1; i < objects.length; i++) {
    const objText = objects[i].split('}')[0];
    
    // Extract ID
    const idMatch = objText.match(/id:\s*['"]([^'"]+)['"]/);
    if (!idMatch) continue;
    const id = idMatch[1];
    
    // Extract Name
    const nameMatch = objText.match(/name:\s*['"]([^'"]+)['"]/);
    const name = nameMatch ? nameMatch[1] : `${defaultType} ${id}`;
    
    // Extract Description
    const descMatch = objText.match(/description:\s*['"]([^'"]+)['"]/);
    const description = descMatch ? descMatch[1] : 'Discover this amazing Syrian heritage on Kenuz Syria.';
    
    // Extract ImageUrl
    const imgMatch = objText.match(/imageUrl:\s*['"]([^'"]+)['"]/);
    let imageUrl = imgMatch ? imgMatch[1] : '';
    if (!imageUrl || imageUrl.trim() === '') {
      imageUrl = 'https://raw.githubusercontent.com/AhmetCODE32/kenuz-syria-images/main/p1.jpg';
    }
    
    items.push({ id, name, description, imageUrl, type: defaultType });
  }
  
  return items;
}

async function run() {
  console.log('🚀 Starting Unified SEO & Sitemap Generation...');
  
  // 1. Extract All Items
  let allItems = [];
  
  // A. Places
  try {
    const placesPath = path.join(dataDir, 'placesData.ts');
    const places = extractDataFromTS(placesPath, 'place');
    console.log(`✅ Extracted ${places.length} places from placesData.ts`);
    allItems.push(...places.map(p => ({ ...p, route: `/place/${p.id}` })));
  } catch (err) {
    console.error('Error reading placesData.ts', err);
  }

  // B. Restaurants
  try {
    const restPath = path.join(dataDir, 'seed/restaurants/ar.ts');
    if (fs.existsSync(restPath)) {
      const rests = extractDataFromTS(restPath, 'restaurant');
      console.log(`✅ Extracted ${rests.length} restaurants from ar.ts`);
      allItems.push(...rests.map(p => ({ ...p, route: `/restaurant/${p.id}` })));
    }
  } catch (err) {
    console.error('Error reading restaurants', err);
  }

  // C. Food Items
  try {
    const foodPath = path.join(dataDir, 'foodData.ts');
    if (fs.existsSync(foodPath)) {
      const foods = extractDataFromTS(foodPath, 'food');
      console.log(`✅ Extracted ${foods.length} foods from foodData.ts`);
      allItems.push(...foods.map(f => ({ ...f, route: `/food/${f.id}` })));
    }
  } catch (err) {
    console.error('Error reading foodData.ts', err);
  }

  // 2. Generate Static SEO Pages (if dist exists)
  if (fs.existsSync(distDir)) {
    const indexHtmlPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexHtmlPath)) {
      const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
      let generatedPages = 0;

      for (const item of allItems) {
        const targetDir = path.join(distDir, item.route.substring(1));
        fs.mkdirSync(targetDir, { recursive: true });
        
        const targetHtmlPath = path.join(targetDir, 'index.html');
        const title = `${item.name} | كنوز سوريا - Kenuz Syria`;
        const canonicalUrl = `https://kenuzsyria.com${item.route}`;
        const fullImageUrl = item.imageUrl.startsWith('http') ? item.imageUrl : `https://kenuzsyria.com${item.imageUrl.startsWith('/') ? '' : '/'}${item.imageUrl}`;
        
        // Schema.org structured data based on item type
        let jsonLd;
        if (item.type === 'restaurant') {
          jsonLd = {
            "@context": "https://schema.org",
            "@type": "Restaurant",
            "name": item.name,
            "description": item.description,
            "image": fullImageUrl && !fullImageUrl.endsWith('/') ? fullImageUrl : 'https://kenuzsyria.com/logo.png',
            "url": canonicalUrl,
            "servesCuisine": "Syrian",
            "address": {
              "@type": "PostalAddress",
              "addressCountry": "SY"
            }
          };
        } else if (item.type === 'food') {
          jsonLd = {
            "@context": "https://schema.org",
            "@type": "Recipe",
            "name": item.name,
            "headline": item.name,
            "description": item.description,
            "image": fullImageUrl && !fullImageUrl.endsWith('/') ? fullImageUrl : 'https://kenuzsyria.com/logo.png',
            "url": canonicalUrl,
            "recipeCuisine": "Syrian",
            "author": {
              "@type": "Organization",
              "name": "Kenuz Syria"
            }
          };
        } else {
          jsonLd = {
            "@context": "https://schema.org",
            "@type": "TouristAttraction",
            "name": item.name,
            "description": item.description,
            "image": fullImageUrl && !fullImageUrl.endsWith('/') ? fullImageUrl : 'https://kenuzsyria.com/logo.png',
            "url": canonicalUrl,
            "isAccessibleForFree": true,
            "publicAccess": true
          };
        }

        const metaTags = `
    <title>${title}</title>
    <meta name="description" content="${item.description}" />
    <link rel="canonical" href="${canonicalUrl}" />
    
    <!-- Multi-language SEO (hreflang) -->
    <link rel="alternate" hreflang="ar" href="${canonicalUrl}?lang=ar" />
    <link rel="alternate" hreflang="tr" href="${canonicalUrl}?lang=tr" />
    <link rel="alternate" hreflang="en" href="${canonicalUrl}?lang=en" />
    <link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />

    <!-- Open Graph / Facebook / WhatsApp -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${item.description}" />
    <meta property="og:image" content="${fullImageUrl}" />
    <meta property="og:site_name" content="كنوز سوريا - Kenuz Syria" />
    
    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image" />
    <meta property="twitter:url" content="${canonicalUrl}" />
    <meta property="twitter:title" content="${title}" />
    <meta property="twitter:description" content="${item.description}" />
    <meta property="twitter:image" content="${fullImageUrl}" />

    <!-- JSON-LD Structured Data -->
    <script type="application/ld+json">
    ${JSON.stringify(jsonLd)}
    </script>
        `;
        
        let newHtml = baseHtml
          .replace(/<title>.*?<\/title>/gi, '')
          .replace(/<meta\s+name=["']description["'][^>]*>/gi, '')
          .replace(/<meta\s+name=["']title["'][^>]*>/gi, '')
          .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
          .replace(/<link\s+rel=["']alternate["'][^>]*>/gi, '')
          .replace(/<meta\s+property=["']og:[^"']*["'][^>]*>/gi, '')
          .replace(/<meta\s+property=["']twitter:[^"']*["'][^>]*>/gi, '')
          .replace(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/gi, '');

        newHtml = newHtml.replace('</head>', `${metaTags}\n  </head>`);
        
        fs.writeFileSync(targetHtmlPath, newHtml);
        generatedPages++;
      }
      console.log(`✅ Generated ${generatedPages} static SEO prerendered pages with canonical tags!`);
    }
  }

  // 3. Generate Complete Sitemap
  const dateStr = new Date().toISOString().split('T')[0];
  
  let sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://kenuzsyria.com/</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://kenuzsyria.com/explore</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://kenuzsyria.com/restaurants</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://kenuzsyria.com/gastronomy</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://kenuzsyria.com/plan</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://kenuzsyria.com/about</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>https://kenuzsyria.com/privacy</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
`;

  for (const item of allItems) {
    const priority = item.type === 'place' ? '0.8' : item.type === 'restaurant' ? '0.7' : '0.6';
    sitemapContent += `  <url>
    <loc>https://kenuzsyria.com${item.route}</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>\n`;
  }
  
  sitemapContent += `</urlset>`;
  
  // Write sitemap to both public and dist
  const publicSitemapPath = path.join(publicDir, 'sitemap.xml');
  fs.writeFileSync(publicSitemapPath, sitemapContent);

  if (fs.existsSync(distDir)) {
    const distSitemapPath = path.join(distDir, 'sitemap.xml');
    fs.writeFileSync(distSitemapPath, sitemapContent);
  }

  console.log(`✅ Generated comprehensive sitemap.xml with ${allItems.length + 7} URLs!`);
  console.log('🎉 SEO Optimization Complete!');
}

run();

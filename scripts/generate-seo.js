import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.resolve(__dirname, '../dist');
const dataDir = path.resolve(__dirname, '../data');

// Regular expressions to extract basic information
// Looking for patterns like: id: 'p1', name: '...', description: '...', imageUrl: '...'
function extractDataFromTS(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const items = [];
  
  // We'll split the file by "{" to find objects and then extract their properties
  const objects = content.split('{');
  
  for (let i = 1; i < objects.length; i++) {
    const objText = objects[i].split('}')[0]; // Simple block extraction
    
    // Extract ID
    const idMatch = objText.match(/id:\s*['"]([^'"]+)['"]/);
    if (!idMatch) continue;
    const id = idMatch[1];
    
    // Extract Name
    const nameMatch = objText.match(/name:\s*['"]([^'"]+)['"]/);
    const name = nameMatch ? nameMatch[1] : `Place ${id}`;
    
    // Extract Description
    // We use a broader regex since description can be long or have newlines (though usually it doesn't)
    const descMatch = objText.match(/description:\s*['"]([^'"]+)['"]/);
    const description = descMatch ? descMatch[1] : 'Discover this amazing place in Syria.';
    
    // Extract ImageUrl
    const imgMatch = objText.match(/imageUrl:\s*['"]([^'"]+)['"]/);
    const imageUrl = imgMatch ? imgMatch[1] : '/images/hero-1.jpg';
    
    items.push({ id, name, description, imageUrl });
  }
  
  return items;
}

async function run() {
  console.log('🚀 Starting SEO & Sitemap Generation...');
  
  if (!fs.existsSync(distDir)) {
    console.error('❌ dist directory not found! Please run "npm run build" first.');
    return;
  }
  
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.error('❌ dist/index.html not found!');
    return;
  }
  
  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
  
  // 1. Extract Places
  let allItems = [];
  
  try {
    const placesPath = path.join(dataDir, 'placesData.ts');
    const places = extractDataFromTS(placesPath);
    console.log(`✅ Extracted ${places.length} places from placesData.ts`);
    allItems.push(...places.map(p => ({ ...p, route: `/place/${p.id}` })));
  } catch (err) {
    console.error('Error reading placesData.ts', err);
  }

  // Extract Restaurants (using Arabic as base for SEO)
  try {
    const restPath = path.join(dataDir, 'seed/restaurants/ar.ts');
    if (fs.existsSync(restPath)) {
      const rests = extractDataFromTS(restPath);
      console.log(`✅ Extracted ${rests.length} restaurants from ar.ts`);
      allItems.push(...rests.map(p => ({ ...p, route: `/restaurant/${p.id}` })));
    }
  } catch (err) {
    console.error('Error reading restaurants', err);
  }

  // 2. Generate Static SEO Pages
  let generatedPages = 0;
  for (const item of allItems) {
    // Determine target directory: dist/place/p1
    const targetDir = path.join(distDir, item.route.substring(1));
    fs.mkdirSync(targetDir, { recursive: true });
    
    const targetHtmlPath = path.join(targetDir, 'index.html');
    
    // Replace meta tags in HTML
    // We are looking for <title> and Open Graph tags. Since Vite default doesn't have all OG tags, we'll inject them before </head>
    const title = `${item.name} | كنوز سوريا - Kenuz Syria`;
    const fullImageUrl = item.imageUrl.startsWith('http') ? item.imageUrl : `https://kenuzsyria.com${item.imageUrl}`;
    
    const metaTags = `
    <title>${title}</title>
    <meta name="description" content="${item.description}" />
    
    <!-- Open Graph / Facebook / WhatsApp -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://kenuzsyria.com${item.route}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${item.description}" />
    <meta property="og:image" content="${fullImageUrl}" />
    
    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image" />
    <meta property="twitter:url" content="https://kenuzsyria.com${item.route}" />
    <meta property="twitter:title" content="${title}" />
    <meta property="twitter:description" content="${item.description}" />
    <meta property="twitter:image" content="${fullImageUrl}" />
    `;
    
    // Replace existing title and inject our meta tags
    let newHtml = baseHtml.replace(/<title>.*?<\/title>/, '');
    newHtml = newHtml.replace('</head>', `${metaTags}\n  </head>`);
    
    // Inject content directly into the body for Googlebot to read without JS
    const seoContent = `
      <div id="seo-content" style="display: none;">
        <h1>${title}</h1>
        <p>${item.description}</p>
        <img src="${fullImageUrl}" alt="${title}" />
      </div>
    `;
    newHtml = newHtml.replace('<div id="root"></div>', `<div id="root">${seoContent}</div>`);
    
    fs.writeFileSync(targetHtmlPath, newHtml);
    generatedPages++;
  }
  
  console.log(`✅ Generated ${generatedPages} static SEO pages for WhatsApp/Facebook previews!`);
  
  // 3. Generate Sitemap
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const dateStr = new Date().toISOString().split('T')[0];
  
  let sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://kenuzsyria.com/</loc><lastmod>${dateStr}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://kenuzsyria.com/explore</loc><lastmod>${dateStr}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>
  <url><loc>https://kenuzsyria.com/restaurants</loc><lastmod>${dateStr}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>
  <url><loc>https://kenuzsyria.com/gastronomy</loc><lastmod>${dateStr}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://kenuzsyria.com/plan</loc><lastmod>${dateStr}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://kenuzsyria.com/about</loc><lastmod>${dateStr}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>
`;

  for (const item of allItems) {
    sitemapContent += `  <url><loc>https://kenuzsyria.com${item.route}</loc><lastmod>${dateStr}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>\n`;
  }
  
  sitemapContent += `</urlset>`;
  
  fs.writeFileSync(sitemapPath, sitemapContent);
  console.log(`✅ Generated comprehensive sitemap.xml with ${allItems.length + 6} URLs!`);
  console.log('🎉 SEO Optimization Complete!');
}

run();

/* Construit le site dans dist/.  Sur Render : commande « node build.mjs », dossier « dist ».
   Variables facultatives : RELAY_URL, GEMINI_API_KEY, SITE_URL, GOOGLE_VERIFICATION. */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const env = process.env;
const SITE = (env.SITE_URL || env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
const RELAY = (env.RELAY_URL || '').trim().replace(/\/+$/, '');
const KEY = (env.GEMINI_API_KEY || '').trim();
const VERIF = (env.GOOGLE_VERIFICATION || '').trim();
const OUT = 'dist';
const SKIP = new Set(['build.mjs', 'relais-cloudflare.js']);
const KEEP = /\.(html|css|js|webmanifest|png|svg|webp|woff2|mp3|txt|xml|ico)$/i;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
const files = readdirSync('.').filter(f => !SKIP.has(f) && KEEP.test(f) && statSync(f).isFile());
for (const f of files) copyFileSync(f, `${OUT}/${f}`);
const read = f => readFileSync(`${OUT}/${f}`, 'utf8');
const write = (f, s) => writeFileSync(`${OUT}/${f}`, s);
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

if (RELAY || KEY) {
  write('config.js', `window.SIRAJ_CONFIG = ${JSON.stringify({ RELAY_URL: RELAY, API_KEY: RELAY ? '' : KEY })};\n`);
  console.log(RELAY ? 'IA : par le relais (la clé n’est pas dans le site).' : 'IA : clé placée dans le site, visible par les visiteurs. Un relais est conseillé.');
} else console.log('Attention : ni RELAY_URL ni GEMINI_API_KEY. L’IA en ligne sera désactivée.');

const pages = files.filter(f => f.endsWith('.html') && f !== '404.html' && !/^google[\w-]+\.html$/.test(f));
for (const f of pages) {
  let html = read(f);
  if (SITE) {
    const url = SITE + '/' + (f === 'index.html' ? '' : f);
    const tags = [
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${SITE}/og.png">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta name="twitter:image" content="${SITE}/og.png">`
    ];
    if (VERIF) tags.push(`<meta name="google-site-verification" content="${attr(VERIF)}">`);
    html = html.replace('<!--seo-->', tags.join('\n')).replaceAll('%SITE%', SITE);
    if (f === 'index.html') html = html.replace('"@type": "WebApplication",', `"@type": "WebApplication", "url": "${SITE}/", "image": "${SITE}/og.png",`);
  } else html = html.replace('<!--seo-->', '').replaceAll('%SITE%/', './');
  write(f, html);
}

if (SITE) {
  const day = new Date().toISOString().slice(0, 10);
  write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map(f => `  <url><loc>${SITE}/${f === 'index.html' ? '' : f}</loc><lastmod>${day}</lastmod></url>`).join('\n') + '\n</urlset>\n');
  write('robots.txt', read('robots.txt') + `\nSitemap: ${SITE}/sitemap.xml\n`);
  write('llms.txt', read('llms.txt').replaceAll('](./', `](${SITE}/`));
} else console.log('Attention : adresse du site inconnue, pas de sitemap. Ajoute la variable SITE_URL.');

/* Nouvelle version dès qu’un fichier change. */
const hash = createHash('sha256');
for (const f of readdirSync(OUT).sort()) if (f !== 'sw.js') hash.update(f).update(readFileSync(`${OUT}/${f}`));
write('sw.js', read('sw.js').replace(/const VERSION='[^']*';/, `const VERSION='${hash.digest('hex').slice(0, 12)}';`));
console.log(`Site construit dans ${OUT}/ (${readdirSync(OUT).length} fichiers)${SITE ? ' pour ' + SITE : ''}.`);

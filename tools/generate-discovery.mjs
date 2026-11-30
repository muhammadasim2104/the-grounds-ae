import { readFileSync, writeFileSync } from 'node:fs';

const origin = 'https://the-grounds.ae';
const slugs = ['', 'townhouses', 'villas', 'location', 'prices', 'brochure', 'floor-plans', 'payment-plans', 'price-list'];
const xml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const page = (slug, arabic) => origin + (arabic ? '/ar' + (slug ? '/' + slug : '') : '/' + slug);
let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
let images = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';
for (const slug of slugs) {
  for (const arabic of [false, true]) {
    const url = page(slug, arabic);
    sitemap += `  <url><loc>${url}</loc><xhtml:link rel="alternate" hreflang="en" href="${page(slug, false)}"/><xhtml:link rel="alternate" hreflang="ar" href="${page(slug, true)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${page(slug, false)}"/></url>\n`;
    const filename = `${arabic ? 'ar/' : ''}${slug || 'index'}.html`;
    const html = readFileSync(filename, 'utf8');
    const found = new Set();
    for (const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)) {
      const src = match[1].replace(/^\//, '');
      if (!src.startsWith('assets/')) continue;
      found.add(origin + '/' + src);
    }
    if (found.size) images += `  <url><loc>${url}</loc>${[...found].map(src => `<image:image><image:loc>${xml(src)}</image:loc></image:image>`).join('')}</url>\n`;
  }
}
writeFileSync('sitemap.xml', sitemap + '</urlset>\n');
writeFileSync('image-sitemap.xml', images + '</urlset>\n');

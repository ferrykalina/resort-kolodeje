const fs = require('fs');

const extraUrls = [
  'https://www.resortkolodeje.cz/spolecensky-sal/',
  'https://www.resortkolodeje.cz/restaurace/',
  'https://www.resortkolodeje.cz/pujcovna/',
  'https://www.resortkolodeje.cz/obcerstveni-mini-zoo/',
  'https://www.resortkolodeje.cz/pro-rodiny/',
  'https://www.resortkolodeje.cz/o-resortu/',
  'https://www.resortkolodeje.cz/tipy-na-vylety/'
];

function cleanHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8230;/g, '…')
    .replace(/\s+/g, ' ')
    .trim();
}

async function add() {
  const data = JSON.parse(fs.readFileSync('scraped_all_pages.json', 'utf8'));
  for (const u of extraUrls) {
    try {
      const res = await fetch(u);
      const html = await res.text();
      const titleMatch = html.match(/<title>(.*?)<\/title>/i);
      const title = titleMatch ? cleanHtml(titleMatch[1]) : '';
      const contentMatch = html.match(/<main[\s\S]*?<\/main>/i) || html.match(/<article[\s\S]*?<\/article>/i);
      const text = contentMatch ? cleanHtml(contentMatch[0]) : cleanHtml(html).slice(0, 3000);
      data[u] = { title, text };
      console.log('Fetched:', u);
    } catch(e) {
      console.error('Error:', u, e.message);
    }
  }
  fs.writeFileSync('scraped_all_pages.json', JSON.stringify(data, null, 2), 'utf8');
  console.log('Updated scraped_all_pages.json with all 17 pages!');
}
add();

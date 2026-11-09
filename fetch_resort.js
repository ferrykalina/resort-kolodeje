const https = require('https');
const fs = require('fs');

const urls = [
  'https://www.resortkolodeje.cz/',
  'https://www.resortkolodeje.cz/chatky-u-reky/',
  'https://www.resortkolodeje.cz/hotel/',
  'https://www.resortkolodeje.cz/bowling/',
  'https://www.resortkolodeje.cz/akce-a-eventy/',
  'https://www.resortkolodeje.cz/aktuality/'
];

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ url, data }));
    }).on('error', reject);
  });
}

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

async function run() {
  const results = {};
  for (const u of urls) {
    try {
      console.log('Fetching ' + u + '...');
      const res = await fetchUrl(u);
      const title = (res.data.match(/<title>(.*?)<\/title>/i) || [])[1] || '';
      
      // Image srcs
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
      const images = [];
      let match;
      while ((match = imgRegex.exec(res.data)) !== null) {
        images.push(match[1]);
      }

      // Background images in style
      const bgRegex = /url\(["']?([^"')]+)["']?\)/gi;
      while ((match = bgRegex.exec(res.data)) !== null) {
        if (!match[1].startsWith('data:')) {
          images.push(match[1]);
        }
      }

      // Main content
      const mainRegex = /<main[\s\S]*?<\/main>|<article[\s\S]*?<\/article>/gi;
      const mainMatches = [];
      while ((match = mainRegex.exec(res.data)) !== null) {
        mainMatches.push(cleanHtml(match[0]));
      }

      results[u] = {
        title: cleanHtml(title),
        images: [...new Set(images)],
        text: mainMatches.join('\n\n') || cleanHtml(res.data).slice(0, 3000)
      };
    } catch (err) {
      console.error('Error with ' + u, err.message);
      results[u] = { error: err.message };
    }
  }

  fs.writeFileSync('scraped_raw.json', JSON.stringify(results, null, 2), 'utf8');
  console.log('Done! Wrote scraped_raw.json');
}

run();

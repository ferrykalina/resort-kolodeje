const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const urls = [
  'https://www.resortkolodeje.cz/',
  'https://www.resortkolodeje.cz/chatky-u-reky/',
  'https://www.resortkolodeje.cz/hotel/',
  'https://www.resortkolodeje.cz/bowling/',
  'https://www.resortkolodeje.cz/akce-a-eventy/',
  'https://www.resortkolodeje.cz/aktuality/',
  'https://www.resortkolodeje.cz/wellness/',
  'https://www.resortkolodeje.cz/kontakt/',
  'https://www.resortkolodeje.cz/ubytovani/',
  'https://www.resortkolodeje.cz/vylety/'
];

function fetchUrl(targetUrl, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    if (maxRedirects <= 0) return reject(new Error('Too many redirects'));
    const parsed = url.parse(targetUrl);
    const client = parsed.protocol === 'https:' ? https : http;
    
    client.get(targetUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const redirectUrl = url.resolve(targetUrl, res.headers.location);
        return resolve(fetchUrl(redirectUrl, maxRedirects - 1));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ url: targetUrl, statusCode: res.statusCode, data }));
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

async function downloadFile(fileUrl, destPath) {
  return new Promise((resolve, reject) => {
    const parsed = url.parse(fileUrl);
    const client = parsed.protocol === 'https:' ? https : http;
    client.get(fileUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(downloadFile(url.resolve(fileUrl, res.headers.location), destPath));
      }
      if (res.statusCode !== 200) {
        return resolve(false);
      }
      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        resolve(true);
      });
    }).on('error', (e) => {
      resolve(false);
    });
  });
}

async function main() {
  const imagesDir = path.join(__dirname, 'assets', 'images');
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }

  const allData = {};
  const allImages = new Set();

  for (const u of urls) {
    try {
      console.log('Fetching', u);
      const res = await fetchUrl(u);
      const titleMatch = res.data.match(/<title>(.*?)<\/title>/i);
      const title = titleMatch ? cleanHtml(titleMatch[1]) : '';
      
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
      let match;
      while ((match = imgRegex.exec(res.data)) !== null) {
        if (!match[1].startsWith('data:')) {
          const fullImgUrl = url.resolve(u, match[1]);
          allImages.add(fullImgUrl);
        }
      }

      const bgRegex = /url\(["']?([^"')]+)["']?\)/gi;
      while ((match = bgRegex.exec(res.data)) !== null) {
        if (!match[1].startsWith('data:') && !match[1].startsWith('#')) {
          const fullImgUrl = url.resolve(u, match[1]);
          allImages.add(fullImgUrl);
        }
      }

      // Extract main text content
      const contentMatch = res.data.match(/<main[\s\S]*?<\/main>/i) || res.data.match(/<article[\s\S]*?<\/article>/i);
      const text = contentMatch ? cleanHtml(contentMatch[0]) : cleanHtml(res.data).slice(0, 3000);

      allData[u] = {
        title,
        text
      };
    } catch (e) {
      console.log('Failed fetching ' + u, e.message);
    }
  }

  fs.writeFileSync(path.join(__dirname, 'scraped_all_pages.json'), JSON.stringify(allData, null, 2), 'utf8');
  console.log('Saved scraped_all_pages.json. Found ' + allImages.size + ' images. Downloading images...');

  for (const imgUrl of allImages) {
    try {
      const parsed = url.parse(imgUrl);
      const basename = path.basename(parsed.pathname);
      if (basename && (basename.endsWith('.webp') || basename.endsWith('.png') || basename.endsWith('.jpg') || basename.endsWith('.jpeg') || basename.endsWith('.svg'))) {
        const dest = path.join(imagesDir, basename);
        if (!fs.existsSync(dest)) {
          const ok = await downloadFile(imgUrl, dest);
          if (ok) console.log('Downloaded:', basename);
        }
      }
    } catch (e) {
      console.log('Error downloading', imgUrl, e.message);
    }
  }

  console.log('Finished downloading all assets!');
}

main();

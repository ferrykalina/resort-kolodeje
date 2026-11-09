const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

// Match src="..."
const regex = /assets\/images\/[a-zA-Z0-9_\-\.]+\.(webp|png|jpg|jpeg|svg)/gi;
const matches = html.match(regex) || [];
const uniqueAssets = [...new Set(matches)];

console.log('Unique asset paths found in index.html:', uniqueAssets.length);

let missingCount = 0;
for (const p of uniqueAssets) {
  if (fs.existsSync(p)) {
    const size = fs.statSync(p).size;
    console.log(`[OK] ${p} (${Math.round(size / 1024)} KB)`);
  } else {
    console.error(`[MISSING] ${p}`);
    missingCount++;
  }
}

if (missingCount === 0) {
  console.log('PERFECT! All images are present and accounted for.');
} else {
  console.log(`Warning: ${missingCount} images missing.`);
}

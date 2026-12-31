// Pět vzhledů téhož webu pro porovnání. Obsah, formulář i jazyky jsou společné s public/, mění se úvod a styl.
import { readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
const D = new URL('.', import.meta.url).pathname, OUT = process.argv[2] || 'styly-dist';
const page = readFileSync(OUT + '/soucasna.html', 'utf8');

const SEC = [
  ['ubytovani', 'nStay', 'Ubytování', 'rStay', 'Domky u řeky a hotel, 100 lůžek', 'chata-modra'],
  ['bowling', 'bH', 'Bowling', 'rBowl', 'Dvě dráhy a sport bar', 'bowling-vizualizace'],
  ['wellness', 'navWellness', 'Wellness', 'rWell', 'Bazén, vířivka a sauny', 'bazen-vizualizace'],
  ['pujcovna', 'nRent', 'Půjčovna', 'rRent', 'Na vodu i na souš', 'pujcovna'],
  ['sal', 'nHall', 'Sál', 'rHall', 'Akce až pro 400 lidí', 'sal-vizualizace'],
  ['u-zviratek', 'zH', 'U Zvířátek', 'rZoo', 'Občerstvení a mini zoo', 'mini-zoo-kozy-slepice'],
];
const link = ([id, k, n, sk, s, img], src = img) => `<a class="s-${id}" href="#${id}"><img src="img/${src}.webp" alt=""><span class="lab"><b data-t="${k}">${n}</b><span data-t="${sk}">${s}</span></span></a>`;
const nav = (cls, map = x => link(x)) => `<nav class="${cls}" aria-label="Sekce" data-ta="sections">${SEC.map(map).join('')}</nav>`;
const H1 = '<h1 data-t="h1">Místo, kde se zastaví čas</h1>';
const HOTEL = '<img class="hotel-pic" src="img/hero-hotel-vizualizace.webp" alt="Celý hotel" data-ta="altStay" width="1942" height="809">';
const LEAD = '<p data-t="stayP">Domek u řeky pro rodinu, pokoj v hotelu, nebo 100 lůžek pro velkou partu.</p>';

/* kreslený plakát: hotel, řeka a loď */
const poster = (() => {
  const win = (x, y, w = 26, h = 34) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#17474f"/><path d="M${x} ${y}h${w}L${x} ${y + h * .7}z" fill="#7fc4cf"/>`;
  const tree = (x, y, s, c = '#1f6b52', d = '#174f40') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-14" width="10" height="22" fill="#5b3524"/><path d="M0-190C-34-140-46-70-42-12H42C46-70 34-140 0-190z" fill="${c}"/><path d="M0-190C34-140 46-70 42-12H8C22-70 18-140 0-190z" fill="${d}"/></g>`;
  let g = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const x = 850 + c * 122, y = 112 + r * 62; g += win(x + 8, y, 24, 36) + win(x + 44, y, 24, 36) + `<path d="M${x - 4} ${y + 36}h88v5h-88z" fill="#17474f"/><path d="M${x - 2} ${y + 17}h84v19h-84z" fill="#ff7a3d"/>`; }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g += win(664 + c * 48, 148 + r * 58, 26, 32);
  for (let c = 0; c < 4; c++) g += win(492 + c * 42, 322, 26, 34);
  const rays = [...Array(14)].map((_, i) => `<path d="M0 0L-26-900H26z" transform="rotate(${-91 + i * 14})"/>`).join('');
  return `<svg class="art" viewBox="0 0 1600 640" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Celý hotel" data-ta="altStay">
<g transform="translate(400 330)"><g fill="#ffd45e" opacity=".55">${rays}</g><circle r="128" fill="#ff6d32"/></g>
<path d="M0 330C180 250 330 300 520 270S900 190 1130 240s330-20 470 10v390H0z" fill="#3f9a86"/>
<path d="M0 380C220 310 380 370 600 340s620-60 1000 0v300H0z" fill="#2a7d68"/>
${tree(90, 408, 1)}${tree(168, 416, .74)}${tree(258, 414, .9)}${tree(1350, 412, 1.15)}${tree(1440, 416, .84)}${tree(1530, 414, 1.05)}
<path d="M468 296h190v106H468z" fill="#f7b98a"/><path d="M456 284h206v14H456z" fill="#b2003e"/>
<path d="M650 120h158v282H650z" fill="#ffc93c"/><path d="M790 120h18v282h-18z" fill="#e0a21d"/><path d="M640 108h178v14H640z" fill="#b2003e"/>
<path d="M808 84h404v318H808z" fill="#fff6e2"/><path d="M1190 84h22v318h-22z" fill="#e4d3b2"/><path d="M796 70h428v16H796z" fill="#b2003e"/>${g}
<path d="M0 398H1600v60H0z" fill="#8dbb4c"/><path d="M0 398h1600v10H0z" fill="#a9d162"/>
<path d="M0 440C260 420 420 462 700 444s560-16 900 4v192H0z" fill="#1c7f97"/>
<path d="M0 500C300 480 520 520 820 500s520-10 780 6v134H0z" fill="#156a80"/>
<g fill="#ffd45e" opacity=".9"><rect x="330" y="468" width="150" height="6" rx="3"/><rect x="360" y="486" width="96" height="6" rx="3"/><rect x="300" y="506" width="190" height="6" rx="3"/><rect x="372" y="526" width="80" height="6" rx="3"/></g>
<g fill="#7fc4cf"><rect x="60" y="560" width="170" height="6" rx="3"/><rect x="1230" y="500" width="150" height="6" rx="3"/><rect x="1330" y="580" width="200" height="6" rx="3"/><rect x="560" y="604" width="160" height="6" rx="3"/></g>
<g transform="translate(700 470)"><path d="M40 0L52-60M250 0L262-60" stroke="#17474f" stroke-width="5"/><path d="M28-66C100-92 220-92 292-66z" fill="#b2003e"/><path d="M150-34h96l22 38H138z" fill="#fff6e2"/><path d="M160-26h34v20h-34zM204-26h34l8 20h-42z" fill="#17474f"/><path d="M-10 0H390C376 40 340 58 290 58H50C16 58-2 34-10 0z" fill="#fff6e2"/><path d="M-4 18H383l-10 14H4z" fill="#ff6d32"/><path d="M-30 58C60 48 330 48 420 58s-60 18-220 18S-90 70-30 58z" fill="#0f5466"/></g>
</svg>`;
})();

/* průlet: texty kapitol, fotky slouží jako záloha tam, kde není WebGL nebo je vypnutý pohyb */
const chap = (img, head, text, link = '') => `<article>${img ? `<img src="img/${img}.webp" alt="">` : ''}<div>${head}${text}${link}</div></article>`;
const go = (id, k, n) => `<a class="btn" href="#${id}" data-t="${k}">${n}</a>`;
const FLY = `<section class="home fly"><div class="stage"><canvas aria-hidden="true"></canvas>
${chap('hero-hotel-vizualizace', H1, '<p data-t="fHint">Posouvejte stránku dolů a projděte se resortem.</p>')}
${chap('bowling-vizualizace', '<h2 data-t="bH">Bowling</h2>', '<p data-t="rBowl">Dvě dráhy a sport bar</p>', go('bowling', 'fMore', 'Prohlédnout'))}
${chap('bazen-vizualizace', '<h2 data-t="navWellness">Wellness</h2>', '<p data-t="rWell">Bazén, vířivka a sauny</p>', go('wellness', 'fMore', 'Prohlédnout'))}
${chap('hero-reka', '<h2 data-t="gRiver">Řeka Lužnice</h2>', '<p data-t="rRent">Na vodu i na souš</p>', go('pujcovna', 'nRent', 'Půjčovna'))}
${chap('chata-modra', '<h2 data-t="cotH">Domky u řeky</h2>', '<p data-t="cotP">Pět barevných domků přímo u Lužnice.</p>', go('domky', 'fMore', 'Prohlédnout'))}
${chap('chatky-loznice', '<h2>100 <span data-t="wholeH">lůžek na jednom místě</span></h2>', '', go('skupiny', 'jAll', 'Pro skupiny'))}
${chap('sal-vizualizace', '<h2 data-t="sH">Sál až pro 400 lidí</h2>', '<p data-t="sP">Svatby, oslavy, firemní večírky i koncerty.</p>', go('sal', 'fMore', 'Prohlédnout'))}
<article class="end"><div><h2 data-t="fEnd">Kdy přijedete?</h2>${go('kontakt', 'fWrite', 'Napsat nám')}<div class="ends">${SEC.map(([id, k, n]) => `<a href="#${id}" data-t="${k}">${n}</a>`).join('')}</div></div></article>
<nav class="stops" aria-label="Průlet" data-ta="fNav">${[['fHotel', 'Hotel'], ['bH', 'Bowling'], ['navWellness', 'Wellness'], ['gRiver', 'Řeka Lužnice'], ['cotH', 'Domky u řeky'], ['fRoom', 'Pokoje'], ['nHall', 'Sál'], ['navContact', 'Kontakt']].map(([k, n]) => `<a href="#galerie"><span data-t="${k}">${n}</span></a>`).join('')}</nav>
<a class="leap" href="#galerie" data-t="fSkip">Přeskočit průlet</a></div></section>`;
const FLYT = { en: { fHint: 'Scroll down and walk through the resort.', fMore: 'Take a look', gRiver: 'The Lužnice river', fEnd: 'When are you coming?', fWrite: 'Write to us', fNav: 'Tour', fHotel: 'Hotel', fRoom: 'Rooms', fSkip: 'Skip the tour' }, de: { fHint: 'Scrollen Sie nach unten und gehen Sie durch das Resort.', fMore: 'Ansehen', gRiver: 'Der Fluss Lužnice', fEnd: 'Wann kommen Sie?', fWrite: 'Schreiben Sie uns', fNav: 'Rundgang', fHotel: 'Hotel', fRoom: 'Zimmer', fSkip: 'Rundgang überspringen' } };

const STYLES = [
  { n: 1, name: 'Grand hotel', fonts: 'Marcellus&family=Figtree:wght@400;500;600;700', home: `<section class="home">${HOTEL}<div class="say">${H1}${LEAD}</div></section>${nav('arches')}` },
  { n: 2, name: 'Magazín', fonts: 'Gloock&family=Instrument+Sans:wght@400;500;600;700', home: `<section class="home">${H1}${HOTEL}<div class="say">${LEAD}<a class="btn" href="#ubytovani" data-t="nStay">Ubytování</a></div></section>${nav('story')}` },
  { n: 3, name: 'Retro plakát', fonts: 'Paytone+One&family=Nunito+Sans:wght@400;600;700;800', home: `<section class="home">${H1}${poster}</section>${nav('stamps')}` },
  { n: 4, name: 'Mozaika', fonts: 'Unbounded:wght@500;600;700&family=Onest:wght@400;500;600;700', home: `<section class="home bento"><a class="main" href="#ubytovani">${HOTEL}${H1}</a>${nav('tiles')}</section>` },
  { n: 5, name: 'Film', fonts: 'Sofia+Sans+Extra+Condensed:wght@600;700;800&family=Sofia+Sans:wght@400;500;600;700', home: `<section class="home">${H1}${nav('reel', (x, i) => link(x, i ? x[5] : 'hero-hotel-vizualizace'))}</section>` },
  { n: 6, name: 'Průlet', fonts: 'Cormorant:wght@500;600&family=Manrope:wght@400;500;600;700', home: FLY },
];

for (const s of STYLES) {
  let demo = '', h = page
    .replace(/<section class="home">[\s\S]*?<\/section>/, () => s.home)
    .replace(/https:\/\/fonts\.googleapis\.com\/css2[^"]*/, `https://fonts.googleapis.com/css2?family=${s.fonts}&display=swap`)
    .replace('<link rel="stylesheet" href="style.css">', `<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="styl.css">\n<link rel="stylesheet" href="styl-${s.n}.css">`)
    .replace(/<p class="demo"[^\n]*\n/, m => (demo = m, ''))
    .replace(/      <button class="btn" data-t="send">/, m => demo + m);
  if (s.n === 6) h = h.replace('<link rel="stylesheet" href="styl-6.css">', '<link rel="stylesheet" href="styl-5.css">\n$&').replace('<script src="app.js"></script>', () => `<script>for (const l of ['en', 'de']) Object.assign(I18N[l], ${JSON.stringify(FLYT)}[l]);</script>\n<script src="app.js"></script>\n<script src="prulet.js"></script>`);
  if (s.n === 1 || s.n > 4) h = h.replaceAll('img/logo.webp', 'logo-svetle.webp');
  if (!h.includes(s.home) || !h.includes(`styl-${s.n}.css`) || !h.includes('id="demo"')) throw new Error('Styl ' + s.n + ' se nesložil');
  writeFileSync(`${OUT}/styl-${s.n}.html`, h);
}
for (const f of readdirSync(D)) if (/\.(css|webp|html|js)$/.test(f)) copyFileSync(D + f, `${OUT}/${f}`);
for (const f of readdirSync(D + 'nahledy')) copyFileSync(D + 'nahledy/' + f, `${OUT}/img/nahled-${f}`);

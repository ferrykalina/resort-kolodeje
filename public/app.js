{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const DEMO = !!document.querySelector('meta[name=demo]');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ---------- jazyk ---------- */
const nodes = [...document.querySelectorAll('[data-t]')], attrs = [...document.querySelectorAll('[data-ta]')];
const attrOf = e => e.tagName === 'IMG' ? 'alt' : 'aria-label';
for (const e of nodes) I18N.cs[e.dataset.t] ??= e.textContent;
for (const e of attrs) I18N.cs[e.dataset.ta] ??= e.getAttribute(attrOf(e));
let lang = store.get('lang'); if (!I18N[lang]) lang = 'cs';
const t = (k, v = {}) => (I18N[lang][k] ?? I18N.cs[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const loc = () => ({ cs: 'cs-CZ', en: 'en-GB', de: 'de-DE' })[lang];

/* ---------- odkazy na rezervace: majitel doplní adresy z Previa, dokud jsou prázdné, vede tlačítko na formulář ---------- */
const PREVIO = { bowling: '', wellness: '' };

const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
async function api(path, body) {
  if (DEMO) return { ok: true };
  const r = await fetch('/api' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { ...await r.json(), http: r.status };
}

/* ---------- stránky podle #adresy ---------- */
const views = [...document.querySelectorAll('[data-view]')];
let current = '';
function route(first) {
  if (location.hash === '#cely-resort') history.replaceState(null, '', '#skupiny'); // dřívější název
  const id = decodeURIComponent(location.hash.slice(1)), target = id ? $(id) : null;
  const own = views.find(v => v.dataset.view === id) || target?.closest('[data-view]');
  if (id === 'obsah') return;
  const v = own || (id === 'kontakt' && current ? views.find(x => x.dataset.view === current) : views[0]);
  const changed = v.dataset.view !== current; current = v.dataset.view;
  for (const x of views) x.hidden = x !== v;
  document.body.className = 'at-' + current;
  for (const l of document.querySelectorAll('header nav a')) l.getAttribute('href') === '#' + current ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current');
  setTitle();
  if (changed) setAsk({ ubytovani: 'domky', 'u-zviratek': 'jine', uvod: 'jine' }[current] || current);
  if (target) target.scrollIntoView({ behavior: changed ? 'instant' : 'smooth' }); else if (!first || id) scrollTo({ top: 0, behavior: 'instant' });
  if (changed && !first && !target) $('obsah').focus({ preventScroll: true });
}
const setTitle = () => { const h = views.find(v => !v.hidden)?.querySelector('h1').textContent; document.title = (current === 'uvod' ? '' : h + ' – ') + 'Resort Koloděje nad Lužnicí'; };
addEventListener('hashchange', () => route());

/* ---------- domky ---------- */
const COT = [['modra', '#a9c4fb'], ['zelena', '#b4e39c'], ['zluta', '#f1e27a'], ['oranzova', '#ffc48f'], ['ruzova', '#f6cbe0']];
const S = { unit: 'modra' };
const cName = u => t('cottageName', { c: t('c.' + u) });

function drawPick() {
  $('pick').innerHTML = COT.map(([u]) => `<button type="button" role="radio" aria-checked="${u === S.unit}" tabindex="${u === S.unit ? 0 : -1}" data-u="${u}"><span><img src="img/chata-${u}.webp" alt=""></span>${t('c.' + u)}</button>`).join('');
  $('cotImg').src = `img/chata-${S.unit}.webp`; $('cotImg').alt = $('cotName').textContent = cName(S.unit);
  document.documentElement.style.setProperty('--c', COT.find(c => c[0] === S.unit)[1]);
}
function setUnit(u) { S.unit = u; drawPick(); $('pick').querySelector(`[data-u=${u}]`).focus(); }
$('pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setUnit(b.dataset.u); });
$('pick').addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
  e.preventDefault(); setUnit(COT[(COT.findIndex(c => c[0] === S.unit) + k + 5) % 5][0]);
});

/* ---------- formuláře ---------- */
$('iDate').min = today;
$('iHour').innerHTML += [...Array(14)].map((_, i) => `<option>${i + 9}:00</option>`).join('');
const hourly = () => { $('hourBox').hidden = !/bowling|wellness/.test($('iType').value); };
function setAsk(v) { $('iType').value = v; hourly(); }
$('iType').onchange = hourly;
function mark(el, key) {
  el.setAttribute('aria-invalid', !!key); el.parentNode.querySelector('small')?.remove();
  if (key) { const s = document.createElement('small'); s.textContent = t(key); s.id = el.id + 'Err'; el.after(s); el.setAttribute('aria-describedby', s.id); } else el.removeAttribute('aria-describedby');
}
function valid(form) {
  let first;
  for (const el of form.querySelectorAll('input[required],textarea[required]')) {
    const v = el.value.trim();
    const bad = !v ? 'required' : el.type === 'email' && !/^\S+@\S+\.\S{2,}$/.test(v) ? 'badEmail' : el.type === 'tel' && !/^\+?[\d\s()\/-]{9,25}$/.test(v) ? 'badPhone' : '';
    mark(el, bad); if (bad) first ??= el;
  }
  first?.focus(); return !first;
}
$('inq').addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') mark(e.target, ''); });
async function busy(form, fn) {
  const b = form.querySelector('.btn'), old = b.textContent; b.disabled = true; b.textContent = t('sending');
  try { return await fn(); } catch { return { ok: false }; } finally { b.disabled = false; b.textContent = old; }
}
$('inq').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('inqMsg'); m.textContent = ''; m.className = 'err'; if (!valid($('inq'))) return;
  const r = await busy($('inq'), () => api('/inquiries', { type: $('iType').value, name: $('iName').value.trim(), email: $('iEmail').value.trim(), phone: $('iPhone').value.trim(), guestCount: +$('iCount').value || null, preferredDate: $('iDate').value || null, note: ($('hourBox').hidden || !$('iHour').value ? '' : `Hodina: ${$('iHour').value}\n`) + $('iNote').value.trim(), website: $('iWeb').value }));
  if (r.ok) { $('inq').reset(); hourly(); m.className = 'err ok'; m.textContent = t('inqOk'); } else m.textContent = r.http === 400 && lang === 'cs' && r.error ? r.error : t('fail');
});
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#kontakt"]'); if (!a) return;
  e.preventDefault();
  if (a.dataset.ask) setAsk(a.dataset.ask);
  if (a.dataset.ask === 'domky' && !$('iNote').value) $('iNote').value = t('wantCot', { c: cName(S.unit) });
  $('kontakt').scrollIntoView(); if (a.dataset.ask) $('iName').focus({ preventScroll: true });
});
for (const b of document.querySelectorAll('[data-book]')) if (PREVIO[b.dataset.book]) { b.href = PREVIO[b.dataset.book]; b.dataset.t = 'bookHour'; b.target = '_blank'; b.rel = 'noopener'; }

/* ---------- galerie ---------- */
const PH = [['hero-reka', 'gArea'], ['hero-hotel-vizualizace', 'gNew'], ['domky', 'gCot'], ['chatky-terasa', 'gCot'], ['chatky-obyvaci-prostor', 'gCot'], ['chatky-loznice', 'gCot'], ['chatky-kuchyne', 'gCot'], ['obcerstveni-vecer-foto', 'gArea'], ['obcerstveni-bar-foto', 'gArea'], ['chata-ruzova', 'gCot'], ['obcerstveni-posezeni-foto', 'gArea'], ['pujcovna', 'gArea'], ['mini-zoo-kozy-slepice', 'gArea'], ['detske-hriste', 'gArea'], ['obcerstveni-interier-foto', 'gArea'], ['bazen-vizualizace', 'gNew'], ['wellness-vizualizace', 'gNew'], ['odpocivarna-vizualizace-1', 'gNew'], ['bowling-vizualizace', 'gNew'], ['sal-vizualizace', 'gNew'], ['hotel-exterier-foto', 'gNew']];
let filter = 'gAll', shown = [], box = 0;
const cap = f => t('g.' + f);
function drawGal() {
  $('filters').innerHTML = ['gAll', 'gCot', 'gArea', 'gNew'].map(f => `<button aria-pressed="${f === filter}" data-f="${f}">${t(f)}</button>`).join('');
  shown = PH.filter(p => filter === 'gAll' || p[1] === filter).map(p => p[0]);
  $('strip').innerHTML = shown.map((f, i) => `<button data-i="${i}"><img loading="lazy" src="img/${f}.webp" alt=""><span>${cap(f)}</span></button>`).join('');
}
const THUMBS = [['obyvaci-prostor', 'living'], ['loznice', 'bedroom'], ['kuchyne', 'kitchen'], ['terasa', 'terrace']];
const drawThumbs = () => { $('thumbs').innerHTML = THUMBS.map(([f, k]) => `<button type="button" data-f="chatky-${f}"><img loading="lazy" src="img/chatky-${f}.webp" alt="${t(k)}"></button>`).join(''); };
const show = i => { box = (i + shown.length) % shown.length; $('bImg').src = `img/${shown[box]}.webp`; $('bImg').alt = $('bCap').textContent = cap(shown[box]); };
$('filters').addEventListener('click', e => { const f = e.target.dataset.f; if (f) { filter = f; drawGal(); $('strip').scrollLeft = 0; $('filters').querySelector(`[data-f=${f}]`).focus(); } });
$('strip').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i); $('box').showModal(); } });
$('thumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filter = 'gCot'; drawGal(); show(shown.indexOf(b.dataset.f)); $('box').showModal(); } });
$('gPrev').onclick = () => $('strip').scrollBy({ left: -innerWidth * .6, behavior: 'smooth' }); $('gNext').onclick = () => $('strip').scrollBy({ left: innerWidth * .6, behavior: 'smooth' });
$('bPrev').onclick = () => show(box - 1); $('bNext').onclick = () => show(box + 1); $('bClose').onclick = () => $('box').close();
$('box').addEventListener('click', e => { if (e.target.tagName === 'FIGURE' || e.target === $('box')) $('box').close(); });
$('box').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(box - 1); if (e.key === 'ArrowRight') show(box + 1); });

/* ---------- menu, jazyk, start ---------- */
const menu = o => { $('nav').classList.toggle('open', o); $('menuBtn').setAttribute('aria-expanded', o); };
$('menuBtn').onclick = () => menu(!$('nav').classList.contains('open'));
$('nav').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
function setLang(l) {
  lang = l; store.set('lang', l); document.documentElement.lang = l;
  for (const e of nodes) e.textContent = t(e.dataset.t);
  for (const e of attrs) e.setAttribute(attrOf(e), t(e.dataset.ta));
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
  drawPick(); drawGal(); drawThumbs(); setTitle();
}
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { setLang(b.dataset.lang); menu(false); };
$('demo').hidden = !DEMO; $('year').textContent = new Date().getFullYear();
route(true);
setLang(lang);
}

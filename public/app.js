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

/* ---------- datumy: řetězce YYYY-MM-DD v místním čase ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const add = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const nightsOf = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const nText = n => n === 1 ? t('night1') : t(n < 5 ? 'night2' : 'night5', { n });
const dText = s => day(s).toLocaleDateString(loc(), { day: 'numeric', month: 'numeric', year: 'numeric' });
const money = n => n.toLocaleString(loc()) + ' Kč';
const today = iso(new Date());

/* ---------- API; v náhledu (meta demo) ukázková data v prohlížeči ---------- */
async function api(method, path, body) {
  if (DEMO) return demoApi(method, path, body);
  const r = await fetch('/api' + path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  const j = await r.json();
  return { ...j, http: r.status };
}
function demoApi(method, path, body) {
  const mine = store.get('demoBookings') || [];
  const [p, q] = path.split('?'), code = p.split('/')[2];
  if (p === '/availability') {
    const o = (u, a, n) => ({ unitId: 'chatka-' + u, checkin: add(today, a), checkout: add(today, a + n) });
    return { ok: true, items: [o('modra', 2, 4), o('modra', 16, 7), o('zelena', 0, 3), o('zelena', 9, 5), o('zluta', 5, 2), o('zluta', 23, 6), o('oranzova', 1, 7), o('oranzova', 12, 3), o('ruzova', 7, 7), ...mine.filter(b => b.status !== 'Stornováno')] };
  }
  if (p === '/settings') return { ok: true, settings: { cottagePricePerNight: 2850, cityTaxPerAdultNight: 35 } };
  if (p === '/inquiries') return { ok: true, inquiry: { id: 'demo' } };
  if (p === '/bookings') {
    const b = { ...body, code: 'RK-' + Math.random().toString(36).slice(2, 8).toUpperCase(), status: 'Čeká na potvrzení', email: body.customer.email.toLowerCase() };
    delete b.customer; store.set('demoBookings', [b, ...mine]); return { ok: true, booking: b };
  }
  const b = mine.find(x => x.code === decodeURIComponent(code).toUpperCase() && x.email === new URLSearchParams(q).get('email').toLowerCase());
  if (!b) return { ok: false, http: 404 };
  if (method === 'DELETE') { b.status = 'Stornováno'; store.set('demoBookings', mine); }
  return { ok: true, booking: b };
}

/* ---------- stav ---------- */
const COT = [['modra', '#a9c4fb'], ['zelena', '#b4e39c'], ['zluta', '#f1e27a'], ['oranzova', '#ffc48f'], ['ruzova', '#f6cbe0']];
const S = { unit: 'modra', a: null, b: null, month: iso(new Date()).slice(0, 7) === add(today, 6).slice(0, 7) ? 0 : 1, occ: [], price: 2850, tax: 35, calFail: false, search: null, msg: '' };
const occupied = (u, d) => S.occ.some(o => o.unitId === 'chatka-' + u && o.checkin <= d && d < o.checkout);
const free = (u, a, b) => !S.occ.some(o => o.unitId === 'chatka-' + u && a < o.checkout && b > o.checkin);
const cName = u => t('cottageName', { c: t('c.' + u) });

function drawPick() {
  const s = S.search;
  $('pick').innerHTML = COT.map(([u]) => {
    const full = s && !free(u, s.a, s.b);
    return `<button type="button" role="radio" aria-checked="${u === S.unit}" tabindex="${u === S.unit ? 0 : -1}" data-u="${u}" class="${full ? 'full' : ''}"><span><img src="img/chata-${u}.webp" alt=""></span>${t('c.' + u)}${full ? `<em>${t('taken')}</em>` : ''}</button>`;
  }).join('');
  $('cotImg').src = `img/chata-${S.unit}.webp`; $('cotImg').alt = $('cotName').textContent = cName(S.unit);
  document.documentElement.style.setProperty('--c', COT.find(c => c[0] === S.unit)[1]);
}
function setUnit(u, focus) {
  S.unit = u; S.msg = '';
  if (S.a && (S.b ? !free(u, S.a, S.b) : occupied(u, S.a))) { S.a = S.b = null; }
  drawPick(); drawCal(); if (focus) $('pick').querySelector(`[data-u=${u}]`).focus();
}
$('pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setUnit(b.dataset.u, true); });
$('pick').addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
  e.preventDefault(); setUnit(COT[(COT.findIndex(c => c[0] === S.unit) + k + 5) % 5][0], true);
});

function drawCal() {
  const now = day(today), m = new Date(now.getFullYear(), now.getMonth() + S.month, 1, 12);
  const wd = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i, 12).toLocaleDateString(loc(), { weekday: 'short' }));
  const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), pad = (m.getDay() + 6) % 7;
  let cells = '<td></td>'.repeat(pad), rows = '';
  for (let i = 1; i <= last; i++) {
    const d = iso(new Date(m.getFullYear(), m.getMonth(), i, 12)), occ = occupied(S.unit, d);
    const choosingEnd = S.a && !S.b && d > S.a;
    const off = d < today || (occ && !(choosingEnd && !occupied(S.unit, add(d, -1))));
    const cls = d === S.a || d === S.b ? 'end' : S.b && d > S.a && d < S.b ? 'mid' : occ && d >= today ? 'occ' : '';
    cells += `<td class="${cls}"><button type="button" data-d="${d}" ${off ? 'disabled' : ''} aria-pressed="${cls === 'end'}" aria-label="${dText(d)}${occ && d >= today ? ', ' + t('taken') : ''}">${i}</button></td>`;
    if ((pad + i) % 7 === 0 || i === last) { rows += `<tr>${cells}</tr>`; cells = ''; }
  }
  $('cal').innerHTML = `<table><caption>${m.toLocaleDateString(loc(), { month: 'long', year: 'numeric' })}</caption><thead><tr>${wd.map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  $('prev').disabled = S.month === 0; $('next').disabled = S.month >= 17;
  const n = S.b && nightsOf(S.a, S.b);
  $('calMsg').textContent = S.msg ? t(S.msg) : S.b ? t('range', { a: dText(S.a), b: dText(S.b), n: nText(n) }) : S.a ? t('hintEnd') : t(S.calFail ? 'calFail' : 'hintStart');
  drawPrice();
}
function drawPrice() {
  if (!S.b) { $('price').innerHTML = ''; return; }
  const n = nightsOf(S.a, S.b), stay = n * S.price, tax = n * S.tax * +$('adults').value;
  $('price').innerHTML = `<div><span>${t('pStay', { n: nText(n) })}</span><span>${money(stay)}</span></div><div><span>${t('pTax')}</span><span>${money(tax)}</span></div><div class="sum"><span>${t('pSum')}</span><span>${money(stay + tax)}</span></div><small>${t('pNote')}</small>`;
}
$('cal').addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset.d; if (!d) return;
  S.msg = '';
  if (!S.a || S.b || d <= S.a) { S.a = d; S.b = null; }
  else if (!free(S.unit, S.a, d)) S.msg = 'hintBlocked';
  else if (nightsOf(S.a, d) > 30) S.msg = 'badRange';
  else S.b = d;
  drawCal(); $('cal').querySelector(`[data-d="${d}"]`)?.focus();
});
$('prev').onclick = () => { S.month--; drawCal(); }; $('next').onclick = () => { S.month++; drawCal(); };

/* ---------- hledání termínu ---------- */
$('sIn').min = today; $('sOut').min = add(today, 1); $('iDate').min = today;
$('sIn').addEventListener('change', () => { if (!$('sIn').value) return; $('sOut').min = add($('sIn').value, 1); if ($('sOut').value <= $('sIn').value) $('sOut').value = add($('sIn').value, 2); });
function drawSearch() {
  const s = S.search; if (!s) return;
  if (S.calFail) return void ($('sMsg').textContent = t('calFail'));
  const ok = COT.map(c => c[0]).filter(u => free(u, s.a, s.b));
  $('sMsg').textContent = ok.length ? t('foundN', { list: ok.map(u => t('c.' + u).toLowerCase()).join(', ') }) : t('foundNone');
}
$('search').addEventListener('submit', e => {
  e.preventDefault(); const a = $('sIn').value, b = $('sOut').value, n = nightsOf(a, b);
  if (a < today || n < 1 || n > 30) return void ($('sMsg').textContent = t('badRange'));
  S.search = { a, b }; drawSearch();
  const g = +$('sGuests').value; $('adults').value = g; $('children').value = 0;
  const u = free(S.unit, a, b) ? S.unit : COT.map(c => c[0]).find(x => free(x, a, b));
  if (!u) { drawPick(); return; }
  S.a = a; S.b = b; const now = day(today), d = day(a);
  S.month = Math.min(17, (d.getFullYear() - now.getFullYear()) * 12 + d.getMonth() - now.getMonth());
  setUnit(u); $('domky').scrollIntoView();
});

/* ---------- formuláře ---------- */
$('adults').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n => `<option ${n === 2 ? 'selected' : ''}>${n}`).join('');
$('children').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(n => `<option>${n}`).join('');
$('adults').onchange = drawPrice;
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
for (const f of [$('book'), $('inq')]) f.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') mark(e.target, ''); });
async function busy(form, fn) {
  const b = form.querySelector('.btn'), old = b.textContent; b.disabled = true; b.textContent = t('sending');
  try { return await fn(); } catch { return { ok: false }; } finally { b.disabled = false; b.textContent = old; }
}
$('book').addEventListener('submit', async e => {
  e.preventDefault(); const err = $('bookErr'); err.textContent = '';
  if (!S.b) { err.textContent = t('needDates'); return; }
  if (+$('adults').value + +$('children').value > 7) { err.textContent = t('tooMany'); return; }
  if (!valid($('book'))) return;
  const mail = $('email').value.trim();
  const body = { unitId: 'chatka-' + S.unit, checkin: S.a, checkout: S.b, adults: +$('adults').value, children: +$('children').value, addons: { pet: $('pet').checked },
    customer: { firstName: $('first').value.trim(), lastName: $('last').value.trim(), email: mail, phone: $('phone').value.trim(), note: $('note').value.trim() }, website: $('website').value };
  const r = await busy($('book'), () => api('POST', '/bookings', body));
  if (!r.ok) { if (r.code === 'occupied') { await loadOcc(); S.a = S.b = null; drawPick(); drawCal(); err.textContent = t('occupied'); } else err.textContent = r.http === 400 && lang === 'cs' && r.error ? r.error : t('fail'); return; }
  $('book').hidden = true; $('cal').hidden = $('calMsg').hidden = true; document.querySelector('.calhead').hidden = true;
  $('done').hidden = false;
  $('done').innerHTML = `<strong>${t('doneH')}</strong><p>${esc(cName(S.unit))}, ${t('range', { a: dText(S.a), b: dText(S.b), n: nText(nightsOf(S.a, S.b)) })}</p><p><b>${esc(t('doneCode', { code: r.booking.code }))}</b></p><p>${esc(t('doneP', { mail }))}</p><button type="button" class="btn" id="again">${t('another')}</button>`;
  $('done').focus(); $('panel').scrollIntoView({ block: 'nearest' });
  $('book').reset(); $('adults').value = 2; S.a = S.b = null; S.search = null; $('sMsg').textContent = ''; await loadOcc(); drawPick(); drawCal();
  $('again').onclick = () => { $('done').hidden = true; $('book').hidden = $('cal').hidden = $('calMsg').hidden = false; document.querySelector('.calhead').hidden = false; drawCal(); };
});
$('inq').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('inqMsg'); m.textContent = ''; m.className = 'err'; if (!valid($('inq'))) return;
  const r = await busy($('inq'), () => api('POST', '/inquiries', { type: $('iType').value, name: $('iName').value.trim(), email: $('iEmail').value.trim(), phone: $('iPhone').value.trim(), guestCount: +$('iCount').value || null, preferredDate: $('iDate').value || null, note: $('iNote').value.trim(), website: $('iWeb').value }));
  if (r.ok) { $('inq').reset(); m.className = 'err ok'; m.textContent = t('inqOk'); } else m.textContent = r.http === 400 && lang === 'cs' && r.error ? r.error : t('fail');
});
document.addEventListener('click', e => { const a = e.target.closest('[data-ask]'); if (a) $('iType').value = a.dataset.ask; });

const stText = s => t({ 'Potvrzeno': 'stOk', 'Stornováno': 'stNo' }[s] || 'stWait');
$('look').addEventListener('submit', async e => {
  e.preventDefault(); const out = $('lookOut'), path = `/bookings/${encodeURIComponent($('lCode').value.trim())}?email=${encodeURIComponent($('lEmail').value.trim())}`;
  const r = await busy($('look'), () => api('GET', path));
  if (!r.ok) { out.innerHTML = `<div class="card">${t(r.http === 404 || r.http === 403 ? 'notFound' : 'fail')}</div>`; return; }
  const b = r.booking, dead = b.status === 'Stornováno';
  out.innerHTML = `<div class="card"><b>${esc(cName(b.unitId.replace('chatka-', '')))}</b><span>${t('range', { a: dText(b.checkin), b: dText(b.checkout), n: nText(nightsOf(b.checkin, b.checkout)) })}</span><span>${t('status', { s: stText(b.status) })}</span>${dead ? '' : `<button class="btn" id="cancel">${t('cancel')}</button>`}</div>`;
  if (!dead) { let sure = false; $('cancel').onclick = async () => {
    if (!sure) { sure = true; $('cancel').textContent = t('cancelSure'); return; }
    $('cancel').disabled = true; const x = await api('DELETE', path).catch(() => ({}));
    out.innerHTML = `<div class="card">${t(x.ok ? 'cancelled' : 'fail')}</div>`; if (x.ok) { await loadOcc(); drawPick(); drawCal(); }
  }; }
});

/* ---------- galerie ---------- */
const PH = [['hero-reka', 'gArea'], ['domky', 'gCot'], ['chatky-terasa', 'gCot'], ['chatky-obyvaci-prostor', 'gCot'], ['chatky-loznice', 'gCot'], ['chatky-kuchyne', 'gCot'], ['obcerstveni-vecer-foto', 'gArea'], ['obcerstveni-bar-foto', 'gArea'], ['chata-ruzova', 'gCot'], ['obcerstveni-posezeni-foto', 'gArea'], ['pujcovna', 'gArea'], ['mini-zoo-kozy-slepice', 'gArea'], ['detske-hriste', 'gArea'], ['obcerstveni-interier-foto', 'gArea'], ['wellness-prostor-foto-2', 'gNew'], ['wellness-vizualizace', 'gNew'], ['odpocivarna-vizualizace-1', 'gNew'], ['bowling-vizualizace', 'gNew'], ['sal-prostor-dnes', 'gNew'], ['hotel-exterier-foto', 'gNew']];
let filter = 'gAll', shown = [], box = 0;
const cap = f => t('g.' + f) + (f.includes('vizualizace') ? ` (${t('vizCap')})` : '');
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
  drawPick(); drawCal(); drawSearch(); drawGal(); drawThumbs();
}
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { setLang(b.dataset.lang); menu(false); };
async function loadOcc() {
  try { const r = await api('GET', '/availability'); if (!r.ok) throw 0; S.occ = r.items; S.calFail = false; } catch { S.calFail = true; }
}
$('demo').hidden = !DEMO; $('year').textContent = new Date().getFullYear();
setLang(lang);
(async () => {
  const [, s] = await Promise.all([loadOcc(), Promise.resolve().then(() => api('GET', '/settings')).catch(() => null)]);
  if (s?.ok) { S.price = +s.settings.cottagePricePerNight || S.price; S.tax = s.settings.cityTaxPerAdultNight ?? S.tax; }
  drawPick(); drawCal();
})();
}

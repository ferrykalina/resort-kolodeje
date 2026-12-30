'use strict';
// Resort Koloděje – webový a API server bez závislostí (Node 22.9+).
// Nastavení přes proměnné prostředí je popsané v .env.example.

const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { promisify } = require('util');
const { pipeline } = require('stream');

const gzip = promisify(zlib.gzip);

// =============================================================
// KONFIGURACE
// =============================================================
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const ASSETS_DIR = path.join(__dirname, 'assets');
const ADMIN_PAGE = path.join(__dirname, 'admin.html');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const DEFAULT_SETTINGS_FILE = path.join(__dirname, 'data', 'settings.json');

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const RATE_LIMIT_MAX = positiveInt(process.env.RATE_LIMIT_MAX, 60);
const LOGIN_RATE_LIMIT_MAX = positiveInt(process.env.LOGIN_RATE_LIMIT_MAX, 10);
const RATE_WINDOW_MS = 15 * 60 * 1000;

const MAX_BODY_BYTES = 64 * 1024;
const MAX_NIGHTS = 30;
const MAX_MONTHS_AHEAD = 18;
const MAX_GUESTS = 7;

const COTTAGES = {
  'chatka-modra': 'Modrá chata u řeky',
  'chatka-zelena': 'Zelená chata u řeky',
  'chatka-zluta': 'Žlutá chata u řeky',
  'chatka-oranzova': 'Oranžová chata u řeky',
  'chatka-ruzova': 'Růžová chata u řeky'
};

const STATUS_PENDING = 'Čeká na potvrzení';
const STATUS_CANCELLED = 'Stornováno';
const BOOKING_STATUSES = [STATUS_PENDING, 'Potvrzeno', 'Zaplaceno', STATUS_CANCELLED];

const INQUIRY_TYPES = ['wellness', 'bowling', 'sal', 'svatba', 'firma', 'hotel', 'pujcovna', 'domky', 'resort', 'balicek', 'jine'];

const PUBLIC_SETTINGS = [
  'phone', 'email', 'contactPerson', 'address',
  'cottagePricePerNight', 'cityTaxPerAdultNight', 'announcement', 'echalupy'
];

function positiveInt(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

// =============================================================
// ÚLOŽIŠTĚ (JSON soubory)
// =============================================================
function initStorage() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const file of [BOOKINGS_FILE, INQUIRIES_FILE, REVIEWS_FILE]) {
    if (!fs.existsSync(file)) fs.writeFileSync(file, '[]\n', { mode: 0o600 });
  }
  if (!fs.existsSync(SETTINGS_FILE)) fs.copyFileSync(DEFAULT_SETTINGS_FILE, SETTINGS_FILE);
}

// Poškozený soubor záměrně vyhodí chybu – tichá náhrada prázdným seznamem
// by při dalším zápisu smazala všechny rezervace.
async function readJSON(file) {
  return JSON.parse(await fsp.readFile(file, 'utf8'));
}

async function readSettings() {
  return { cityTaxPerAdultNight: 35, ...(await readJSON(SETTINGS_FILE)) };
}

// Atomický zápis: dočasný soubor + přejmenování.
async function writeJSON(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  const handle = await fsp.open(tmp, 'w', 0o600);
  try {
    await handle.writeFile(JSON.stringify(data, null, 2) + '\n', 'utf8');
    await handle.sync();
  } finally {
    await handle.close();
  }
  await fsp.rename(tmp, file);
}

// Všechny operace „přečti – ověř – zapiš“ běží jedna po druhé.
let queue = Promise.resolve();
function exclusive(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

// =============================================================
// CHYBY A ODPOVĚDI
// =============================================================
class HttpError extends Error {
  constructor(status, message, extra = {}, headers = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
    this.headers = headers;
  }
}

const invalid = fields =>
  new HttpError(400, `Zkontrolujte prosím vyplněné údaje. ${Object.values(fields).join(' ')}`, { fields });

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'"
};

function sendJSON(res, status, data, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers
  });
  res.end(JSON.stringify(data));
}

function sendPage(res, status, title, text, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers
  });
  res.end(`<!DOCTYPE html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Resort Koloděje</title></head>
<body><h1>${title}</h1><p>${text}</p><p><a href="/">Zpět na úvodní stránku</a></p></body></html>`);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        req.removeAllListeners('data');
        req.resume();
        reject(new HttpError(413, 'Odeslaná data jsou příliš velká.', {}, { Connection: 'close' }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('error', reject);
    req.on('end', () => {
      let body;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      } catch {
        return reject(new HttpError(400, 'Neplatný formát dat (očekává se JSON).'));
      }
      if (!isObject(body)) return reject(new HttpError(400, 'Neplatný formát dat (očekává se objekt).'));
      resolve(body);
    });
  });
}

// =============================================================
// OMEZENÍ POČTU POŽADAVKŮ A PŘIHLÁŠENÍ SPRÁVCE
// =============================================================
const rateBuckets = new Map(); // "skupina|ip" -> { count, resetAt }
const adminTokens = new Map(); // token -> čas vypršení

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets) if (bucket.resetAt <= now) rateBuckets.delete(key);
  for (const [token, expiresAt] of adminTokens) if (expiresAt <= now) adminTokens.delete(token);
}, 60 * 1000).unref();

function clientIp(req) {
  // X-Forwarded-For lze podvrhnout, proto se používá jen za vlastní proxy
  // a bere se poslední položka, kterou proxy sama doplnila.
  if (TRUST_PROXY && req.headers['x-forwarded-for']) {
    return req.headers['x-forwarded-for'].split(',').pop().trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function rateLimit(req, group, max) {
  const key = `${group}|${clientIp(req)}`;
  const now = Date.now();
  let bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateBuckets.set(key, bucket);
  }
  bucket.count += 1;
  if (bucket.count > max) {
    throw new HttpError(429, 'Příliš mnoho požadavků. Zkuste to prosím za chvíli znovu.', {}, {
      'Retry-After': String(Math.ceil((bucket.resetAt - now) / 1000))
    });
  }
}

function limitPublic(req, group) {
  if (!isAdmin(req)) rateLimit(req, group, RATE_LIMIT_MAX);
}

const sha256 = value => crypto.createHash('sha256').update(value).digest();

function passwordMatches(candidate) {
  return typeof candidate === 'string' &&
    crypto.timingSafeEqual(sha256(candidate), sha256(ADMIN_PASSWORD));
}

function bearerToken(req) {
  const match = /^Bearer (\S+)$/.exec(req.headers.authorization || '');
  return match ? match[1] : '';
}

function isAdmin(req) {
  return (adminTokens.get(bearerToken(req)) || 0) > Date.now();
}

function requireAdmin(req) {
  if (!isAdmin(req)) throw new HttpError(401, 'Přístup odepřen. Přihlaste se prosím do správy.');
}

// =============================================================
// VALIDACE
// =============================================================
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

// Každá kontrola vrací očištěnou hodnotu; chybu zapíše do objektu `errors`.
function checkText(errors, field, value, { label, max, min = 1, required = true, multiline = false }) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') {
    errors[field] = `${label}: neplatná hodnota.`;
    return '';
  }
  const text = value.replace(/\r\n?/g, '\n').trim();
  const forbidden = multiline ? /[\u0000-\u0009\u000b-\u001f\u007f]/ : /[\u0000-\u001f\u007f]/;
  if (!text) {
    if (required) errors[field] = `${label}: povinný údaj.`;
  } else if (forbidden.test(multiline ? text.replace(/\t/g, ' ') : text)) {
    errors[field] = `${label}: obsahuje nepovolené znaky.`;
  } else if (text.length < min) {
    errors[field] = `${label}: zadejte alespoň ${min} znaky.`;
  } else if (text.length > max) {
    errors[field] = `${label}: nejvýše ${max} znaků.`;
  }
  return text;
}

function checkName(errors, field, value, label, max = 60) {
  const name = checkText(errors, field, value, { label, max });
  if (!errors[field] && !/\p{L}/u.test(name)) errors[field] = `${label}: zadejte platné jméno.`;
  return name;
}

function checkEmail(errors, value) {
  const email = checkText(errors, 'email', value, { label: 'E-mail', max: 254 }).toLowerCase();
  if (!errors.email && !/^[^\s@<>"',;:()[\]\\]+@[\p{L}\d-]+(\.[\p{L}\d-]+)*\.\p{L}{2,}$/u.test(email)) {
    errors.email = 'Zadejte platnou e-mailovou adresu.';
  }
  return email;
}

function checkPhone(errors, value) {
  const phone = checkText(errors, 'phone', value, { label: 'Telefon', max: 25 });
  const digits = phone.replace(/\D/g, '').length;
  if (!errors.phone && (!/^\+?[\d ()/.-]+$/.test(phone) || digits < 9 || digits > 15)) {
    errors.phone = 'Zadejte platné telefonní číslo, např. +420 777 123 456.';
  }
  return phone;
}

function checkInt(errors, field, value, { label, min, max, fallback }) {
  if ((value === undefined || value === null || value === '') && fallback !== undefined) return fallback;
  const n = typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : value;
  if (!Number.isInteger(n) || n < min || n > max) {
    errors[field] = `${label}: zadejte celé číslo od ${min} do ${max}.`;
    return min;
  }
  return n;
}

function checkUrl(errors, field, value, label) {
  const url = checkText(errors, field, value, { label, max: 500 });
  if (!errors[field] && !/^https:\/\/[^\s"'<>]+$/.test(url)) errors[field] = `${label}: zadejte adresu začínající https://.`;
  return url;
}

// Skryté pole „website“ lidé nevidí, vyplňují ho jen roboti.
function checkHoneypot(body) {
  if (body.website !== undefined && body.website !== null && body.website !== '') {
    throw new HttpError(400, 'Formulář se nepodařilo odeslat. Zavolejte nám prosím nebo napište e-mail.', { fields: {} });
  }
}

// --- Datumy: řetězce YYYY-MM-DD, které lze přímo porovnávat ---
function isRealDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const pragueDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit'
});
const today = () => pragueDate.format(new Date());

const nightsBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

function addMonths(date, months) {
  const [y, m, d] = date.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10);
}

function validateBooking(body) {
  checkHoneypot(body);
  const errors = {};
  const { unitId, checkin, checkout } = body;
  const now = today();

  if (typeof unitId !== 'string' || !Object.hasOwn(COTTAGES, unitId)) errors.unitId = 'Vyberte jednu z chatek.';

  if (!isRealDate(checkin)) errors.checkin = 'Zadejte platné datum příjezdu.';
  else if (checkin < now) errors.checkin = 'Datum příjezdu nesmí být v minulosti.';
  else if (checkin > addMonths(now, MAX_MONTHS_AHEAD)) errors.checkin = `Rezervovat lze nejvýše ${MAX_MONTHS_AHEAD} měsíců dopředu.`;

  if (!isRealDate(checkout)) errors.checkout = 'Zadejte platné datum odjezdu.';
  else if (isRealDate(checkin)) {
    if (checkout <= checkin) errors.checkout = 'Datum odjezdu musí být po datu příjezdu.';
    else if (nightsBetween(checkin, checkout) > MAX_NIGHTS) errors.checkout = `Pobyt může mít nejvýše ${MAX_NIGHTS} nocí.`;
  }

  const adults = checkInt(errors, 'adults', body.adults, { label: 'Počet dospělých', min: 1, max: MAX_GUESTS });
  const children = checkInt(errors, 'children', body.children, { label: 'Počet dětí', min: 0, max: MAX_GUESTS - 1, fallback: 0 });
  if (!errors.adults && !errors.children && adults + children > MAX_GUESTS) {
    errors.adults = `Do chatky se vejde nejvýše ${MAX_GUESTS} osob.`;
  }

  const addons = body.addons ?? {};
  if (!isObject(addons) || (addons.pet !== undefined && typeof addons.pet !== 'boolean')) {
    errors.addons = 'Neplatná volba doplňků.';
  }

  const input = isObject(body.customer) ? body.customer : {};
  const customer = {
    firstName: checkName(errors, 'firstName', input.firstName, 'Jméno'),
    lastName: checkName(errors, 'lastName', input.lastName, 'Příjmení'),
    email: checkEmail(errors, input.email),
    phone: checkPhone(errors, input.phone),
    note: checkText(errors, 'note', input.note, { label: 'Poznámka', max: 1000, required: false, multiline: true })
  };

  if (Object.keys(errors).length) throw invalid(errors);
  return { unitId, checkin, checkout, adults, children, addons: { pet: addons.pet === true }, customer };
}

function validateInquiry(body) {
  checkHoneypot(body);
  const errors = {};
  if (!INQUIRY_TYPES.includes(body.type)) errors.type = 'Vyberte typ poptávky.';
  const preferredDate = body.preferredDate || null;
  if (preferredDate !== null) {
    if (!isRealDate(preferredDate)) errors.preferredDate = 'Zadejte platné datum.';
    else if (preferredDate < today()) errors.preferredDate = 'Datum nesmí být v minulosti.';
  }
  const inquiry = {
    type: body.type,
    name: checkName(errors, 'name', body.name, 'Jméno', 120),
    email: checkEmail(errors, body.email),
    phone: checkPhone(errors, body.phone),
    guestCount: checkInt(errors, 'guestCount', body.guestCount, { label: 'Počet osob', min: 1, max: 1000, fallback: null }),
    preferredDate,
    note: checkText(errors, 'note', body.note, { label: 'Poznámka', max: 2000, required: false, multiline: true })
  };
  if (Object.keys(errors).length) throw invalid(errors);
  return inquiry;
}

function validateReview(body) {
  checkHoneypot(body);
  const errors = {};
  const review = {
    name: checkName(errors, 'name', body.name, 'Jméno', 80),
    rating: checkInt(errors, 'rating', body.rating, { label: 'Hodnocení', min: 1, max: 5 }),
    stay: checkText(errors, 'stay', body.stay, { label: 'Pobyt', max: 100, required: false }),
    text: checkText(errors, 'text', body.text, { label: 'Text recenze', min: 3, max: 2000, multiline: true })
  };
  if (Object.keys(errors).length) throw invalid(errors);
  return review;
}

// Povolené klíče nastavení; cokoli jiného se odmítne.
const SETTINGS_RULES = {
  phone: (e, v) => checkPhone(e, v),
  email: (e, v) => checkEmail(e, v),
  contactPerson: (e, v) => checkName(e, 'contactPerson', v, 'Kontaktní osoba', 100),
  address: (e, v) => checkText(e, 'address', v, { label: 'Adresa', max: 200 }),
  cottagePricePerNight: (e, v) => checkInt(e, 'cottagePricePerNight', v, { label: 'Cena chatky za noc', min: 1, max: 100000 }),
  cityTaxPerAdultNight: (e, v) => checkInt(e, 'cityTaxPerAdultNight', v, { label: 'Pobytový poplatek', min: 0, max: 1000 }),
  announcement: (e, v) => ({
    enabled: v.enabled === true,
    badge: checkText(e, 'announcement.badge', v.badge, { label: 'Štítek', max: 60, required: false }),
    text: checkText(e, 'announcement.text', v.text, { label: 'Text oznámení', max: 500, required: v.enabled === true })
  }),
  echalupy: (e, v) => ({
    url: checkUrl(e, 'echalupy.url', v.url, 'Odkaz na e-chalupy'),
    id: checkText(e, 'echalupy.id', v.id, { label: 'ID objektu', max: 20 }),
    name: checkText(e, 'echalupy.name', v.name, { label: 'Název', max: 200, required: false }),
    active: v.active === true
  }),
  previo: (e, v) => ({
    hotelId: checkText(e, 'previo.hotelId', v.hotelId, { label: 'Previo ID', max: 20 }),
    embedMode: ['modal', 'redirect', 'embed'].includes(v.embedMode) ? v.embedMode : 'modal',
    url: checkUrl(e, 'previo.url', v.url, 'Odkaz na Previo'),
    note: checkText(e, 'previo.note', v.note, { label: 'Text pro hosty', max: 500, required: false, multiline: true }),
    active: v.active === true
  })
};

function validateSettings(body, current) {
  const errors = Object.create(null); // klíče přicházejí zvenku, i „__proto__“
  const changes = {};
  for (const [key, value] of Object.entries(body)) {
    if (!Object.hasOwn(SETTINGS_RULES, key)) {
      errors[key] = 'Toto nastavení nelze měnit.';
    } else if (['announcement', 'echalupy', 'previo'].includes(key)) {
      if (isObject(value)) changes[key] = SETTINGS_RULES[key](errors, { ...current[key], ...value });
      else errors[key] = 'Neplatná hodnota.';
    } else {
      changes[key] = SETTINGS_RULES[key](errors, value);
    }
  }
  if (Object.keys(errors).length) throw invalid(errors);
  return changes;
}

// =============================================================
// REZERVACE – POMOCNÉ FUNKCE
// =============================================================
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // bez zaměnitelných znaků

function newCode(prefix, isTaken) {
  for (;;) {
    const random = Array.from({ length: 6 }, () => CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)]).join('');
    const code = `${prefix}-${random}`;
    if (!isTaken(code)) return code;
  }
}

// Den odjezdu jednoho hosta může být dnem příjezdu dalšího.
function isOccupied(bookings, { unitId, checkin, checkout }, ignoreCode) {
  return bookings.some(b =>
    b.code !== ignoreCode && b.unitId === unitId && b.status !== STATUS_CANCELLED &&
    checkin < b.checkout && checkout > b.checkin);
}

const occupiedError = () => new HttpError(409,
  'Vybraný termín je bohužel už obsazený. Zvolte prosím jiné datum nebo jinou chatku.', { code: 'occupied' });

// To, co vidí host: bez kontaktů a bez interních údajů.
function guestView(b) {
  const { code, status, unitId, unitName, checkin, checkout, nights, adults, children, totalPrice, cityTax } = b;
  return { code, status, unitId, unitName, checkin, checkout, nights, adults, children, totalPrice, cityTax };
}

const sameCode = (b, code) => b.code.toUpperCase() === code.toUpperCase();

// Špatný kód i špatný e-mail dávají stejnou odpověď.
function findBooking(req, bookings, code, query) {
  const email = (query.get('email') || '').trim().toLowerCase();
  const booking = bookings.find(b => sameCode(b, code));
  if (!booking || (!isAdmin(req) && booking.customer.email !== email)) {
    throw new HttpError(404, 'Rezervaci s tímto kódem a e-mailem jsme nenašli.');
  }
  return booking;
}

// =============================================================
// API
// =============================================================
const routes = {
  // --- Přihlášení správce ---
  'POST /api/auth/login': async (req, res) => {
    if (!ADMIN_PASSWORD) {
      throw new HttpError(503, 'Přihlášení do správy je vypnuté: na serveru není nastavené heslo (ADMIN_PASSWORD).');
    }
    rateLimit(req, 'login', LOGIN_RATE_LIMIT_MAX);
    const { password } = await readBody(req);
    if (!passwordMatches(password)) throw new HttpError(401, 'Nesprávné heslo.');
    rateBuckets.delete(`login|${clientIp(req)}`);
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + TOKEN_TTL_MS;
    adminTokens.set(token, expiresAt);
    sendJSON(res, 200, { ok: true, token, expiresAt: new Date(expiresAt).toISOString() });
  },

  'GET /api/auth/verify': async (req, res) => {
    requireAdmin(req);
    sendJSON(res, 200, { ok: true });
  },

  'POST /api/auth/logout': async (req, res) => {
    adminTokens.delete(bearerToken(req));
    sendJSON(res, 200, { ok: true });
  },

  // --- Obsazenost (bez osobních údajů) ---
  'GET /api/availability': async (req, res) => {
    const now = today();
    const items = (await readJSON(BOOKINGS_FILE))
      .filter(b => b.status !== STATUS_CANCELLED && b.checkout > now)
      .map(({ unitId, checkin, checkout }) => ({ unitId, checkin, checkout }));
    sendJSON(res, 200, { ok: true, items });
  },

  // --- Rezervace ---
  'GET /api/bookings': async (req, res) => {
    requireAdmin(req);
    const items = await readJSON(BOOKINGS_FILE);
    sendJSON(res, 200, { ok: true, count: items.length, items });
  },

  'POST /api/bookings': async (req, res) => {
    limitPublic(req, 'submit');
    const input = validateBooking(await readBody(req));
    const booking = await exclusive(async () => {
      const bookings = await readJSON(BOOKINGS_FILE);
      if (isOccupied(bookings, input)) throw occupiedError();

      const settings = await readSettings();
      const nights = nightsBetween(input.checkin, input.checkout);
      const cityTax = nights * input.adults * settings.cityTaxPerAdultNight;
      const { customer, addons, ...stay } = input;
      const record = {
        code: newCode('RK', code => bookings.some(b => b.code === code)),
        createdAt: new Date().toISOString(),
        status: STATUS_PENDING,
        unitName: COTTAGES[input.unitId],
        ...stay,
        nights,
        pricePerNight: settings.cottagePricePerNight,
        cityTax,
        totalPrice: nights * settings.cottagePricePerNight + cityTax, // včetně pobytového poplatku
        addons,
        customer
      };
      await writeJSON(BOOKINGS_FILE, [record, ...bookings]);
      return record;
    });
    sendJSON(res, 201, { ok: true, booking: guestView(booking) });
  },

  'GET /api/bookings/:id': async (req, res, { id, query }) => {
    limitPublic(req, 'lookup');
    const booking = findBooking(req, await readJSON(BOOKINGS_FILE), id, query);
    sendJSON(res, 200, { ok: true, booking: isAdmin(req) ? booking : guestView(booking) });
  },

  'PUT /api/bookings/:id': async (req, res, { id }) => {
    requireAdmin(req);
    const { status } = await readBody(req);
    if (!BOOKING_STATUSES.includes(status)) throw invalid({ status: 'Neplatný stav rezervace.' });
    const booking = await exclusive(async () => {
      const bookings = await readJSON(BOOKINGS_FILE);
      const found = bookings.find(b => sameCode(b, id));
      if (!found) throw new HttpError(404, 'Rezervace nebyla nalezena.');
      // Obnovení stornované rezervace nesmí přepsat někoho, kdo termín mezitím získal.
      if (status !== STATUS_CANCELLED && isOccupied(bookings, found, found.code)) throw occupiedError();
      found.status = status;
      await writeJSON(BOOKINGS_FILE, bookings);
      return found;
    });
    sendJSON(res, 200, { ok: true, booking });
  },

  'DELETE /api/bookings/:id': async (req, res, { id, query }) => {
    limitPublic(req, 'lookup');
    const booking = await exclusive(async () => {
      const bookings = await readJSON(BOOKINGS_FILE);
      const found = findBooking(req, bookings, id, query);
      if (!isAdmin(req) && found.checkin < today()) {
        throw new HttpError(409, 'Pobyt už začal, storno prosím řešte telefonicky.', { code: 'started' });
      }
      if (found.status !== STATUS_CANCELLED) {
        found.status = STATUS_CANCELLED;
        await writeJSON(BOOKINGS_FILE, bookings);
      }
      return found;
    });
    sendJSON(res, 200, { ok: true, message: 'Rezervace byla stornována.', booking: guestView(booking) });
  },

  // --- Poptávky ---
  'GET /api/inquiries': async (req, res) => {
    requireAdmin(req);
    const items = await readJSON(INQUIRIES_FILE);
    sendJSON(res, 200, { ok: true, count: items.length, items });
  },

  'POST /api/inquiries': async (req, res) => {
    limitPublic(req, 'submit');
    const input = validateInquiry(await readBody(req));
    const id = await exclusive(async () => {
      const inquiries = await readJSON(INQUIRIES_FILE);
      const record = {
        id: newCode('INQ', code => inquiries.some(i => i.id === code)),
        createdAt: new Date().toISOString(),
        status: 'Nová poptávka',
        ...input
      };
      await writeJSON(INQUIRIES_FILE, [record, ...inquiries]);
      return record.id;
    });
    sendJSON(res, 201, { ok: true, inquiry: { id } });
  },

  // --- Recenze: veřejně jen schválené, správce vidí všechny ---
  'GET /api/reviews': async (req, res) => {
    const all = await readJSON(REVIEWS_FILE);
    const items = isAdmin(req) ? all : all
      .filter(r => r.approved === true)
      .map(({ id, name, rating, date, stay, text }) => ({ id, name, rating, date, stay, text }));
    sendJSON(res, 200, { ok: true, count: items.length, items });
  },

  'POST /api/reviews': async (req, res) => {
    limitPublic(req, 'submit');
    const input = validateReview(await readBody(req));
    await exclusive(async () => {
      const reviews = await readJSON(REVIEWS_FILE);
      const id = newCode('REV', code => reviews.some(r => r.id === code));
      await writeJSON(REVIEWS_FILE, [{ id, date: today(), ...input, approved: false }, ...reviews]);
    });
    sendJSON(res, 201, { ok: true, message: 'Děkujeme. Recenzi zveřejníme po schválení.' });
  },

  'PUT /api/reviews/:id': async (req, res, { id }) => {
    requireAdmin(req);
    const { approved } = await readBody(req);
    if (typeof approved !== 'boolean') throw invalid({ approved: 'Neplatná hodnota.' });
    const review = await exclusive(async () => {
      const reviews = await readJSON(REVIEWS_FILE);
      const found = reviews.find(r => r.id === id);
      if (!found) throw new HttpError(404, 'Recenze nebyla nalezena.');
      found.approved = approved;
      await writeJSON(REVIEWS_FILE, reviews);
      return found;
    });
    sendJSON(res, 200, { ok: true, review });
  },

  // --- Nastavení ---
  'GET /api/settings': async (req, res) => {
    const all = await readSettings();
    const settings = isAdmin(req) ? all : Object.fromEntries(PUBLIC_SETTINGS.map(key => [key, all[key]]));
    sendJSON(res, 200, { ok: true, settings });
  },

  'PUT /api/settings': async (req, res) => {
    requireAdmin(req);
    const body = await readBody(req);
    const settings = await exclusive(async () => {
      const current = await readSettings();
      const updated = { ...current, ...validateSettings(body, current), updatedAt: new Date().toISOString() };
      await writeJSON(SETTINGS_FILE, updated);
      return updated;
    });
    sendJSON(res, 200, { ok: true, settings });
  }
};

async function handleApi(req, res, pathname, query) {
  const item = /^\/api\/(bookings|reviews)\/([A-Za-z0-9-]{1,40})$/.exec(pathname);
  const route = item ? `/api/${item[1]}/:id` : pathname;
  const key = `${req.method} ${route}`;
  if (!Object.hasOwn(routes, key)) throw new HttpError(404, 'Tato adresa API neexistuje.');
  await routes[key](req, res, { id: item && item[2], query });
}

// =============================================================
// STATICKÉ SOUBORY – pouze public/, assets/ a admin.html
// =============================================================
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf'
};

// Vrátí cestu k souboru, nebo null, pokud adresa nepatří do povolených složek.
function resolveStatic(pathname) {
  if (pathname === '/admin' || pathname === '/admin.html') return ADMIN_PAGE;

  const inAssets = pathname.startsWith('/assets/');
  const root = inAssets ? ASSETS_DIR : PUBLIC_DIR;
  let relative = pathname.slice(inAssets ? '/assets/'.length : 1);
  if (relative === '' || relative.endsWith('/')) relative += 'index.html';

  // Žádné "..", skryté soubory, prázdné segmenty, zpětná lomítka ani nulové bajty.
  const safe = relative.split('/').every(segment =>
    segment !== '' && (!segment.startsWith('.') || segment === '.well-known') && !/[\\\0]/.test(segment));
  return safe ? path.join(root, relative) : null;
}

const gzipCache = new Map(); // cesta -> { etag, body }

async function gzipped(file, etag) {
  const cached = gzipCache.get(file);
  if (cached && cached.etag === etag) return cached.body;
  const body = await gzip(await fsp.readFile(file));
  gzipCache.set(file, { etag, body });
  return body;
}

async function handleStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendPage(res, 405, 'Nepovolená metoda', 'Tuto stránku lze jen zobrazit.', { Allow: 'GET, HEAD' });
  }
  if (pathname === '/admin/') {
    res.writeHead(301, { Location: '/admin' });
    return res.end();
  }

  const file = resolveStatic(pathname);
  const stats = file && await fsp.stat(file).catch(() => null);
  if (!stats || !stats.isFile()) {
    return sendPage(res, 404, 'Stránka nenalezena', 'Požadovaná stránka na našem webu neexistuje.');
  }

  const type = MIME_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const isText = type.includes('charset');
  const etag = `W/"${stats.size.toString(16)}-${Math.floor(stats.mtimeMs).toString(16)}"`;
  const headers = {
    'Content-Type': type,
    // Text se vždy ověří přes ETag (změny jsou vidět hned), obrázky a písma se drží týden.
    'Cache-Control': isText ? 'no-cache' : 'public, max-age=604800',
    ETag: etag
  };
  if (isText) headers.Vary = 'Accept-Encoding';
  if (file === ADMIN_PAGE) headers['X-Robots-Tag'] = 'noindex, nofollow';

  if ((req.headers['if-none-match'] || '').split(/\s*,\s*/).includes(etag)) {
    res.writeHead(304, headers);
    return res.end();
  }

  if (isText && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    const body = await gzipped(file, etag);
    res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': body.length });
    return res.end(req.method === 'HEAD' ? undefined : body);
  }

  res.writeHead(200, { ...headers, 'Content-Length': stats.size });
  if (req.method === 'HEAD') return res.end();
  pipeline(fs.createReadStream(file), res, () => {}); // přerušené stahování není chyba
}

// =============================================================
// SERVER
// =============================================================
const server = http.createServer(async (req, res) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);

  const [rawPath, ...rest] = req.url.split('?');
  const isApi = rawPath.startsWith('/api/');
  try {
    let pathname;
    try {
      pathname = decodeURIComponent(rawPath);
    } catch {
      throw new HttpError(400, 'Adresa stránky není platná.');
    }
    if (isApi) await handleApi(req, res, pathname, new URLSearchParams(rest.join('?')));
    else await handleStatic(req, res, pathname);
  } catch (err) {
    const known = err instanceof HttpError;
    if (!known) console.error(`Chyba při zpracování ${req.method} ${rawPath}:`, err);
    if (res.headersSent) return res.destroy();
    const status = known ? err.status : 500;
    const message = known ? err.message : 'Na serveru došlo k chybě. Zkuste to prosím později nebo nám zavolejte.';
    if (isApi) sendJSON(res, status, { ok: false, error: message, ...err.extra }, err.headers);
    else sendPage(res, status, status === 400 ? 'Neplatná adresa' : 'Chyba serveru', message);
  }
});

server.on('error', err => {
  console.error(err.code === 'EADDRINUSE'
    ? `Port ${PORT} je obsazený. Nastavte jiný přes proměnnou PORT.`
    : `Server se nepodařilo spustit: ${err.message}`);
  process.exit(1);
});

initStorage();
if (!ADMIN_PASSWORD) {
  console.warn('POZOR: proměnná ADMIN_PASSWORD není nastavená, přihlášení do správy je vypnuté.');
}
server.listen(PORT, () => {
  const { port } = server.address();
  console.log(`Resort Koloděje běží na http://localhost:${port}/ (správa: /admin, data: ${DATA_DIR})`);
});

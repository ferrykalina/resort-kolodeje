const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function readJSON(file, fallback = []) {
  try {
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, JSON.stringify(fallback, null, 2), 'utf8');
      return fallback;
    }
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    console.error(`Error reading ${file}:`, e);
    return fallback;
  }
}

function writeJSON(file, data) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error(`Error writing ${file}:`, e);
    return false;
  }
}

// In-memory active admin tokens
const ADMIN_TOKENS = new Set(['admin-token-kolodeje-2026']);
const ADMIN_PINS = ['2026', '1234', 'admin2026'];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.ics': 'text/calendar; charset=utf-8'
};

// Helper: Read JSON request body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) { // 1MB limit
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON format'));
      }
    });
    req.on('error', reject);
  });
}

// Helper: JSON response
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Cache-Control': 'no-cache, no-store, must-revalidate'
  });
  res.end(JSON.stringify(data));
}

// Helper: Auth check
function verifyAdmin(req) {
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (ADMIN_TOKENS.has(token)) return true;
  }
  const customHeader = req.headers['x-admin-token'] || '';
  if (ADMIN_TOKENS.has(customHeader)) return true;
  return false;
}

// SPAYD Czech QR Payment string generator
function generateSpaydString(iban, amount, variableSymbol, message) {
  const cleanMsg = (message || 'Resort Kolodeje').replace(/[^a-zA-Z0-9 ]/g, '').substring(0, 60);
  const cleanVs = (variableSymbol || '1').replace(/\D/g, '').substring(0, 10);
  return `SPD*1.0*ACC:${iban}*AM:${amount.toFixed(2)}*CC:CZK*MSG:${cleanMsg}*X-VS:${cleanVs}`;
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      'Access-Control-Max-Age': '86400'
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost:3000'}`);
  const pathname = parsedUrl.pathname;

  // =============================================================
  // REST API ROUTES
  // =============================================================
  if (pathname.startsWith('/api/')) {

    // --- 1. AUTH: Admin Login ---
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      try {
        const body = await parseBody(req);
        const pin = String(body.pin || body.password || '').trim();
        if (ADMIN_PINS.includes(pin)) {
          const token = `admin-token-kolodeje-2026-${Date.now()}`;
          ADMIN_TOKENS.add(token);
          return sendJSON(res, 200, {
            ok: true,
            token: token,
            role: 'manager',
            message: 'Přihlášení do správy resortu bylo úspěšné'
          });
        } else {
          return sendJSON(res, 401, { ok: false, error: 'Neplatný bezpečnostní PIN nebo heslo' });
        }
      } catch (e) {
        return sendJSON(res, 400, { ok: false, error: e.message });
      }
    }

    // --- 2. AUTH: Verify Token ---
    if (pathname === '/api/auth/verify' && req.method === 'GET') {
      const valid = verifyAdmin(req);
      return sendJSON(res, valid ? 200 : 401, { ok: valid, role: valid ? 'manager' : null });
    }

    // --- 3. PUBLIC: Availability (calendar occupied dates, NO PII LEAK) ---
    if (pathname === '/api/availability' && req.method === 'GET') {
      const bookings = readJSON(BOOKINGS_FILE, []);
      // Filter out canceled, return ONLY unit, dates, and category
      const publicAvailability = bookings
        .filter(b => b.status !== 'Stornováno')
        .map(b => ({
          unitId: b.unitId,
          checkin: b.checkin,
          checkout: b.checkout,
          timeSlot: b.timeSlot,
          status: b.status
        }));
      return sendJSON(res, 200, { ok: true, count: publicAvailability.length, items: publicAvailability });
    }

    // --- 4. BOOKINGS: Get all (Protected Admin) ---
    if (pathname === '/api/bookings' && req.method === 'GET') {
      if (!verifyAdmin(req)) {
        return sendJSON(res, 401, { ok: false, error: 'Přístup odepřen: vyžadováno přihlášení správce' });
      }
      const bookings = readJSON(BOOKINGS_FILE, []);
      return sendJSON(res, 200, { ok: true, count: bookings.length, items: bookings });
    }

    // --- 5. BOOKINGS: Create new booking (Public / Web engine) ---
    if (pathname === '/api/bookings' && req.method === 'POST') {
      try {
        const body = await parseBody(req);
        if (!body.unitId || !body.checkin || !body.customer || !body.customer.email) {
          return sendJSON(res, 400, { ok: false, error: 'Chybí povinné údaje rezervace (jednotka, termín, kontakt)' });
        }

        const bookings = readJSON(BOOKINGS_FILE, []);

        // Overlap verification for overnight units
        if (body.checkout) {
          const hasOverlap = bookings.some(b => {
            if (b.status === 'Stornováno') return false;
            if (b.unitId !== body.unitId) return false;
            if (!b.checkout) return false;
            // Overlap condition: startA < endB && endA > startB
            return (body.checkin < b.checkout && body.checkout > b.checkin);
          });

          if (hasOverlap) {
            return sendJSON(res, 409, { ok: false, error: 'Vybraný termín byl právě obsazen jiným hostem. Zvolte prosím jiné datum.' });
          }
        }

        // Generate unique booking code
        const randNum = Math.floor(1000 + Math.random() * 9000);
        const code = `RK-2026-${randNum}`;
        const vsNumber = String(260000 + randNum);

        // Calculate nights
        let nights = 1;
        if (body.checkin && body.checkout) {
          const d1 = new Date(body.checkin);
          const d2 = new Date(body.checkout);
          nights = Math.max(1, Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)));
        }

        // Server-side calculated price validation
        const adults = Math.max(1, parseInt(body.adults) || 2);
        const children = Math.max(0, parseInt(body.children) || 0);
        const isCottage = String(body.unitId).startsWith('chatka');
        const isWellness = body.unitId === 'wellness-private';
        const isBowling = String(body.unitId).startsWith('bowling');
        const isHotel = String(body.unitId).startsWith('hotel');

        let basePrice = 0;
        let cityTax = 0;

        if (isCottage) {
          basePrice = nights * 2850;
          cityTax = 35 * adults * nights;
        } else if (isHotel) {
          basePrice = nights * 1950;
          cityTax = 35 * adults * nights;
        } else if (isWellness) {
          basePrice = 1490;
        } else if (isBowling) {
          basePrice = 450;
        } else {
          basePrice = parseInt(body.totalPrice) || 3000;
        }

        let addonsPrice = 0;
        const addons = body.addons || {};
        if (addons.breakfast) addonsPrice += (240 * (adults + children) * nights);
        if (addons.boat) addonsPrice += (400 * nights);
        if (addons.wellness) addonsPrice += 1200;
        if (addons.wood) addonsPrice += 250;
        if (addons.pet) addonsPrice += (150 * nights);
        if (addons.bowling) addonsPrice += 450;

        // Discount code
        let discount = 0;
        const promo = String(body.promoCode || '').toUpperCase().trim();
        if (promo === 'KOLODEJE10') {
          discount = Math.round((basePrice + addonsPrice) * 0.10);
        } else if (promo === 'LETO2026') {
          discount = 500;
        }

        const calculatedTotal = Math.max(0, basePrice + addonsPrice + cityTax - discount);

        // Czech SPAYD QR format
        const IBAN_RESORT = 'CZ6508000000001920001453';
        const spaydString = generateSpaydString(IBAN_RESORT, calculatedTotal, vsNumber, `Rezervace ${code} Resort Kolodeje`);

        const newBooking = {
          code: code,
          createdAt: new Date().toISOString(),
          status: body.paymentMethod === 'card' ? 'Zaplaceno' : 'Potvrzeno',
          paymentMethod: body.paymentMethod || 'qr_transfer',
          unitId: body.unitId,
          unitName: body.unitName || 'Ubytovací jednotka',
          category: isCottage ? 'chatky' : (isBowling ? 'bowling' : (isWellness ? 'wellness' : 'hotel')),
          checkin: body.checkin,
          checkout: body.checkout || null,
          timeSlot: body.timeSlot || null,
          durationText: body.checkout ? `${nights} noci` : '1 termín',
          adults: adults,
          children: children,
          addons: addons,
          promoCode: promo || null,
          discount: discount,
          cityTax: cityTax,
          totalPrice: calculatedTotal,
          payment: {
            iban: IBAN_RESORT,
            bankName: 'Česká spořitelna, a.s.',
            variableSymbol: vsNumber,
            spayd: spaydString,
            isPaid: body.paymentMethod === 'card'
          },
          customer: {
            firstName: String(body.customer.firstName || '').trim(),
            lastName: String(body.customer.lastName || '').trim(),
            email: String(body.customer.email || '').trim().toLowerCase(),
            phone: String(body.customer.phone || '').trim(),
            note: String(body.customer.note || '').trim()
          }
        };

        bookings.unshift(newBooking);
        writeJSON(BOOKINGS_FILE, bookings);

        return sendJSON(res, 201, {
          ok: true,
          message: 'Rezervace byla úspěšně uložena a potvrzena',
          booking: newBooking
        });

      } catch (e) {
        console.error('Error saving booking:', e);
        return sendJSON(res, 500, { ok: false, error: 'Chyba serveru při ukládání: ' + e.message });
      }
    }

    // --- 6. BOOKINGS: Get single booking (Guest lookup / Admin) ---
    const bookingMatch = pathname.match(/^\/api\/bookings\/([A-Za-z0-9\-]+)$/);
    if (bookingMatch && req.method === 'GET') {
      const code = bookingMatch[1];
      const email = (parsedUrl.searchParams.get('email') || '').toLowerCase().trim();
      const isAdmin = verifyAdmin(req);

      const bookings = readJSON(BOOKINGS_FILE, []);
      const found = bookings.find(b => b.code.toLowerCase() === code.toLowerCase());

      if (!found) {
        return sendJSON(res, 404, { ok: false, error: 'Rezervace s tímto kódem nebyla nalezena' });
      }

      // Guest access requires email match; admin bypasses
      if (!isAdmin) {
        if (!email || found.customer.email.toLowerCase() !== email) {
          return sendJSON(res, 403, { ok: false, error: 'Pro zobrazení rezervace je nutné uvést správný kontrolní e-mail' });
        }
      }

      return sendJSON(res, 200, { ok: true, booking: found });
    }

    // --- 7. BOOKINGS: Update Status (Protected Admin) ---
    if (bookingMatch && req.method === 'PUT') {
      if (!verifyAdmin(req)) {
        return sendJSON(res, 401, { ok: false, error: 'Přístup odepřen' });
      }
      try {
        const code = bookingMatch[1];
        const body = await parseBody(req);
        const bookings = readJSON(BOOKINGS_FILE, []);
        const idx = bookings.findIndex(b => b.code.toLowerCase() === code.toLowerCase());

        if (idx === -1) {
          return sendJSON(res, 404, { ok: false, error: 'Rezervace nebyla nalezena' });
        }

        if (body.status) bookings[idx].status = body.status;
        if (body.paymentMethod) bookings[idx].paymentMethod = body.paymentMethod;
        if (body.note) bookings[idx].customer.note = body.note;

        writeJSON(BOOKINGS_FILE, bookings);
        return sendJSON(res, 200, { ok: true, message: `Stav rezervace ${code} upraven`, booking: bookings[idx] });
      } catch (e) {
        return sendJSON(res, 400, { ok: false, error: e.message });
      }
    }

    // --- 8. BOOKINGS: Cancel booking by Guest or Admin ---
    if (bookingMatch && req.method === 'DELETE') {
      const code = bookingMatch[1];
      const email = (parsedUrl.searchParams.get('email') || '').toLowerCase().trim();
      const isAdmin = verifyAdmin(req);

      const bookings = readJSON(BOOKINGS_FILE, []);
      const idx = bookings.findIndex(b => b.code.toLowerCase() === code.toLowerCase());

      if (idx === -1) {
        return sendJSON(res, 404, { ok: false, error: 'Rezervace nebyla nalezena' });
      }

      if (!isAdmin && (!email || bookings[idx].customer.email.toLowerCase() !== email)) {
        return sendJSON(res, 403, { ok: false, error: 'Neoprávněný požadavek na storno: e-mail neodpovídá' });
      }

      bookings[idx].status = 'Stornováno';
      writeJSON(BOOKINGS_FILE, bookings);
      return sendJSON(res, 200, { ok: true, message: `Rezervace ${code} byla stornována a termín uvolněn` });
    }

    // --- 9. INQUIRIES: Corporate / Weddings ---
    if (pathname === '/api/inquiries' && req.method === 'POST') {
      try {
        const body = await parseBody(req);
        const inquiries = readJSON(INQUIRIES_FILE, []);
        const newInq = {
          id: `INQ-2026-${Math.floor(100 + Math.random() * 900)}`,
          createdAt: new Date().toISOString(),
          type: body.type || 'akce',
          name: String(body.name || '').trim(),
          email: String(body.email || '').trim(),
          phone: String(body.phone || '').trim(),
          guestCount: parseInt(body.guestCount) || 10,
          preferredDate: body.preferredDate || null,
          note: String(body.note || '').trim(),
          status: 'Nová poptávka'
        };
        inquiries.unshift(newInq);
        writeJSON(INQUIRIES_FILE, inquiries);
        return sendJSON(res, 201, { ok: true, message: 'Vaše poptávka byla přijata. Recepce resortu se vám ozve do 24 hodin.', inquiry: newInq });
      } catch (e) {
        return sendJSON(res, 400, { ok: false, error: e.message });
      }
    }

    if (pathname === '/api/inquiries' && req.method === 'GET') {
      if (!verifyAdmin(req)) return sendJSON(res, 401, { ok: false, error: 'Přístup odepřen' });
      const inquiries = readJSON(INQUIRIES_FILE, []);
      return sendJSON(res, 200, { ok: true, count: inquiries.length, items: inquiries });
    }

    // --- 10. REVIEWS: Guest Book ---
    if (pathname === '/api/reviews' && req.method === 'GET') {
      const reviews = readJSON(REVIEWS_FILE, []);
      return sendJSON(res, 200, { ok: true, count: reviews.length, items: reviews });
    }

    if (pathname === '/api/reviews' && req.method === 'POST') {
      try {
        const body = await parseBody(req);
        const reviews = readJSON(REVIEWS_FILE, []);
        const newRev = {
          id: `rev-${Date.now()}`,
          name: String(body.name || 'Host resortu').trim(),
          rating: Math.min(5, Math.max(1, parseInt(body.rating) || 5)),
          date: new Date().toISOString().split('T')[0],
          stay: String(body.stay || 'Pobyt u Lužnice').trim(),
          text: String(body.text || '').trim(),
          verified: true
        };
        reviews.unshift(newRev);
        writeJSON(REVIEWS_FILE, reviews);
        return sendJSON(res, 201, { ok: true, message: 'Děkujeme za vaši recenzi!', review: newRev });
      } catch (e) {
        return sendJSON(res, 400, { ok: false, error: e.message });
      }
    }

    // --- 11. RIVER & WEATHER DATA ---
    if (pathname === '/api/river-weather' && req.method === 'GET') {
      return sendJSON(res, 200, {
        river: {
          name: 'Lužnice (Koloděje nad Lužnicí)',
          waterTemperatureC: 18.2,
          flowRateM3s: 8.4,
          waterLevelCm: 68,
          statusText: 'Ideální stav pro lodičky a paddleboardy',
          fishingCondition: 'Výborná aktivita ryb'
        },
        weather: {
          temperatureC: 21,
          condition: 'Polojasno',
          windKmh: 9,
          humidityPct: 58,
          forecast: [
            { day: 'Dnes', temp: '21 °C', icon: '☀️' },
            { day: 'Zítra', temp: '22 °C', icon: '🌤️' },
            { day: 'Neděle', temp: '20 °C', icon: '⛅' }
          ]
        }
      });
    }

    // --- 12. SETTINGS & PREVIO CONFIG ---
    if (pathname === '/api/settings' && req.method === 'GET') {
      const defaultSettings = {
        resortName: 'Resort Koloděje · U Lužnice',
        tagline: 'Místo, kde se zastaví čas',
        phone: '+420 724 289 129',
        email: 'ubytovani@kolodejenadluznici.cz',
        contactPerson: 'Radek Šíma',
        address: 'Koloděje nad Lužnicí, 375 01 Týn nad Vltavou',
        gps: '49.2562 N, 14.4231 E',
        announcement: {
          enabled: true,
          badge: 'Harmonogram 2026/2027',
          text: 'Domky u řeky jsou v plném provozu. Wellness, saunový svět a bowling otevíráme v listopadu 2026! Hotel a restauraci začátkem roku 2027.'
        },
        previo: {
          hotelId: '784920',
          url: 'https://booking.previo.app/?hotel_id=784920',
          embedMode: 'modal',
          active: true,
          note: 'Online rezervace probíhají přes zabezpečený systém Previo.'
        }
      };
      const settings = readJSON(SETTINGS_FILE, defaultSettings);
      return sendJSON(res, 200, { ok: true, settings });
    }

    if (pathname === '/api/settings' && req.method === 'PUT') {
      if (!verifyAdmin(req)) return sendJSON(res, 401, { ok: false, error: 'Přístup odepřen' });
      try {
        const body = await parseBody(req);
        const current = readJSON(SETTINGS_FILE, {});
        const updated = { ...current, ...body, updatedAt: new Date().toISOString() };
        writeJSON(SETTINGS_FILE, updated);
        return sendJSON(res, 200, { ok: true, message: 'Nastavení resortu a Previo integrace bylo úspěšně uloženo', settings: updated });
      } catch (e) {
        return sendJSON(res, 400, { ok: false, error: e.message });
      }
    }

    // If API route not found
    return sendJSON(res, 404, { ok: false, error: 'Endpoint nebyl nalezen' });
  }

  // =============================================================
  // STATIC FILE SERVING
  // =============================================================
  try {
    let reqUrl = decodeURI(pathname);
    if (reqUrl === '/') reqUrl = '/index.html';
    if (reqUrl === '/admin' || reqUrl === '/admin/') reqUrl = '/admin.html';

    const safePath = path.normalize(path.join(ROOT_DIR, reqUrl));
    if (!safePath.startsWith(ROOT_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('403 Forbidden');
      return;
    }

    fs.stat(safePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 Nenalezeno</h1><p>Soubor na serveru Resort Koloděje nebyl nalezen.</p>');
        return;
      }

      const ext = path.extname(safePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stats.size,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*'
      });

      const stream = fs.createReadStream(safePath);
      stream.pipe(res);
    });
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('500 Chyba serveru: ' + e.message);
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    const fallbackPort = Number(PORT) + 1;
    console.warn(`Port ${PORT} je obsazen, zkouším port ${fallbackPort}...`);
    server.listen(fallbackPort, () => {
      console.log(`Server běží na http://localhost:${fallbackPort}/`);
    });
  } else {
    console.error('Chyba serveru:', err);
  }
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  RESORT KOLODĚJE · PLNOHODNOTNÝ WEBOVÝ & API SERVER`);
  console.log(`  Adresa webu: http://localhost:${PORT}/`);
  console.log(`  Adresa adminu: http://localhost:${PORT}/admin.html`);
  console.log(`  REST API: http://localhost:${PORT}/api/`);
  console.log(`  Kořenový adresář: ${ROOT_DIR}`);
  console.log(`====================================================`);
});

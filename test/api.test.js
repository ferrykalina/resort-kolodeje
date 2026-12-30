'use strict';
const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PASSWORD = 'testovací heslo 123';
const running = [];

// Spustí skutečný server na náhodném portu s vlastní dočasnou složkou dat.
async function startServer(env = {}, seed = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'resort-test-'));
  for (const [name, content] of Object.entries(seed)) fs.writeFileSync(path.join(dataDir, name), content);
  const child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
    env: { PATH: process.env.PATH, PORT: '0', DATA_DIR: dataDir, RATE_LIMIT_MAX: '100000', ADMIN_PASSWORD: PASSWORD, ...env }
  });
  const srv = { child, dataDir, output: '' };
  running.push(srv);
  await new Promise((resolve, reject) => {
    const onData = chunk => {
      srv.output += chunk;
      const match = /localhost:(\d+)/.exec(srv.output);
      if (match) { srv.port = Number(match[1]); resolve(); }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', code => reject(new Error(`Server skončil (${code}): ${srv.output}`)));
  });
  srv.api = async (method, url, body, headers = {}) => {
    const res = await fetch(`http://127.0.0.1:${srv.port}${url}`, {
      method,
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* HTML */ }
    return { status: res.status, headers: res.headers, text, json };
  };
  srv.read = name => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
  srv.login = async () => {
    const res = await srv.api('POST', '/api/auth/login', { password: PASSWORD });
    assert.equal(res.status, 200);
    return { Authorization: `Bearer ${res.json.token}` };
  };
  return srv;
}

// Surový požadavek – fetch by adresu s ".." sám upravil.
function raw(port, target, headers = {}) {
  return new Promise((resolve, reject) => {
    http.get({ port, host: '127.0.0.1', path: target, headers }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    }).on('error', reject);
  });
}

const pragueToday = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());
const plusDays = n => new Date(Date.parse(pragueToday()) + n * 86400000).toISOString().slice(0, 10);

const customer = { firstName: 'Žofie', lastName: 'Příkladná', email: 'Zofie@Example.cz', phone: '+420 777 123 456', note: '' };
const booking = (over = {}) => ({
  unitId: 'chatka-modra', checkin: plusDays(10), checkout: plusDays(13), adults: 2, children: 1,
  addons: { pet: true }, customer, website: '', ...over
});
const inquiry = (over = {}) => ({
  type: 'svatba', name: 'Jan Zkušební', email: 'jan@example.cz', phone: '777123456',
  guestCount: 60, preferredDate: plusDays(100), note: 'Dobrý den', website: '', ...over
});

let s;
before(async () => { s = await startServer(); });
after(() => {
  for (const srv of running) {
    srv.child.kill();
    fs.rmSync(srv.dataDir, { recursive: true, force: true });
  }
});

describe('statické soubory', () => {
  test('server nevydá data, zdrojový kód ani nic mimo povolené složky', async () => {
    const targets = [
      '/data/bookings.json', '/data/settings.json', '/server.js', '/package.json', '/.git/config', '/.gitignore',
      '/code.html', '/DESIGN.md', '/test/api.test.js',
      '/../server.js', '/assets/../server.js', '/assets/../data/bookings.json', '/assets/images/../../server.js',
      '/%2e%2e/server.js', '/..%2fserver.js', '/assets/%2e%2e/server.js', '/assets/..%2f..%2fserver.js',
      '/assets/%2e%2e%2fserver.js', '/..%5cserver.js', '/assets/..\\server.js', '/%252e%252e/server.js',
      '/assets/../public/index.html', '/../assets/images/brand-logo.png',
      '//server.js', '//etc/passwd', '/assets//etc/passwd', '/assets/images', '/assets/', '/x%00.html', '/%61pi/bookings'
    ];
    for (const target of targets) {
      const res = await raw(s.port, target);
      assert.equal(res.status, 404, target);
      assert.match(res.body.toString(), /Stránka nenalezena/, target);
    }
  });

  test('neplatná adresa ani hlavička Host server neshodí', async () => {
    assert.equal((await raw(s.port, '/%E0%A4%A')).status, 400);
    assert.equal((await raw(s.port, '/api/%')).status, 400);
    assert.ok((await raw(s.port, '//', { Host: '[[' })).status < 500);
    assert.ok((await raw(s.port, '/api/availability', { Host: ':::' })).status === 200);
    assert.equal((await s.api('GET', '/api/availability')).status, 200);
  });

  test('obrázky z assets/ a správa se vydávají s bezpečnostními hlavičkami', async () => {
    const img = await raw(s.port, '/assets/images/brand-logo.png');
    assert.equal(img.status, 200);
    assert.equal(img.headers['content-type'], 'image/png');
    assert.match(img.headers['cache-control'], /max-age=\d+/);
    assert.equal(img.headers['x-content-type-options'], 'nosniff');
    assert.ok(img.headers['referrer-policy']);
    assert.match(img.headers['content-security-policy'], /frame-ancestors/);
    assert.deepEqual(img.body, fs.readFileSync(path.join(ROOT, 'assets/images/brand-logo.png')));

    for (const url of ['/admin', '/admin.html']) {
      const page = await raw(s.port, url);
      assert.equal(page.status, 200);
      assert.match(page.body.toString(), /Správa/);
    }
    assert.equal((await raw(s.port, '/admin/')).headers.location, '/admin');
  });

  test('text se komprimuje a podporuje ETag', async () => {
    const res = await raw(s.port, '/admin', { 'Accept-Encoding': 'gzip' });
    assert.equal(res.headers['content-encoding'], 'gzip');
    assert.equal(res.headers['cache-control'], 'no-cache');
    assert.deepEqual(require('node:zlib').gunzipSync(res.body), fs.readFileSync(path.join(ROOT, 'admin.html')));
    assert.equal((await raw(s.port, '/admin', { 'If-None-Match': res.headers.etag })).status, 304);
  });

  test('úvodní stránka je z public/', { skip: !fs.existsSync(path.join(ROOT, 'public/index.html')) && 'public/index.html zatím neexistuje' }, async () => {
    const res = await raw(s.port, '/');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, fs.readFileSync(path.join(ROOT, 'public/index.html')));
  });

  test('žádné CORS hlavičky', async () => {
    const res = await s.api('GET', '/api/availability', undefined, { Origin: 'https://cizi.example' });
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    const preflight = await s.api('OPTIONS', '/api/bookings', undefined, { Origin: 'https://cizi.example' });
    assert.equal(preflight.headers.get('access-control-allow-origin'), null);
  });
});

describe('přihlášení správce', () => {
  test('staré PINy a pevný token neplatí', async () => {
    for (const pin of ['2026', '1234', 'admin2026']) {
      assert.equal((await s.api('POST', '/api/auth/login', { pin })).status, 401);
      assert.equal((await s.api('POST', '/api/auth/login', { password: pin })).status, 401);
    }
    const old = 'admin-token-kolodeje-2026';
    assert.equal((await s.api('GET', '/api/bookings', undefined, { Authorization: `Bearer ${old}` })).status, 401);
    assert.equal((await s.api('GET', '/api/bookings', undefined, { 'X-Admin-Token': old })).status, 401);
    const html = fs.readFileSync(path.join(ROOT, 'admin.html'), 'utf8');
    assert.doesNotMatch(html, /admin-token-kolodeje|výchozí: 2026|=== '2026'/);
  });

  test('přihlášení, ověření a odhlášení', async () => {
    const auth = await s.login();
    const other = await s.login();
    assert.match(auth.Authorization, /^Bearer [0-9a-f]{64}$/);
    assert.notEqual(auth.Authorization, other.Authorization);
    assert.equal((await s.api('GET', '/api/auth/verify', undefined, auth)).status, 200);
    await s.api('POST', '/api/auth/logout', undefined, auth);
    assert.equal((await s.api('GET', '/api/auth/verify', undefined, auth)).status, 401);
    assert.equal((await s.api('GET', '/api/auth/verify', undefined, other)).status, 200);
  });

  test('správní adresy vyžadují přihlášení', async () => {
    for (const [method, url, body] of [
      ['GET', '/api/bookings'], ['GET', '/api/inquiries'], ['PUT', '/api/settings', { phone: '777123456' }],
      ['PUT', '/api/bookings/RK-AAAAAA', { status: 'Potvrzeno' }], ['PUT', '/api/reviews/REV-AAAAAA', { approved: true }]
    ]) assert.equal((await s.api(method, url, body)).status, 401, `${method} ${url}`);
  });

  test('bez ADMIN_PASSWORD je přihlášení vypnuté', async () => {
    const srv = await startServer({ ADMIN_PASSWORD: '' });
    assert.match(srv.output, /ADMIN_PASSWORD/);
    for (const body of [{ password: '' }, {}, { password: 'cokoli' }]) {
      const res = await srv.api('POST', '/api/auth/login', body);
      assert.equal(res.status, 503);
      assert.match(res.json.error, /vypnuté/);
    }
  });

  test('počet pokusů o přihlášení je omezený', async () => {
    const srv = await startServer({ LOGIN_RATE_LIMIT_MAX: '3' });
    for (let i = 0; i < 3; i++) assert.equal((await srv.api('POST', '/api/auth/login', { password: 'x' })).status, 401);
    const res = await srv.api('POST', '/api/auth/login', { password: PASSWORD });
    assert.equal(res.status, 429);
    assert.ok(Number(res.headers.get('retry-after')) > 0);
  });
});

describe('rezervace', () => {
  test('vytvoření: cena ze serveru, čeká na potvrzení, žádné platební údaje', async () => {
    const res = await s.api('POST', '/api/bookings', booking({ totalPrice: 1, status: 'Zaplaceno', paymentMethod: 'card', promoCode: 'KOLODEJE10' }));
    assert.equal(res.status, 201);
    const { code, ...rest } = res.json.booking;
    assert.match(code, /^RK-[2-9A-HJ-NP-Z]{6}$/);
    assert.deepEqual(rest, {
      status: 'Čeká na potvrzení', unitId: 'chatka-modra', unitName: 'Modrá chata u řeky',
      checkin: plusDays(10), checkout: plusDays(13), nights: 3, adults: 2, children: 1,
      totalPrice: 3 * 2850 + 3 * 2 * 35, cityTax: 210
    });
    const stored = s.read('bookings.json').find(b => b.code === code);
    assert.equal(stored.addons.pet, true);
    assert.equal(stored.customer.email, 'zofie@example.cz');
    assert.equal(stored.customer.firstName, 'Žofie');
    assert.doesNotMatch(JSON.stringify(stored) + res.text, /iban|spayd|paid|paymentMethod|CZ65/i);
  });

  test('překryv vrací 409, navazující pobyt a jiná chatka projdou', async () => {
    const stay = (a, b, unitId = 'chatka-zelena') => s.api('POST', '/api/bookings', booking({ unitId, checkin: plusDays(a), checkout: plusDays(b) }));
    assert.equal((await stay(20, 25)).status, 201);
    for (const [a, b] of [[20, 25], [18, 21], [24, 27], [21, 23], [19, 26]]) {
      const res = await stay(a, b);
      assert.equal(res.status, 409, `${a}-${b}`);
      assert.equal(res.json.ok, false);
      assert.equal(res.json.code, 'occupied');
      assert.ok(res.json.error);
    }
    assert.equal((await stay(25, 27)).status, 201);
    assert.equal((await stay(18, 20)).status, 201);
    assert.equal((await stay(20, 25, 'chatka-zluta')).status, 201);
  });

  test('ze souběžných žádostí o stejný termín uspěje právě jedna', async () => {
    const results = await Promise.all(Array.from({ length: 25 }, () =>
      s.api('POST', '/api/bookings', booking({ unitId: 'chatka-ruzova', checkin: plusDays(40), checkout: plusDays(42) }))));
    assert.equal(results.filter(r => r.status === 201).length, 1);
    assert.equal(results.filter(r => r.status === 409).length, 24);
  });

  test('souběžné rezervace různých termínů se všechny uloží', async () => {
    const results = await Promise.all(Array.from({ length: 25 }, (_, i) =>
      s.api('POST', '/api/bookings', booking({ unitId: 'chatka-oranzova', checkin: plusDays(60 + i), checkout: plusDays(61 + i) }))));
    const codes = results.map(r => r.json.booking.code);
    assert.equal(new Set(codes).size, 25);
    const stored = s.read('bookings.json').map(b => b.code);
    assert.ok(codes.every(code => stored.includes(code)));
    assert.deepEqual(fs.readdirSync(s.dataDir).filter(f => f.endsWith('.tmp')), []);
  });

  test('validace vrací 400 a chybu u správného pole', async () => {
    const before = s.read('bookings.json').length;
    const who = over => ({ customer: { ...customer, ...over } });
    const cases = [
      ['unitId', { unitId: 'wellness-private' }], ['unitId', { unitId: 'toString' }], ['unitId', { unitId: ['chatka-modra'] }],
      ['checkin', { checkin: '2027-02-30' }], ['checkin', { checkin: '1.2.2027' }], ['checkin', { checkin: undefined }],
      ['checkin', { checkin: plusDays(-1), checkout: plusDays(2) }],
      ['checkin', { checkin: plusDays(580), checkout: plusDays(582) }],
      ['checkout', { checkout: plusDays(10) }], ['checkout', { checkout: plusDays(9) }], ['checkout', { checkout: plusDays(41) }],
      ['checkout', { checkout: null }],
      ['adults', { adults: 0, children: 2 }], ['adults', { adults: 5, children: 3 }], ['adults', { adults: 8 }],
      ['adults', { adults: 1.5 }], ['adults', { adults: 'dva' }], ['adults', { adults: undefined }], ['children', { children: -1 }],
      ['addons', { addons: { pet: 'ano' } }], ['addons', { addons: [] }],
      ['firstName', { customer: undefined }], ['firstName', who({ firstName: ' ' })], ['firstName', who({ firstName: '123' })],
      ['lastName', who({ lastName: 'x'.repeat(61) })], ['lastName', who({ lastName: { a: 1 } })],
      ['email', who({ email: 'neplatny' })], ['email', who({ email: 'a@b' })], ['email', who({ email: 'a b@example.cz' })],
      ['email', who({ email: 'a@example.cz\nBcc: x@example.cz' })],
      ['phone', who({ phone: '123' })], ['phone', who({ phone: 'zavolejte mi' })],
      ['note', who({ note: 'x'.repeat(1001) })]
    ];
    for (const [field, over] of cases) {
      const res = await s.api('POST', '/api/bookings', booking({ unitId: 'chatka-zluta', ...over }));
      assert.equal(res.status, 400, JSON.stringify(over));
      assert.equal(res.json.ok, false);
      assert.ok(res.json.error);
      assert.equal(typeof res.json.fields[field], 'string', `${field}: ${res.text}`);
    }
    assert.equal(s.read('bookings.json').length, before);
  });

  test('hranice: dnešní příjezd, 30 nocí a 7 osob projdou', async () => {
    const res = await s.api('POST', '/api/bookings', booking({
      unitId: 'chatka-zluta', checkin: plusDays(100), checkout: plusDays(130), adults: 4, children: 3
    }));
    assert.equal(res.status, 201);
    assert.equal(res.json.booking.nights, 30);
    assert.equal((await s.api('POST', '/api/bookings', booking({
      unitId: 'chatka-zluta', checkin: plusDays(0), checkout: plusDays(1)
    }))).status, 201);
  });

  test('vadný JSON, pole místo objektu a příliš velké tělo', async () => {
    assert.equal((await s.api('POST', '/api/bookings', '{nesmysl')).status, 400);
    assert.equal((await s.api('POST', '/api/bookings', '[]')).status, 400);
    assert.equal((await s.api('POST', '/api/bookings', 'null')).status, 400);
    assert.equal((await s.api('POST', '/api/bookings', booking({ x: 'a'.repeat(70000) }))).status, 413);
  });

  test('vyplněná past na roboty se neuloží', async () => {
    const before = s.read('bookings.json').length;
    assert.equal((await s.api('POST', '/api/bookings', booking({ unitId: 'chatka-zluta', website: 'http://spam' }))).status, 400);
    assert.equal((await s.api('POST', '/api/inquiries', inquiry({ website: 'http://spam' }))).status, 400);
    assert.equal(s.read('bookings.json').length, before);
  });

  test('host najde a stornuje rezervaci jen se správným e-mailem', async () => {
    const stay = { unitId: 'chatka-modra', checkin: plusDays(200), checkout: plusDays(202) };
    const { code } = (await s.api('POST', '/api/bookings', booking(stay))).json.booking;
    const good = `/api/bookings/${code}?email=${encodeURIComponent('zofie@EXAMPLE.cz')}`;

    const wrong = [];
    for (const method of ['GET', 'DELETE']) {
      for (const url of [`/api/bookings/${code}?email=jiny@example.cz`, `/api/bookings/${code}`, '/api/bookings/RK-222222?email=zofie@example.cz']) {
        const res = await s.api(method, url);
        assert.equal(res.status, 404);
        wrong.push(res.text);
      }
    }
    assert.equal(new Set(wrong).size, 1, 'odpovědi se nesmí lišit');

    const found = await s.api('GET', good);
    assert.equal(found.status, 200);
    assert.equal(found.json.booking.code, code);
    assert.doesNotMatch(found.text, /777|example/i);

    assert.equal((await s.api('DELETE', good)).json.booking.status, 'Stornováno');
    assert.equal((await s.api('GET', good)).json.booking.status, 'Stornováno');
    assert.equal((await s.api('POST', '/api/bookings', booking(stay))).status, 201, 'termín se uvolnil');
  });

  test('správce mění stav; obnovit storno na obsazený termín nejde', async () => {
    const auth = await s.login();
    const stay = { unitId: 'chatka-modra', checkin: plusDays(300), checkout: plusDays(302) };
    const { code } = (await s.api('POST', '/api/bookings', booking(stay))).json.booking;
    const put = status => s.api('PUT', `/api/bookings/${code}`, { status }, auth);

    assert.equal((await put('Potvrzeno')).json.booking.status, 'Potvrzeno');
    assert.equal((await put('nesmysl')).status, 400);
    assert.equal((await put('Stornováno')).status, 200);
    assert.equal((await s.api('POST', '/api/bookings', booking(stay))).status, 201);
    assert.equal((await put('Potvrzeno')).status, 409);

    const list = await s.api('GET', '/api/bookings', undefined, auth);
    assert.ok(list.json.items.some(b => b.code === code && b.customer.phone));
  });

  test('obsazenost: bez osobních údajů, storen a minulých pobytů', async () => {
    const record = (code, checkin, checkout, status = 'Potvrzeno') => ({ code, status, unitId: 'chatka-modra', checkin, checkout, customer });
    const srv = await startServer({}, { 'bookings.json': JSON.stringify([
      record('RK-MINULA', plusDays(-5), plusDays(-2)), record('RK-DNES22', plusDays(-2), plusDays(0)),
      record('RK-PRAVE2', plusDays(-1), plusDays(1)), record('RK-STORN2', plusDays(5), plusDays(6), 'Stornováno'),
      record('RK-BUDE22', plusDays(7), plusDays(8), 'Čeká na potvrzení')
    ]) });
    const res = await srv.api('GET', '/api/availability');
    assert.deepEqual(res.json, { ok: true, items: [
      { unitId: 'chatka-modra', checkin: plusDays(-1), checkout: plusDays(1) },
      { unitId: 'chatka-modra', checkin: plusDays(7), checkout: plusDays(8) }
    ] });
    assert.equal((await srv.api('DELETE', '/api/bookings/RK-PRAVE2?email=' + customer.email)).status, 404, 'uložený e-mail je vždy malými písmeny');
  });

  test('omezení počtu požadavků na IP adresu', async () => {
    const srv = await startServer({ RATE_LIMIT_MAX: '2' });
    const lookup = () => srv.api('GET', '/api/bookings/RK-222222?email=a@example.cz');
    assert.deepEqual([(await lookup()).status, (await lookup()).status, (await lookup()).status], [404, 404, 429]);
    const send = () => srv.api('POST', '/api/inquiries', inquiry());
    assert.deepEqual([(await send()).status, (await send()).status, (await send()).status], [201, 201, 429]);
    assert.equal((await srv.api('GET', '/api/availability')).status, 200);
    // Bez TRUST_PROXY nejde limit obejít podvrženou hlavičkou.
    assert.equal((await srv.api('POST', '/api/inquiries', inquiry(), { 'X-Forwarded-For': '1.2.3.4' })).status, 429);
  });

  test('poškozený soubor dat se nepřepíše', async () => {
    const srv = await startServer({}, { 'bookings.json': '[{"code": "RK-' });
    const res = await srv.api('POST', '/api/bookings', booking());
    assert.equal(res.status, 500);
    assert.doesNotMatch(res.text, /JSON|resort-test/);
    assert.equal(fs.readFileSync(path.join(srv.dataDir, 'bookings.json'), 'utf8'), '[{"code": "RK-');
  });
});

describe('poptávky a recenze', () => {
  test('poptávka se uloží a vrátí jen id', async () => {
    for (const type of ['wellness', 'bowling', 'sal', 'svatba', 'firma', 'hotel', 'pujcovna', 'domky', 'resort', 'balicek', 'jine']) {
      const res = await s.api('POST', '/api/inquiries', inquiry({ type }));
      assert.equal(res.status, 201);
      assert.deepEqual(res.json, { ok: true, inquiry: { id: res.json.inquiry.id } });
    }
    const minimal = await s.api('POST', '/api/inquiries', inquiry({ guestCount: '', preferredDate: '', note: undefined }));
    assert.equal(minimal.status, 201);
    const list = await s.api('GET', '/api/inquiries', undefined, await s.login());
    const stored = list.json.items.find(i => i.id === minimal.json.inquiry.id);
    assert.equal(stored.guestCount, null);
    assert.equal(stored.preferredDate, null);
  });

  test('neplatná poptávka', async () => {
    for (const [field, over] of [
      ['type', { type: 'akce' }], ['name', { name: '' }], ['email', { email: 'x' }], ['phone', { phone: '' }],
      ['guestCount', { guestCount: -5 }], ['preferredDate', { preferredDate: plusDays(-1) }],
      ['preferredDate', { preferredDate: '2027-13-01' }], ['note', { note: 'x'.repeat(2001) }]
    ]) {
      const res = await s.api('POST', '/api/inquiries', inquiry(over));
      assert.equal(res.status, 400);
      assert.ok(res.json.fields[field], field);
    }
  });

  test('recenze je veřejná až po schválení', async () => {
    const res = await s.api('POST', '/api/reviews', { name: 'Eva', rating: 5, text: 'Krásné místo', approved: true, verified: true });
    assert.equal(res.status, 201);
    assert.deepEqual((await s.api('GET', '/api/reviews')).json.items, []);

    const auth = await s.login();
    const [stored] = (await s.api('GET', '/api/reviews', undefined, auth)).json.items;
    assert.equal(stored.approved, false);
    assert.ok(!('verified' in stored));
    assert.equal((await s.api('PUT', `/api/reviews/${stored.id}`, { approved: true }, auth)).status, 200);
    const [shown] = (await s.api('GET', '/api/reviews')).json.items;
    assert.equal(shown.text, 'Krásné místo');
    assert.ok(!('approved' in shown) && !('verified' in shown));
    assert.equal((await s.api('POST', '/api/reviews', { name: 'Eva', rating: 9, text: 'x' })).status, 400);
  });

  test('vymyšlené údaje o řece a počasí jsou pryč', async () => {
    assert.equal((await s.api('GET', '/api/river-weather')).status, 404);
  });
});

describe('nastavení a spuštění', () => {
  test('veřejně jen vybrané klíče, správce vidí vše', async () => {
    const pub = (await s.api('GET', '/api/settings')).json;
    assert.deepEqual(Object.keys(pub), ['ok', 'settings']);
    assert.deepEqual(Object.keys(pub.settings).sort(), [
      'address', 'announcement', 'cityTaxPerAdultNight', 'contactPerson', 'cottagePricePerNight', 'echalupy', 'email', 'phone'
    ]);
    assert.ok((await s.api('GET', '/api/settings', undefined, await s.login())).json.settings.previo);
  });

  test('úprava nastavení: povolené klíče, ověřené hodnoty, změna ceny platí', async () => {
    const srv = await startServer();
    const auth = await srv.login();
    const put = body => srv.api('PUT', '/api/settings', body, auth);
    assert.equal((await put({ cottagePricePerNight: 3000, cityTaxPerAdultNight: 40, announcement: { text: 'Nový text' } })).status, 200);
    const { settings } = (await srv.api('GET', '/api/settings')).json;
    assert.equal(settings.announcement.text, 'Nový text');
    assert.equal(settings.announcement.enabled, true, 'nezmíněné části zůstávají');
    assert.equal((await srv.api('POST', '/api/bookings', booking())).json.booking.totalPrice, 3 * 3000 + 3 * 2 * 40);

    for (const body of [{ iban: 'CZ00' }, { cottagePricePerNight: -1 }, { email: 'x' }, { announcement: 'x' },
      { echalupy: { url: 'javascript:alert(1)' } }, '{"__proto__":{"x":1}}']) {
      assert.equal((await put(body)).status, 400, JSON.stringify(body));
    }
    assert.equal(srv.read('settings.json').iban, undefined);
  });

  test('chybějící datové soubory server vytvoří', async () => {
    const srv = await startServer();
    for (const name of ['bookings.json', 'inquiries.json', 'reviews.json']) assert.deepEqual(srv.read(name), []);
    assert.equal(srv.read('settings.json').cottagePricePerNight, 2850);
  });

  test('obsazený port skončí chybou, server tiše nepřejde na jiný', async () => {
    const blocker = net.createServer();
    await new Promise(resolve => blocker.listen(0, resolve));
    try {
      const { port } = blocker.address();
      await assert.rejects(startServer({ PORT: String(port) }), /Port \d+ je obsazený/);
    } finally {
      blocker.close();
    }
  });
});

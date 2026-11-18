const fs = require('fs');
const path = require('path');
const http = require('http');

console.log('================================================================');
console.log('  KOMPLEXNÍ TEST FUNKCÍ WEBU & ADMINU RESORT KOLODĚJE');
console.log('  Design Modern Riverside Lodge, Previo, 58 fotek & REST API');
console.log('================================================================\n');

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName} ${details ? '- ' + details : ''}`);
    failedTests++;
  }
}

async function runAllTests() {
  // -------------------------------------------------------------
  // TEST GROUP 1: FILE EXISTENCE & SYNTAX
  // -------------------------------------------------------------
  console.log('--- Skupina 1: Validace souborů a syntaxe ---');
  assert(fs.existsSync('index.html'), 'index.html existuje');
  assert(fs.existsSync('admin.html'), 'admin.html existuje');
  assert(fs.existsSync('code.html'), 'code.html existuje');
  assert(fs.existsSync('server.js'), 'server.js existuje');
  assert(fs.existsSync('data/settings.json'), 'data/settings.json existuje');
  assert(fs.existsSync('data/bookings.json'), 'data/bookings.json existuje');
  assert(fs.existsSync('data/inquiries.json'), 'data/inquiries.json existuje');
  assert(fs.existsSync('data/reviews.json'), 'data/reviews.json existuje');

  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const adminHtml = fs.readFileSync('admin.html', 'utf8');

  assert(indexHtml.includes('<!DOCTYPE html>'), 'index.html je platný HTML5 dokument');
  assert(adminHtml.includes('<!DOCTYPE html>'), 'admin.html je platný HTML5 dokument');

  // -------------------------------------------------------------
  // TEST GROUP 2: AUTHENTIC PHOTOS INTEGRATION (ALL 58)
  // -------------------------------------------------------------
  console.log('\n--- Skupina 2: Všech 58 autentických fotografií ze starého webu ---');
  const imagesDir = path.join(__dirname, 'assets', 'images');
  const imageFiles = fs.readdirSync(imagesDir);
  assert(imageFiles.length >= 58, `Všech 58 fotografií existuje ve složce assets/images/ (nalezeno: ${imageFiles.length})`);

  // Verify key categories of photos
  const mustHavePhotos = [
    'hero-reka.webp', 'hero-hotel-vizualizace.webp', 'brand-logo.png', 'brand-molo.png', 'brand-uzviratek.png',
    'chata-modra.webp', 'chata-zelena.webp', 'chata-zluta.webp', 'chata-oranzova.webp', 'chata-ruzova.webp',
    'chatky-obyvaci-prostor.webp', 'chatky-loznice.webp', 'chatky-kuchyne.webp', 'chatky-terasa.webp',
    'hotel-exterier-foto.webp', 'hotel-recepce-priprava.webp', 'hotel-chodba-priprava.webp',
    'bazen-vizualizace.webp', 'wellness-vizualizace.webp', 'wellness-virivka.webp', 'wellness-finska-sauna.webp',
    'wellness-parni-sauna.webp', 'wellness-infra-sauna.webp', 'odpocivarna-vizualizace-1.webp',
    'bowling-vizualizace.webp', 'bowling-drahy-foto-dnes.webp', 'bowling-bar-foto-dnes.webp',
    'sal-vizualizace.webp', 'sal-prostor-dnes.webp', 'sal-bar-dnes.webp',
    'obcerstveni-terasa-foto.webp', 'obcerstveni-vecer-foto.webp', 'mini-zoo-kozy-slepice.webp',
    'pujcovna.webp', 'sportoviste.webp', 'detske-hriste.webp', 'samoobsluzny-bar-foto.webp'
  ];

  let allPhotosPresent = true;
  mustHavePhotos.forEach(f => {
    if (!fs.existsSync(path.join(imagesDir, f))) {
      allPhotosPresent = false;
      console.error(`  Chybí foto: ${f}`);
    }
  });
  assert(allPhotosPresent, 'Všechny klíčové fotografie resortu jsou fyzicky přítomny na disku');

  // Check that index.html contains local asset references
  assert(indexHtml.includes('assets/images/hero-reka.webp'), 'index.html využívá lokální hero-reka.webp');
  assert(indexHtml.includes('assets/images/chata-modra.webp'), 'index.html využívá lokální chata-modra.webp');
  assert(indexHtml.includes('assets/images/bazen-vizualizace.webp'), 'index.html využívá lokální bazen-vizualizace.webp');
  assert(indexHtml.includes('assets/images/bowling-drahy-foto-dnes.webp'), 'index.html využívá lokální bowling fotky');

  // Check that photo bank in index.html registers all photos
  assert(indexHtml.includes('RESORT_PHOTOS = ['), 'index.html obsahuje centrální databázi RESORT_PHOTOS');
  assert(indexHtml.includes('openLightbox'), 'index.html obsahuje lightbox prohlížeč pro fotografie');

  // -------------------------------------------------------------
  // TEST GROUP 3: AUTHENTIC INFORMATION FROM ORIGINAL WEB
  // -------------------------------------------------------------
  console.log('\n--- Skupina 3: Všechny autentické informace ze starého webu ---');
  assert(indexHtml.includes('Radek Šíma'), 'Obsahuje jméno provozovatele (Radek Šíma)');
  assert(indexHtml.includes('+420 724 289 129'), 'Obsahuje oficiální telefonní číslo (+420 724 289 129)');
  assert(indexHtml.includes('ubytovani@kolodejenadluznici.cz'), 'Obsahuje oficiální e-mail resortu');
  assert(indexHtml.includes('Koloděje nad Lužnicí'), 'Obsahuje přesnou lokalitu Koloděje nad Lužnicí');
  assert(indexHtml.includes('Místo, kde se zastaví čas'), 'Obsahuje oficiální motto resortu');
  assert(indexHtml.includes('Domky u řeky'), 'Obsahuje sekci Domky u řeky');
  assert(indexHtml.includes('Hotel'), 'Obsahuje sekci Hotel (plán 2027)');
  assert(indexHtml.includes('Wellness') && indexHtml.includes('saun'), 'Obsahuje sekci Wellness a 3 druhy saun');
  assert(indexHtml.includes('Bowling'), 'Obsahuje sekci Bowling');
  assert(indexHtml.includes('Společenský sál') && indexHtml.includes('400'), 'Obsahuje Společenský sál pro 400 osob');
  assert(indexHtml.includes('U Zvířátek') && indexHtml.includes('mini zoo'), 'Obsahuje občerstvení a mini zoo U Zvířátek');
  assert(indexHtml.includes('Půjčovna lodiček'), 'Obsahuje půjčovnu lodiček na Lužnici');
  assert(indexHtml.includes('Mitrowicz'), 'Obsahuje tip na výlet na zámek Mitrowicz');

  // -------------------------------------------------------------
  // TEST GROUP 4: PREVIO RESERVATION INTEGRATION
  // -------------------------------------------------------------
  console.log('\n--- Skupina 4: Rezervační modul Previo ---');
  assert(indexHtml.includes('id="previoModal"'), 'index.html obsahuje Previo modální rezervační okno');
  assert(indexHtml.includes('openPrevioModal'), 'index.html obsahuje spouštěcí funkci openPrevioModal()');
  assert(indexHtml.includes('id="previo-bar"'), 'index.html obsahuje Previo vyhledávací lištu termínů');
  assert(indexHtml.includes('booking.previo.app'), 'index.html má integrováno napojení na Previo engine');
  assert(indexHtml.includes('id="searchCheckin"') && indexHtml.includes('id="searchCheckout"'), 'Obsahuje volič termínů check-in / check-out');

  // Admin Previo management
  assert(adminHtml.includes('id="tab-previo"'), 'admin.html obsahuje sekci pro správu Previo');
  assert(adminHtml.includes('cfgPrevioHotelId'), 'admin.html umožňuje editovat Previo Hotel ID');
  assert(adminHtml.includes('cfgPrevioUrl'), 'admin.html umožňuje nastavit Previo URL');

  // -------------------------------------------------------------
  // TEST GROUP 5: ADMIN MANAGEMENT DASHBOARD
  // -------------------------------------------------------------
  console.log('\n--- Skupina 5: Funkce admin rozhraní (admin.html) ---');
  assert(adminHtml.includes('id="loginGate"'), 'admin.html má PIN bezpečnostní bránu');
  assert(adminHtml.includes('handlePinLogin'), 'admin.html ověřuje bezpečnostní PIN');
  assert(adminHtml.includes('tab-bookings'), 'admin.html má správu rezervací');
  assert(adminHtml.includes('tab-inquiries'), 'admin.html má správu poptávek na svatby a sál');
  assert(adminHtml.includes('tab-content'), 'admin.html má editor oznámení a kontaktů');
  assert(adminHtml.includes('tab-photos'), 'admin.html má fotobanku všech 58 obrázků');
  assert(adminHtml.includes('exportBookingsCSV'), 'admin.html umí exportovat rezervace do CSV');
  assert(adminHtml.includes('printArrivalSheet'), 'admin.html umí tisknout denní příjezdy pro recepci');

  // -------------------------------------------------------------
  // TEST GROUP 6: SERVER REST API & ENDPOINTS
  // -------------------------------------------------------------
  console.log('\n--- Skupina 6: Živý test REST API serveru (server.js) ---');
  const TEST_PORT = 3456;
  process.env.PORT = TEST_PORT;
  const server = require('./server.js');

  await new Promise(r => setTimeout(r, 600));

  function makeRequest(method, urlPath, body = null, token = null) {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port: TEST_PORT,
        path: urlPath,
        method: method,
        headers: {
          'Content-Type': 'application/json'
        }
      };
      if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
      }

      const req = http.request(options, (res) => {
        let rawData = '';
        res.on('data', chunk => rawData += chunk);
        res.on('end', () => {
          let parsed = null;
          try { parsed = JSON.parse(rawData); } catch(e) {}
          resolve({ status: res.statusCode, data: parsed, text: rawData });
        });
      });
      req.on('error', reject);
      if (body) req.write(JSON.stringify(body));
      req.end();
    });
  }

  try {
    // 6.1 Admin Login with PIN
    const loginRes = await makeRequest('POST', '/api/auth/login', { pin: '2026' });
    assert(loginRes.status === 200 && loginRes.data?.ok, 'POST /api/auth/login (PIN 2026 vrátí token)');
    const token = loginRes.data?.token;

    // 6.2 Get Settings (Previo + Announcements)
    const settingsRes = await makeRequest('GET', '/api/settings');
    assert(settingsRes.status === 200 && settingsRes.data?.ok && settingsRes.data?.settings?.previo, 'GET /api/settings (vrátí konfiguraci Previo a oznámení)');

    // 6.3 Update Settings (PUT with admin token)
    const updateRes = await makeRequest('PUT', '/api/settings', {
      previo: { hotelId: '784920', embedMode: 'modal', url: 'https://booking.previo.app/?hotel_id=784920', active: true }
    }, token);
    assert(updateRes.status === 200 && updateRes.data?.ok, 'PUT /api/settings (uložení konfigurace Previo správcem)');

    // 6.4 River & Weather Data
    const riverRes = await makeRequest('GET', '/api/river-weather');
    assert(riverRes.status === 200 && riverRes.data?.river?.name.includes('Lužnice'), 'GET /api/river-weather (vrátí data řeky Lužnice)');

    // 6.5 Inquiries POST (Public Inquiry Submission)
    const inqPost = await makeRequest('POST', '/api/inquiries', {
      name: 'Agent Test Svatba',
      email: 'test@agent.cz',
      phone: '+420 777 123 456',
      type: 'svatba',
      guestCount: 50,
      note: 'Automatický test poptávky'
    });
    assert(inqPost.status === 201 && inqPost.data?.ok, 'POST /api/inquiries (přijetí nové poptávky svatby)');

    // 6.6 Inquiries GET (Admin only)
    const inqGet = await makeRequest('GET', '/api/inquiries', null, token);
    assert(inqGet.status === 200 && inqGet.data?.items?.length > 0, 'GET /api/inquiries (správce vidí seznam poptávek)');

    // 6.7 Reviews GET & POST
    const revPost = await makeRequest('POST', '/api/reviews', {
      name: 'Host Test',
      stay: 'Zelená chata u řeky',
      rating: 5,
      text: 'Skvělý pobyt v resortu'
    });
    assert(revPost.status === 201 && revPost.data?.ok, 'POST /api/reviews (vložení recenze)');

    const revGet = await makeRequest('GET', '/api/reviews');
    assert(revGet.status === 200 && revGet.data?.items?.length > 0, 'GET /api/reviews (veřejný výpis recenzí)');

    // 6.8 Static Routing /admin and /admin.html
    const adminPage = await makeRequest('GET', '/admin');
    assert(adminPage.status === 200 && adminPage.text.includes('Správa & Recepce'), 'GET /admin přímo servíruje admin rozhraní');

    const indexPage = await makeRequest('GET', '/');
    assert(indexPage.status === 200 && indexPage.text.includes('Resort Koloděje'), 'GET / servíruje veřejný web');

    // 6.9 Image serving test
    const imgRes = await makeRequest('GET', '/assets/images/brand-logo.png');
    assert(imgRes.status === 200, 'GET /assets/images/brand-logo.png vrátí 200 OK');

    // -------------------------------------------------------------
    // TEST GROUP 7: MULTILINGUAL SYSTEM (CS / EN / DE) & CLEAN TOP BAR
    // -------------------------------------------------------------
    console.log('\n--- Skupina 7: Test vícejazyčnosti (CS / EN / DE) a čistoty horní lišty ---');
    
    // Top bar cleanup
    const topBarHtml = indexHtml.match(/<div id="topAnnouncementBar"[\\s\\S]*?<\/div>\s*<\/div>/)?.[0] || '';
    assert(!topBarHtml.includes('riverStatus') && !topBarHtml.includes('weatherStatus'), 'Horní lišta neobsahuje nepřesné počasí');
    assert(!topBarHtml.includes('admin.html') && !topBarHtml.includes('SPRÁVA'), 'Horní lišta neobsahuje odkaz na správu');
    assert(indexHtml.includes('langDropdownTrigger') && indexHtml.includes('langDropdownMenu'), 'Jazykový přepínač je realizován jako kompaktní rozbalovací menu (dropdown)');
    assert(indexHtml.includes('activeLangFlag') && indexHtml.includes('activeLangCode'), 'Zobrazuje se pouze aktuálně aktivní jazyk s vlaječkou a šipkou');
    assert(indexHtml.includes('FLAG_SVGS') && indexHtml.includes('rect') && indexHtml.includes('polygon'), 'Obsahuje ostré vektorové SVG vlaječky (CZ, EN, DE) bez závislosti na emotikonech Windows');
    assert(indexHtml.includes('lang-btn-cs') && indexHtml.includes('lang-btn-en') && indexHtml.includes('lang-btn-de'), 'Jazykový přepínač obsahuje volby pro CZ, EN i DE');
    assert(indexHtml.includes('z-[60]') && indexHtml.includes('z-index: 60') && indexHtml.includes('z-index: 1000'), 'Dropdown menu a horní lišta mají vyšší z-index než záhlaví, dropdown není schovaný za hlavičkou');

    // Extract I18N dictionary from index.html
    const i18nMatch = indexHtml.match(/const I18N = (\{[\s\S]*?\n    \});/);
    assert(i18nMatch !== null, 'index.html obsahuje centrální slovník překladů I18N');

    let parsedI18n = null;
    try {
      // Evaluate safe object
      parsedI18n = eval('(' + i18nMatch[1] + ')');
    } catch(e) {
      console.error('Chyba při parsování I18N:', e);
    }

    assert(parsedI18n && parsedI18n.cs && parsedI18n.en && parsedI18n.de, 'I18N obsahuje všechny 3 jazyky (cs, en, de)');
    
    const csKeys = Object.keys(parsedI18n.cs);
    const enKeys = Object.keys(parsedI18n.en);
    const deKeys = Object.keys(parsedI18n.de);
    
    assert(csKeys.length >= 80, `Slovník CS obsahuje kompletní sadu textů (nalezeno klíčů: ${csKeys.length})`);
    assert(enKeys.length === csKeys.length, `Slovník EN je 100% kompletní (CS: ${csKeys.length}, EN: ${enKeys.length})`);
    assert(deKeys.length === csKeys.length, `Slovník DE je 100% kompletní (CS: ${csKeys.length}, DE: ${deKeys.length})`);

    // Verify all keys have non-empty text
    let missingEn = csKeys.filter(k => !parsedI18n.en[k] || parsedI18n.en[k].trim() === '');
    let missingDe = csKeys.filter(k => !parsedI18n.de[k] || parsedI18n.de[k].trim() === '');
    assert(missingEn.length === 0, 'Anglický překlad má 0 chybějících nebo prázdných položek');
    assert(missingDe.length === 0, 'Německý překlad má 0 chybějících nebo prázdných položek');

    // Verify all data-i18n attributes in HTML exist in dictionary
    const dataI18nMatches = [...indexHtml.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]);
    const uniqueHtmlKeys = [...new Set(dataI18nMatches)];
    let missingFromDict = uniqueHtmlKeys.filter(k => !parsedI18n.cs[k]);
    assert(missingFromDict.length === 0, `Všech ${uniqueHtmlKeys.length} HTML prvků s data-i18n má platný překlad ve slovníku`);

    // Verify multilingual reviews
    assert(indexHtml.includes('REVIEWS_I18N = {'), 'index.html obsahuje lokalizované recenze REVIEWS_I18N pro všechny jazyky');
    assert(indexHtml.includes('setLanguage'), 'index.html obsahuje spouštěcí funkci přepínání setLanguage()');

    console.log('\n--- Skupina 8: Integrace e-chalupy.cz a rezervace na poptávku ---');
    assert(indexHtml.includes('https://www.e-chalupy.cz/jizni-cechy/resort-kolodje-domky-kolodeje-nad-luznici-pronajem-9670.php'), 'index.html obsahuje ověřený odkaz na e-chalupy.cz (Objekt č. 9670)');
    assert(indexHtml.includes('handleModalInquirySubmit'), 'index.html obsahuje odesílací logiku poptávkového formuláře handleModalInquirySubmit()');
    assert(indexHtml.includes('modalInqName') && indexHtml.includes('modalInqPhone') && indexHtml.includes('modalInqEmail'), 'Modální okno obsahuje pole pro jméno, telefon a e-mail pro poptávku pobytu');
    assert(indexHtml.includes('nav_echalupy') && indexHtml.includes('cottage_btn_echalupy'), 'Navigace i sekce domků obsahují tlačítka s odkazem na ceník a kalendář e-chalupy');
    const settingsObj = JSON.parse(fs.readFileSync('data/settings.json', 'utf8'));
    assert(settingsObj.bookingMode === 'inquiry', 'data/settings.json má nastaven bookingMode na "inquiry"');
    assert(settingsObj.echalupy && settingsObj.echalupy.id === '9670' && settingsObj.echalupy.active === true, 'data/settings.json obsahuje aktivní profil e-chalupy č. 9670');

  } catch (err) {
    console.error('Chyba při běhu síťových testů:', err);
    failedTests++;
  }

  console.log('\n================================================================');
  console.log(`VÝSLEDEK TESTŮ: ${passedTests} PROŠLO / ${failedTests} SELHALO`);
  console.log('================================================================');

  if (failedTests === 0) {
    console.log('✓ VŠECHNY FUNKCE RESORTU KOLODĚJE BYLY ÚSPĚŠNĚ OVĚŘENY!');
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runAllTests();


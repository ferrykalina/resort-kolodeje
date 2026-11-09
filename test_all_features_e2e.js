const fs = require('fs');
const vm = require('vm');

console.log('====================================================');
console.log('END-TO-END AUTOMATICKÝ TEST VŠECH FUNKCÍ WEBU');
console.log('Resort Koloděje · U Lužnice');
console.log('====================================================\n');

const html = fs.readFileSync('index.html', 'utf8');

// Extract main JS code
const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)];
const mainScript = scripts.find(s => s[1].includes('UNITS_DATA'));
if (!mainScript) {
  console.error('[FAIL] Hlavní JavaScript blok nebyl nalezen');
  process.exit(1);
}
const jsCode = mainScript[1];

// Create Mock DOM environment
class MockClassList {
  constructor() { this.classes = new Set(); }
  add(...c) { c.forEach(x => this.classes.add(x)); }
  remove(...c) { c.forEach(x => this.classes.delete(x)); }
  toggle(c) { if (this.classes.has(c)) { this.classes.delete(c); return false; } else { this.classes.add(c); return true; } }
  contains(c) { return this.classes.has(c); }
}

class MockElement {
  constructor(id, tagName = 'div') {
    this.id = id;
    this.tagName = tagName;
    this.classList = new MockClassList();
    this.textContent = '';
    this.innerHTML = '';
    this.value = '';
    this.checked = false;
    this.children = [];
    this.style = {};
    this.src = '';
  }
  appendChild(child) { this.children.push(child); }
  remove() {}
  focus() {}
  setAttribute(k, v) { this[k] = v; }
  getAttribute(k) { return this[k]; }
}

const elements = new Map();
function getEl(id) {
  if (!elements.has(id)) elements.set(id, new MockElement(id));
  return elements.get(id);
}

const mockDocument = {
  getElementById: (id) => getEl(id),
  querySelectorAll: (selector) => {
    if (selector === '.lang-btn') return [getEl('langBtn-cs'), getEl('langBtn-en'), getEl('langBtn-de')];
    if (selector === '[data-i18n]') {
      const e1 = getEl('mapTitle'); e1.setAttribute('data-i18n', 'mapTitle');
      const e2 = getEl('reviewsTitle'); e2.setAttribute('data-i18n', 'reviewsTitle');
      return [e1, e2];
    }
    return [];
  },
  querySelector: (selector) => {
    if (selector.includes('paymentOption')) {
      return { value: 'card' };
    }
    return null;
  },
  createElement: (tag) => new MockElement('mock-' + Math.random(), tag),
  addEventListener: () => {}
};

const mockLocalStorage = {
  store: {},
  getItem: function(k) { return this.store[k] || null; },
  setItem: function(k, v) { this.store[k] = String(v); },
  removeItem: function(k) { delete this.store[k]; }
};

let passed = 0;
let failed = 0;

function assert(condition, name) {
  if (condition) {
    console.log(`[PASS] ${name}`);
    passed++;
  } else {
    console.error(`[FAIL] ${name}`);
    failed++;
  }
}

// Sandbox execution
const sandbox = {
  console: console,
  document: mockDocument,
  requestAnimationFrame: (cb) => cb(),
  cancelAnimationFrame: () => {},
  window: {
    addEventListener: () => {},
    localStorage: mockLocalStorage,
    location: { href: 'http://localhost:3000/' },
    requestAnimationFrame: (cb) => cb(),
    cancelAnimationFrame: () => {}
  },
  localStorage: mockLocalStorage,
  sessionStorage: mockLocalStorage,
  setTimeout: (fn) => fn(),
  setInterval: () => {},
  fetch: async () => ({ ok: true, json: async () => ({ items: [] }) })
};

vm.createContext(sandbox);

try {
  vm.runInContext(jsCode, sandbox);
  assert(true, 'JavaScript kód načten a syntakticky zvalidován');
} catch (e) {
  console.error('[CRITICAL] Selhalo načtení JS:', e);
  process.exit(1);
}

// -------------------------------------------------------------
// TEST 1: Virtuální recepční - toggleConcierge
// -------------------------------------------------------------
const win = getEl('conciergeWindow');
win.classList.add('hidden');
assert(win.classList.contains('hidden'), 'Před otevřením je okno recepční skryté (hidden)');

sandbox.toggleConcierge();
assert(!win.classList.contains('hidden'), 'Po toggleConcierge() se okno recepční otevřelo (hidden odebráno)');

sandbox.toggleConcierge();
assert(win.classList.contains('hidden'), 'Po druhém toggleConcierge() se okno opět zavřelo');

// -------------------------------------------------------------
// TEST 2: Virtuální recepční - askConcierge
// -------------------------------------------------------------
const msgs = getEl('conciergeMessages');
const initialMsgCount = msgs.children.length;

sandbox.askConcierge('checkin');
assert(msgs.children.length >= initialMsgCount + 2, 'Dotaz na check-in vložil zprávu uživatele i odpověď recepční');
const lastMsg = msgs.children[msgs.children.length - 1];
assert(lastMsg.textContent.includes('check-in') || lastMsg.textContent.includes('14:00'), 'Odpověď recepční obsahuje čas check-inu (14:00)');

// -------------------------------------------------------------
// TEST 3: Virtuální recepční - handleConciergeUserSubmit (rybaření)
// -------------------------------------------------------------
const inp = getEl('conciergeInput');
inp.value = 'Mohu chytat ryby na Lužnici?';
sandbox.handleConciergeUserSubmit({ preventDefault: () => {} });
const fishingReply = msgs.children[msgs.children.length - 1];
assert(fishingReply.textContent.includes('revír') || fishingReply.textContent.includes('Lužnice') || fishingReply.textContent.includes('povolenka'), 'Dotaz na ryby vrátil informace o revíru Lužnice a povolence');

// -------------------------------------------------------------
// TEST 4: Virtuální recepční - dotaz na psa
// -------------------------------------------------------------
inp.value = 'Máme velkého psa retrívra';
sandbox.handleConciergeUserSubmit({ preventDefault: () => {} });
const petReply = msgs.children[msgs.children.length - 1];
assert(petReply.textContent.includes('mazlíčci') || petReply.textContent.includes('150 Kč'), 'Dotaz na psa vrátil informaci o poplatku 150 Kč/noc a vítaných mazlíčcích');

// -------------------------------------------------------------
// TEST 5: Interaktivní mapa areálu - selectMapHotspot
// -------------------------------------------------------------
sandbox.selectMapHotspot(1);
assert(getEl('mapCardTitle').textContent.includes('Přístaviště'), 'Hotspot 1 přepnul mapu na Přístaviště a molo');
assert(getEl('mapCardBadge').textContent.includes('1 · Přístaviště'), 'Hotspot 1 nastavil správný odznak');

sandbox.selectMapHotspot(4);
assert(getEl('mapCardTitle').textContent.includes('Wellness'), 'Hotspot 4 přepnul mapu na Wellness centrum');

sandbox.selectMapHotspot(5);
assert(getEl('mapCardTitle').textContent.includes('Bowling'), 'Hotspot 5 přepnul mapu na Bowling bar');

// -------------------------------------------------------------
// TEST 6: Slevové promo kódy - applyPromoCode
// -------------------------------------------------------------
const promoInput = getEl('promoCodeInput');
const promoMsg = getEl('promoMessage');

promoInput.value = 'KOLODEJE10';
sandbox.applyPromoCode();
assert(sandbox.window.appliedPromo && sandbox.window.appliedPromo.value === 0.10, 'Promo kód KOLODEJE10 nastavil slevu 10 %');
assert(promoMsg.textContent.includes('úspěšně uplatněn'), 'Zpráva potvrdila uplatnění slevy 10 %');

promoInput.value = 'LETO2026';
sandbox.applyPromoCode();
assert(sandbox.window.appliedPromo && sandbox.window.appliedPromo.value === 500, 'Promo kód LETO2026 nastavil slevu 500 Kč');

promoInput.value = 'NEPLATNY';
sandbox.applyPromoCode();
assert(sandbox.window.appliedPromo === null, 'Neplatný promo kód byl odmítnut');

// -------------------------------------------------------------
// TEST 7: Přepínání jazyků - setLanguage
// -------------------------------------------------------------
sandbox.setLanguage('en');
assert(getEl('mapTitle').textContent === 'Resort Koloděje Grounds', 'Přepnutí na EN přeložilo titulek mapy na anglický text');
assert(getEl('reviewsTitle').textContent === 'Guest Book by River Lužnice', 'Přepnutí na EN přeložilo recenze');

sandbox.setLanguage('cs');
assert(getEl('mapTitle').textContent === 'Areál Resortu Koloděje', 'Přepnutí zpět na CZ obnovilo český název');

// -------------------------------------------------------------
// TEST 8: Cookies banner a souhlas
// -------------------------------------------------------------
sandbox.acceptCookies();
assert(mockLocalStorage.getItem('rk_cookies_accepted') === 'true', 'acceptCookies() uložil souhlas do localStorage');

// -------------------------------------------------------------
// TEST 9: Zavírání modálů - closeModal
// -------------------------------------------------------------
const modalTest = getEl('testModal');
modalTest.classList.remove('hidden');
modalTest.classList.add('flex');
sandbox.closeModal('testModal');
assert(modalTest.classList.contains('hidden') && !modalTest.classList.contains('flex'), 'closeModal() skryl modální okno');

// -------------------------------------------------------------
// TEST 10: Otevření modálu recenze
// -------------------------------------------------------------
const reviewModal = getEl('modalReview');
reviewModal.classList.add('hidden');
sandbox.openReviewModal();
assert(!reviewModal.classList.contains('hidden'), 'openReviewModal() otevřel formulář pro recenzi');

console.log('\n====================================================');
console.log(`VÝSLEDKY TESTŮ: ${passed} prošlo, ${failed} selhalo`);
console.log('====================================================');

if (failed > 0) process.exit(1);

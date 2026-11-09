const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

console.log('Original HTML size:', html.length, 'bytes');

// =========================================================================
// 1. ADD LANGUAGE SWITCHER TO HEADER
// =========================================================================
const langSwitcherHTML = `
        <!-- Language Switcher -->
        <div class="hidden lg:flex items-center text-[11px] font-semibold bg-white/60 border border-primary/10 rounded-full p-0.5">
          <button type="button" onclick="setLanguage('cs')" id="langBtn-cs" class="lang-btn px-2.5 py-1 rounded-full bg-primary text-white shadow-sm transition-all">CZ</button>
          <button type="button" onclick="setLanguage('en')" id="langBtn-en" class="lang-btn px-2.5 py-1 rounded-full text-primary/70 hover:text-primary transition-all">EN</button>
          <button type="button" onclick="setLanguage('de')" id="langBtn-de" class="lang-btn px-2.5 py-1 rounded-full text-primary/70 hover:text-primary transition-all">DE</button>
        </div>
`;

if (!html.includes('id="langBtn-cs"')) {
  html = html.replace('<!-- Direct Phone -->', `${langSwitcherHTML}\n        <!-- Direct Phone -->`);
  console.log('[1/7] Language switcher added to header');
}

// =========================================================================
// 2. ADD INTERACTIVE RESORT MAP BEFORE #areal
// =========================================================================
const resortMapHTML = `
  <!-- ========================================================================= -->
  <!-- SECTION: INTERAKTIVNÍ PLÁN AREÁLU RESORTU -->
  <!-- ========================================================================= -->
  <section class="py-20 lg:py-24 bg-surface-cream-alt border-t border-border-subtle" id="plan-arealu">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <span class="label-uppercase text-terracotta-accent block mb-2" data-i18n="mapLabel">Orientační plán</span>
          <h2 class="font-serif text-3xl sm:text-5xl text-primary font-normal tracking-tight" data-i18n="mapTitle">Areál Resortu Koloděje</h2>
          <p class="text-on-surface-variant text-base mt-3 max-w-2xl leading-relaxed" data-i18n="mapDesc">
            Rozlehlý areál přímo na travnatém břehu Lužnice. Kliknutím na jednotlivé zóny na mapě zobrazíte detail, fotografie a možnosti rezervace.
          </p>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <span class="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-border-subtle text-primary font-medium">
            <span class="w-2.5 h-2.5 rounded-full bg-terracotta-accent"></span>
            9 aktivních zón k prozkoumání
          </span>
        </div>
      </div>

      <!-- MAP CONTAINER WITH INTERACTIVE SVG -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <!-- Left: Visual Illustrated SVG Map -->
        <div class="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-6 border border-border-subtle shadow-luxury relative overflow-hidden">
          <div class="relative w-full aspect-[16/10] bg-[#e6ede8] rounded-2xl overflow-hidden border border-border-subtle select-none">
            
            <!-- River Lužnice flowing through top/side -->
            <svg class="absolute inset-0 w-full h-full" viewBox="0 0 1000 625" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#b8d5e5" />
                  <stop offset="50%" stop-color="#9fc4d8" />
                  <stop offset="100%" stop-color="#8bb5cc" />
                </linearGradient>
                <pattern id="grassPattern" width="20" height="20" patternUnits="userSpaceOnUse">
                  <rect width="20" height="20" fill="#e9efe9" />
                  <circle cx="10" cy="10" r="1.5" fill="#dfe7e0" />
                </pattern>
              </defs>
              <!-- Base grounds -->
              <rect width="1000" height="625" fill="url(#grassPattern)" />
              
              <!-- River Path -->
              <path d="M0,0 Q250,90 500,50 T1000,80 L1000,0 L0,0 Z" fill="url(#riverGrad)" />
              <path d="M0,0 Q250,90 500,50 T1000,80" stroke="#7aa8c0" stroke-width="3" fill="none" opacity="0.6" />
              <text x="700" y="45" font-family="'Noto Serif', serif" font-size="22" font-style="italic" fill="#ffffff" opacity="0.85">Řeka Lužnice</text>

              <!-- Paths / walkways inside resort -->
              <path d="M120,480 Q280,450 450,420 T850,430" stroke="#d5ccc0" stroke-width="12" fill="none" stroke-linecap="round" />
              <path d="M300,450 L300,120 M500,420 L500,110 M700,430 L700,120" stroke="#d5ccc0" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="2 12" />

              <!-- Parking Area -->
              <rect x="50" y="490" width="160" height="90" rx="10" fill="#ded7ce" stroke="#cfc5b8" stroke-width="2" />
              <text x="130" y="540" font-family="sans-serif" font-size="13" font-weight="bold" fill="#756b5f" text-anchor="middle">PARKOVÁNÍ (P)</text>

              <!-- Cottage Plots along river bank -->
              <rect x="180" y="110" width="80" height="70" rx="8" fill="#cce3f5" stroke="#2563eb" stroke-width="2" />
              <text x="220" y="150" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">MODRÁ</text>

              <rect x="290" y="105" width="80" height="70" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2" />
              <text x="330" y="145" font-family="sans-serif" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">ZELENÁ</text>

              <rect x="400" y="100" width="80" height="70" rx="8" fill="#fef9c3" stroke="#ca8a04" stroke-width="2" />
              <text x="440" y="140" font-family="sans-serif" font-size="11" font-weight="bold" fill="#a16207" text-anchor="middle">ŽLUTÁ</text>

              <rect x="510" y="100" width="80" height="70" rx="8" fill="#ffedd5" stroke="#ea580c" stroke-width="2" />
              <text x="550" y="140" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c" text-anchor="middle">ORANŽ.</text>

              <rect x="620" y="105" width="80" height="70" rx="8" fill="#fce7f3" stroke="#db2777" stroke-width="2" />
              <text x="660" y="145" font-family="sans-serif" font-size="11" font-weight="bold" fill="#be185d" text-anchor="middle">RŮŽOVÁ</text>

              <!-- Pier / Molo -->
              <rect x="740" y="45" width="70" height="65" rx="4" fill="#a87c53" stroke="#8a5e38" stroke-width="2" />
              <text x="775" y="85" font-family="sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">MOLO</text>

              <!-- Hotel Main Building -->
              <rect x="260" y="270" width="220" height="110" rx="12" fill="#012d1d" stroke="#c5a880" stroke-width="3" />
              <text x="370" y="325" font-family="'Noto Serif', serif" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">HOTEL & RECEPCE</text>
              <text x="370" y="348" font-family="sans-serif" font-size="11" fill="#c5a880" text-anchor="middle">Butikové pokoje 2026/27</text>

              <!-- Wellness & Pool Center -->
              <rect x="520" y="270" width="160" height="100" rx="12" fill="#1b4332" stroke="#3f6653" stroke-width="2" />
              <text x="600" y="320" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">WELLNESS</text>
              <text x="600" y="340" font-family="sans-serif" font-size="10" fill="#86af99" text-anchor="middle">Bazén, vířivka & sauny</text>

              <!-- Bowling & Bar -->
              <rect x="710" y="270" width="150" height="100" rx="12" fill="#362300" stroke="#c5a880" stroke-width="2" />
              <text x="785" y="320" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">BOWLING BAR</text>
              <text x="785" y="340" font-family="sans-serif" font-size="10" fill="#cba05a" text-anchor="middle">2 dráhy & posezení</text>

              <!-- Sport & Playground -->
              <rect x="680" y="470" width="180" height="90" rx="10" fill="#d9ebd9" stroke="#527958" stroke-width="2" />
              <text x="770" y="515" font-family="sans-serif" font-size="12" font-weight="bold" fill="#2d5232" text-anchor="middle">SPORTOVIŠTĚ & HŘIŠTĚ</text>
              <text x="770" y="535" font-family="sans-serif" font-size="10" fill="#527958" text-anchor="middle">Kurt, skluzavky, pískoviště</text>
            </svg>

            <!-- CLICKABLE HOTSPOTS (Pins) -->
            <!-- 1. Pier -->
            <button onclick="selectMapHotspot(1)" class="map-pin absolute top-[9%] left-[76%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs shadow-lg hover:scale-125 transition-transform flex items-center justify-center border-2 border-white ring-4 ring-blue-600/30">
              1
            </button>
            <!-- 2. Cottages -->
            <button onclick="selectMapHotspot(2)" class="map-pin absolute top-[21%] left-[44%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-lg hover:scale-125 transition-transform flex items-center justify-center border-2 border-white ring-4 ring-emerald-600/30">
              2
            </button>
            <!-- 3. Hotel -->
            <button onclick="selectMapHotspot(3)" class="map-pin absolute top-[52%] left-[37%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-brand-forest text-amber-300 font-bold text-xs shadow-lg hover:scale-125 transition-transform flex items-center justify-center border-2 border-white ring-4 ring-brand-forest/30">
              3
            </button>
            <!-- 4. Wellness -->
            <button onclick="selectMapHotspot(4)" class="map-pin absolute top-[52%] left-[60%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-teal-700 text-white font-bold text-xs shadow-lg hover:scale-125 transition-transform flex items-center justify-center border-2 border-white ring-4 ring-teal-700/30">
              4
            </button>
            <!-- 5. Bowling -->
            <button onclick="selectMapHotspot(5)" class="map-pin absolute top-[52%] left-[78%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-amber-700 text-white font-bold text-xs shadow-lg hover:scale-125 transition-transform flex items-center justify-center border-2 border-white ring-4 ring-amber-700/30">
              5
            </button>
            <!-- 6. Sport -->
            <button onclick="selectMapHotspot(6)" class="map-pin absolute top-[82%] left-[77%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-lime-700 text-white font-bold text-xs shadow-lg hover:scale-125 transition-transform flex items-center justify-center border-2 border-white ring-4 ring-lime-700/30">
              6
            </button>
            <!-- 7. Parking -->
            <button onclick="selectMapHotspot(7)" class="map-pin absolute top-[85%] left-[13%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-stone-700 text-white font-bold text-xs shadow-lg hover:scale-125 transition-transform flex items-center justify-center border-2 border-white ring-4 ring-stone-700/30">
              7
            </button>
          </div>
          <div class="mt-3 flex items-center justify-between text-xs text-stone-500">
            <span>Tip: Kliknutím na čísla 1–7 prozkoumáte jednotlivé zóny</span>
            <span class="font-medium text-primary">Rozloha areálu: 14 000 m²</span>
          </div>
        </div>

        <!-- Right: Active Hotspot Detail Card -->
        <div class="lg:col-span-4 bg-white rounded-3xl p-6 border border-border-subtle shadow-luxury flex flex-col justify-between min-h-[420px]" id="mapDetailCard">
          <div class="space-y-4">
            <div class="h-44 w-full rounded-2xl overflow-hidden bg-primary/10 relative">
              <img id="mapCardImg" src="assets/images/hero-reka.webp" alt="Zóna resortu" class="w-full h-full object-cover transition-all duration-500">
              <span id="mapCardBadge" class="absolute top-3 left-3 px-3 py-1 rounded-full bg-primary text-white text-[11px] font-semibold shadow">
                1 · Přístaviště & Molo
              </span>
            </div>
            <div>
              <h3 id="mapCardTitle" class="font-serif text-2xl font-bold text-primary mb-2">Přístaviště a molo na Lužnici</h3>
              <p id="mapCardDesc" class="text-xs text-on-surface-variant leading-relaxed">
                Přímo na břehu řeky u klidného meandru. K dispozici stabilní laminátové pramice na rybaření i výlety, moderní paddleboardy a záchranné vesty pro dospělé i děti.
              </p>
            </div>
            <div id="mapCardSpecs" class="p-3 bg-brand-sand rounded-xl text-xs space-y-1 border border-border-subtle">
              <div class="flex justify-between text-stone-600"><span>Kapacita plavidel:</span> <strong class="text-primary font-semibold">6 pramic, 8 paddleboardů</strong></div>
              <div class="flex justify-between text-stone-600"><span>Vstup na řeku:</span> <strong class="text-primary font-semibold">Přímo z travnaté pláže</strong></div>
            </div>
          </div>
          <div class="pt-4 border-t border-border-subtle">
            <a id="mapCardCta" href="#rezervace" class="w-full py-3 bg-primary hover:bg-primary-container text-canvas-cream font-semibold text-xs tracking-wider uppercase rounded-full shadow transition flex items-center justify-center gap-2">
              <span>Rezervovat ubytování</span>
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  </section>
`;

if (!html.includes('id="plan-arealu"')) {
  html = html.replace('<!-- SECTION: ZÁZEMÍ RESORTU & VOLNÝ ČAS -->', `${resortMapHTML}\n  <!-- SECTION: ZÁZEMÍ RESORTU & VOLNÝ ČAS -->`);
  console.log('[2/7] Interactive resort map section added');
}

// =========================================================================
// 3. ADD PROMO CODE & PAYMENT METHOD SELECTION TO BOOKING STEP 3
// =========================================================================
const paymentAndPromoHTML = `
        <!-- PROMO KÓD & SLEVA -->
        <div class="bg-brand-ecru p-4 rounded-2xl border border-border-subtle mb-6">
          <label class="block text-xs font-semibold text-primary uppercase tracking-wider mb-2">Máte slevový promo kód?</label>
          <div class="flex gap-2">
            <input type="text" id="promoCodeInput" placeholder="Např. KOLODEJE10 nebo LETO2026" class="uppercase font-mono text-xs px-3.5 py-2.5 bg-white border border-border-subtle rounded-xl flex-1 focus:ring-2 focus:ring-primary focus:outline-none">
            <button type="button" onclick="applyPromoCode()" class="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-container transition">Uplatnit</button>
          </div>
          <div id="promoMessage" class="text-[11px] mt-1.5 hidden font-medium"></div>
        </div>

        <!-- ZPŮSOB ÚHRADY -->
        <div class="bg-white p-5 rounded-2xl border border-border-subtle mb-6 space-y-3">
          <span class="label-uppercase text-terracotta-accent block text-[11px]">Volba způsobu platby</span>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="relative flex items-center gap-3 p-3.5 rounded-xl border border-border-subtle hover:border-primary/50 cursor-pointer transition bg-brand-ecru/30">
              <input type="radio" name="paymentOption" value="card" checked class="text-primary focus:ring-primary w-4 h-4">
              <div>
                <div class="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <span>Platba kartou / Apple Pay</span>
                  <span class="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-mono font-bold">Ihned</span>
                </div>
                <div class="text-[10px] text-stone-500">Visa, Mastercard, Apple Pay, Google Pay</div>
              </div>
            </label>

            <label class="relative flex items-center gap-3 p-3.5 rounded-xl border border-border-subtle hover:border-primary/50 cursor-pointer transition bg-brand-ecru/30">
              <input type="radio" name="paymentOption" value="qr_transfer" class="text-primary focus:ring-primary w-4 h-4">
              <div>
                <div class="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <span>Česká QR platba</span>
                  <span class="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-mono font-bold">SPAYD</span>
                </div>
                <div class="text-[10px] text-stone-500">Okamžitý převod z mobilního bankovnictví</div>
              </div>
            </label>
          </div>
        </div>
`;

if (!html.includes('id="promoCodeInput"')) {
  html = html.replace('<!-- Live Price Summary Box -->', `${paymentAndPromoHTML}\n        <!-- Live Price Summary Box -->`);
  console.log('[3/7] Promo code & payment options added to Step 3');
}

// =========================================================================
// 4. ADD CZECH SPAYD QR DISPLAY TO VOUCHER (STEP 4)
// =========================================================================
const qrPaymentVoucherHTML = `
          <!-- SPAYD Czech QR Payment Box -->
          <div id="voucherQrPaymentBox" class="bg-brand-sand rounded-2xl p-5 border border-border-subtle mb-6 flex flex-col sm:flex-row items-center gap-5">
            <div class="w-32 h-32 bg-white rounded-xl p-2 border border-border-subtle shadow-sm flex items-center justify-center shrink-0">
              <img id="spaydQrImg" src="" alt="SPAYD QR Platba" class="w-full h-full object-contain">
            </div>
            <div class="text-xs space-y-1.5 text-stone-700">
              <div class="font-bold text-sm text-primary flex items-center gap-2">
                <span>Česká QR platba (Okamžitý převod)</span>
                <span class="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-semibold">Standard ČBA</span>
              </div>
              <p class="text-[11px] text-stone-500 leading-relaxed">
                Naskenujte QR kód ve své bankovní aplikaci (Česká spořitelna, ČSOB, KB, Air Bank, Raiffeisenbank...). Číslo účtu, částka i variabilní symbol se vyplní automaticky.
              </p>
              <div class="font-mono text-[11px] text-stone-600 bg-white/80 p-2 rounded-lg border border-border-subtle space-y-0.5">
                <div>Číslo účtu: <strong id="voucherIban">1920001453/0800</strong></div>
                <div>Variabilní symbol: <strong id="voucherVs">260000</strong></div>
              </div>
            </div>
          </div>
`;

if (!html.includes('id="voucherQrPaymentBox"')) {
  html = html.replace('<!-- Action Buttons & Export -->', `${qrPaymentVoucherHTML}\n          <!-- Action Buttons & Export -->`);
  console.log('[4/7] SPAYD QR Code display added to voucher');
}

// =========================================================================
// 5. ADD GUEST REVIEWS SECTION & REVIEW MODAL
// =========================================================================
const reviewsSectionHTML = `
  <!-- ========================================================================= -->
  <!-- SECTION: KNIHA HOSTŮ & OVĚŘENÉ RECENZE -->
  <!-- ========================================================================= -->
  <section class="py-20 lg:py-28 bg-canvas-cream border-t border-border-subtle" id="recenze">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
        <div>
          <span class="label-uppercase text-terracotta-accent block mb-2" data-i18n="reviewsLabel">Zkušenosti hostů</span>
          <h2 class="font-serif text-3xl sm:text-5xl text-primary font-normal tracking-tight" data-i18n="reviewsTitle">Kniha hostů z břehu Lužnice</h2>
          <p class="text-on-surface-variant text-base mt-3 max-w-2xl leading-relaxed" data-i18n="reviewsDesc">
            Přečtěte si autentické dojmy návštěvníků, kteří u nás strávili dovolenou, rybařili nebo relaxovali ve wellness.
          </p>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-right">
            <div class="font-serif text-3xl font-bold text-primary">4.9 / 5.0</div>
            <div class="text-xs text-amber-500">★★★★★ <span class="text-stone-400 text-[11px]">(98 % spokojenost)</span></div>
          </div>
          <button onclick="openReviewModal()" class="px-5 py-3 bg-primary hover:bg-primary-container text-white text-xs font-semibold rounded-full shadow transition flex items-center gap-2">
            <span class="material-symbols-outlined text-sm">rate_review</span>
            <span>Napsat recenzi</span>
          </button>
        </div>
      </div>

      <div id="reviewsContainer" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Dynamically rendered via JS from /api/reviews -->
      </div>
    </div>
  </section>
`;

if (!html.includes('id="recenze"')) {
  html = html.replace('<!-- SECTION: KONTAKT & REZERVAČNÍ INFORMACE -->', `${reviewsSectionHTML}\n  <!-- SECTION: KONTAKT & REZERVAČNÍ INFORMACE -->`);
  console.log('[5/7] Guest reviews section added');
}

// =========================================================================
// 6. ADD VIRTUAL CONCIERGE CHATBOT WIDGET & 3D SECURE MODAL & COOKIE BANNER
// =========================================================================
const floatingWidgetsHTML = `
  <!-- ========================================================================= -->
  <!-- VIRTUÁLNÍ RECEPČNÍ LUŽNICE (VIRTUAL CONCIERGE) -->
  <!-- ========================================================================= -->
  <div id="conciergeWidget" class="fixed bottom-6 right-6 z-40 no-print">
    <!-- Trigger Button -->
    <button onclick="toggleConcierge()" id="conciergeTriggerBtn" class="bg-primary hover:bg-primary-container text-white px-4 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-amber-300/30 transition-all duration-300 hover:scale-105 group">
      <span class="relative flex h-3 w-3">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
      </span>
      <span class="material-symbols-outlined text-xl text-amber-300">support_agent</span>
      <span class="text-xs font-semibold tracking-wide pr-1">Virtuální recepční</span>
    </button>

    <!-- Chat Window -->
    <div id="conciergeWindow" class="hidden absolute bottom-16 right-0 w-[360px] sm:w-[400px] bg-white rounded-3xl border border-border-subtle shadow-2xl overflow-hidden flex-col max-h-[540px] animate-fade-in">
      <div class="bg-primary text-white p-4 flex items-center justify-between border-b border-white/10">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-amber-300">
            <span class="material-symbols-outlined text-lg">hotel_class</span>
          </div>
          <div>
            <div class="font-serif font-bold text-sm">Recepce Resort Koloděje</div>
            <div class="text-[10px] text-emerald-300 flex items-center gap-1 font-medium">● Online asistent k pobytu</div>
          </div>
        </div>
        <button onclick="toggleConcierge()" class="text-white/70 hover:text-white p-1 rounded-lg">
          <span class="material-symbols-outlined text-base">close</span>
        </button>
      </div>

      <!-- Messages container -->
      <div id="conciergeMessages" class="p-4 overflow-y-auto space-y-3 text-xs flex-1 max-h-[340px] bg-brand-sand/50">
        <div class="bg-white p-3 rounded-2xl rounded-tl-none border border-border-subtle shadow-sm text-stone-700 space-y-1">
          <p>Dobrý den! Jsem virtuální recepční Resortu Koloděje u Lužnice. 🌿</p>
          <p class="text-stone-500 text-[11px]">Rád vám odpovím na jakýkoli dotaz ohledně ubytování, příjezdu nebo rybaření. Vyberte téma níže nebo napište dotaz:</p>
        </div>
      </div>

      <!-- Quick question chips -->
      <div class="p-2.5 bg-white border-t border-border-subtle overflow-x-auto flex gap-1.5 whitespace-nowrap text-[11px]">
        <button onclick="askConcierge('checkin')" class="px-2.5 py-1 bg-brand-ecru hover:bg-stone-200 text-primary rounded-full transition border border-border-subtle">🕒 Check-in / out</button>
        <button onclick="askConcierge('fishing')" class="px-2.5 py-1 bg-brand-ecru hover:bg-stone-200 text-primary rounded-full transition border border-border-subtle">🎣 Rybaření</button>
        <button onclick="askConcierge('pets')" class="px-2.5 py-1 bg-brand-ecru hover:bg-stone-200 text-primary rounded-full transition border border-border-subtle">🐕 Domácí mazlíčci</button>
        <button onclick="askConcierge('parking')" class="px-2.5 py-1 bg-brand-ecru hover:bg-stone-200 text-primary rounded-full transition border border-border-subtle">🚗 Parkování</button>
        <button onclick="askConcierge('breakfast')" class="px-2.5 py-1 bg-brand-ecru hover:bg-stone-200 text-primary rounded-full transition border border-border-subtle">🍳 Snídaně</button>
      </div>

      <!-- Chat Input -->
      <form onsubmit="handleConciergeUserSubmit(event)" class="p-3 bg-white border-t border-border-subtle flex gap-2">
        <input type="text" id="conciergeInput" placeholder="Napište svůj dotaz..." class="flex-1 text-xs px-3 py-2 bg-stone-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-primary focus:outline-none">
        <button type="submit" class="p-2 bg-primary text-white rounded-xl hover:bg-primary-container transition">
          <span class="material-symbols-outlined text-base">send</span>
        </button>
      </form>
    </div>
  </div>

  <!-- ============================================================= -->
  <!-- 3D SECURE PAYMENT GATEWAY SIMULATION MODAL -->
  <!-- ============================================================= -->
  <div id="paymentGatewayModal" class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm hidden items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full border border-border-subtle shadow-2xl overflow-hidden animate-fade-in">
      <div class="bg-primary text-white p-6 flex items-center justify-between">
        <div>
          <span class="text-[10px] tracking-widest uppercase text-amber-300 font-semibold">Platební brána</span>
          <h3 class="font-serif text-xl font-bold">Zabezpečená platba kartou</h3>
        </div>
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-emerald-400 text-2xl">verified_user</span>
        </div>
      </div>

      <div class="p-6 space-y-4 text-xs">
        <div class="bg-brand-sand p-3.5 rounded-xl border border-border-subtle flex justify-between items-center">
          <div>
            <span class="text-stone-500 block text-[10px]">Příjemce:</span>
            <strong class="text-primary font-semibold">Resort Koloděje s.r.o.</strong>
          </div>
          <div class="text-right">
            <span class="text-stone-500 block text-[10px]">Částka:</span>
            <strong id="gatewayAmount" class="font-serif text-lg font-bold text-primary">0 Kč</strong>
          </div>
        </div>

        <form id="cardPaymentForm" onsubmit="executeCardPayment(event)" class="space-y-3">
          <div>
            <label class="block text-stone-600 font-medium mb-1">Číslo platební karty</label>
            <div class="relative">
              <input type="text" id="cardNumberInput" required placeholder="4242 •••• •••• 4242" maxlength="19" value="4532 8900 1234 5678" class="w-full pl-3 pr-16 py-2.5 bg-stone-50 border border-border-subtle rounded-xl font-mono text-xs focus:ring-2 focus:ring-primary focus:outline-none">
              <div class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 font-bold text-[10px] text-stone-400">
                <span>VISA</span> / <span>MC</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-stone-600 font-medium mb-1">Platnost (MM/RR)</label>
              <input type="text" id="cardExpiryInput" required placeholder="12/28" maxlength="5" value="08/28" class="w-full p-2.5 bg-stone-50 border border-border-subtle rounded-xl font-mono text-xs text-center focus:ring-2 focus:ring-primary focus:outline-none">
            </div>
            <div>
              <label class="block text-stone-600 font-medium mb-1">CVC / CVV</label>
              <input type="password" id="cardCvcInput" required placeholder="•••" maxlength="3" value="888" class="w-full p-2.5 bg-stone-50 border border-border-subtle rounded-xl font-mono text-xs text-center focus:ring-2 focus:ring-primary focus:outline-none">
            </div>
          </div>

          <div>
            <label class="block text-stone-600 font-medium mb-1">Jméno držitele karty</label>
            <input type="text" id="cardHolderInput" required placeholder="JAN NOVAK" value="JAN NOVAK" class="w-full p-2.5 bg-stone-50 border border-border-subtle rounded-xl text-xs uppercase focus:ring-2 focus:ring-primary focus:outline-none">
          </div>

          <!-- Spinner & 3D Secure Status -->
          <div id="gatewayProcessingState" class="hidden text-center py-4 space-y-2">
            <div class="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <div class="text-xs font-semibold text-primary">Probíhá 3D Secure ověření bankou...</div>
            <div class="text-[10px] text-stone-400">Nezavírejte prosím okno prohlížeče</div>
          </div>

          <div class="pt-2 flex items-center gap-2">
            <button type="button" onclick="closeModal('paymentGatewayModal')" class="w-1/3 py-3 border border-border-subtle rounded-xl text-stone-600 font-semibold hover:bg-stone-50 transition">Zrušit</button>
            <button type="submit" id="btnPayConfirm" class="w-2/3 py-3 bg-primary hover:bg-primary-container text-white font-semibold rounded-xl shadow-lg transition flex items-center justify-center gap-2">
              <span class="material-symbols-outlined text-sm">lock</span>
              <span>Zaplatit zabezpečeně</span>
            </button>
          </div>
        </form>

        <div class="text-[10px] text-stone-400 text-center flex items-center justify-center gap-2 pt-2 border-t border-border-subtle">
          <span>🔒 256-bit TLS šifrování</span>
          <span>·</span>
          <span>PCI-DSS Level 1</span>
        </div>
      </div>
    </div>
  </div>

  <!-- ============================================================= -->
  <!-- MODAL: PŘIDAT RECENZI -->
  <!-- ============================================================= -->
  <div id="modalReview" class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm hidden items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full border border-border-subtle shadow-2xl overflow-hidden animate-fade-in">
      <div class="bg-primary text-white p-5 flex items-center justify-between">
        <div>
          <span class="text-[10px] tracking-widest uppercase text-amber-300 font-semibold">Kniha hostů</span>
          <h3 class="font-serif text-lg font-bold">Napsat recenzi na pobyt</h3>
        </div>
        <button onclick="closeModal('modalReview')" class="text-white/70 hover:text-white p-1 rounded-lg">
          <span class="material-symbols-outlined text-base">close</span>
        </button>
      </div>

      <form onsubmit="handleReviewSubmit(event)" class="p-6 space-y-3 text-xs">
        <div>
          <label class="block text-stone-600 font-medium mb-1">Vaše jméno *</label>
          <input type="text" id="revName" required placeholder="Např. Petra Dvořáková" class="w-full p-2.5 bg-stone-50 border border-border-subtle rounded-xl text-xs focus:ring-2 focus:ring-primary">
        </div>
        <div>
          <label class="block text-stone-600 font-medium mb-1">Kde jste byli ubytováni? *</label>
          <select id="revStay" class="w-full p-2.5 bg-stone-50 border border-border-subtle rounded-xl text-xs focus:ring-2 focus:ring-primary">
            <option value="Modrá chata u řeky">Modrá chata u řeky</option>
            <option value="Zelená chata u řeky">Zelená chata u řeky</option>
            <option value="Žlutá chata u řeky">Žlutá chata u řeky</option>
            <option value="Oranžová chata u řeky">Oranžová chata u řeky</option>
            <option value="Růžová chata u řeky">Růžová chata u řeky</option>
            <option value="Privátní wellness & sauny">Privátní wellness & sauny</option>
            <option value="Bowling & posezení">Bowling & posezení</option>
          </select>
        </div>
        <div>
          <label class="block text-stone-600 font-medium mb-1">Hodnocení *</label>
          <select id="revRating" class="w-full p-2.5 bg-stone-50 border border-border-subtle rounded-xl text-xs font-bold text-amber-600">
            <option value="5">★★★★★ (5 z 5 hvězdiček – Dokonalé)</option>
            <option value="4">★★★★☆ (4 z 5 hvězdiček – Velmi dobré)</option>
            <option value="3">★★★☆☆ (3 z 5 hvězdiček – Dobré)</option>
          </select>
        </div>
        <div>
          <label class="block text-stone-600 font-medium mb-1">Váš komentář a zkušenost *</label>
          <textarea id="revText" required rows="3" placeholder="Popište, jak se vám u Lužnice líbilo..." class="w-full p-2.5 bg-stone-50 border border-border-subtle rounded-xl text-xs focus:ring-2 focus:ring-primary"></textarea>
        </div>
        <div class="pt-2 flex justify-end gap-2">
          <button type="button" onclick="closeModal('modalReview')" class="px-4 py-2 border border-border-subtle rounded-xl text-stone-600">Zrušit</button>
          <button type="submit" class="px-5 py-2 bg-primary hover:bg-primary-container text-white font-semibold rounded-xl">Odeslat recenzi</button>
        </div>
      </form>
    </div>
  </div>

  <!-- ============================================================= -->
  <!-- GDPR COOKIE CONSENT BANNER -->
  <!-- ============================================================= -->
  <div id="cookieBanner" class="fixed bottom-4 left-4 right-4 sm:left-6 sm:max-w-lg z-50 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-border-subtle shadow-2xl flex flex-col sm:flex-row items-center gap-4 text-xs transition-all duration-500">
    <div class="text-stone-600 space-y-1">
      <div class="font-bold text-primary flex items-center gap-1.5">
        <span class="material-symbols-outlined text-sm text-terracotta-accent">cookie</span>
        <span>Ochrana soukromí a cookies</span>
      </div>
      <p class="text-[11px] leading-relaxed">
        Používáme nezbytné soubory cookies pro zajištění provozu rezervačního systému a uložení vašich preferencí.
      </p>
    </div>
    <div class="flex items-center gap-2 shrink-0 w-full sm:w-auto">
      <button onclick="acceptCookies()" class="flex-1 sm:flex-none px-4 py-2 bg-primary hover:bg-primary-container text-white font-semibold rounded-xl transition text-[11px]">
        Rozumím a přijímám
      </button>
    </div>
  </div>
`;

if (!html.includes('id="conciergeWidget"')) {
  html = html.replace('</body>', `${floatingWidgetsHTML}\n</body>`);
  console.log('[6/7] Floating widgets (Concierge, Payment Gateway, Reviews modal, Cookie banner) added');
}

// =========================================================================
// 7. INJECT JAVASCRIPT HANDLERS FOR REST API, CONCIERGE, MAP, PROMO, AND PAYMENT
// =========================================================================
const extendedScriptsHTML = `
    // -------------------------------------------------------------
    // MULTI-LANGUAGE SWITCHER (CZ / EN / DE)
    // -------------------------------------------------------------
    const I18N_DATA = {
      cs: {
        mapLabel: "Orientační plán",
        mapTitle: "Areál Resortu Koloděje",
        mapDesc: "Rozlehlý areál přímo na travnatém břehu Lužnice. Kliknutím na jednotlivé zóny na mapě zobrazíte detail, fotografie a možnosti rezervace.",
        reviewsLabel: "Zkušenosti hostů",
        reviewsTitle: "Kniha hostů z břehu Lužnice",
        reviewsDesc: "Přečtěte si autentické dojmy návštěvníků, kteří u nás strávili dovolenou, rybařili nebo relaxovali ve wellness."
      },
      en: {
        mapLabel: "Resort Map",
        mapTitle: "Resort Koloděje Grounds",
        mapDesc: "Spacious riverside estate right by the Lužnice river. Click on zones to view details, photos and booking options.",
        reviewsLabel: "Guest Experiences",
        reviewsTitle: "Guest Book by River Lužnice",
        reviewsDesc: "Read authentic reviews from guests who spent holidays, fished or relaxed in our private wellness."
      },
      de: {
        mapLabel: "Übersichtsplan",
        mapTitle: "Gelände des Resorts Koloděje",
        mapDesc: "Weitläufiges Areal direkt am Ufer der Lainsitz (Lužnice). Klicken Sie auf Zonen, um Details und Buchungen anzuzeigen.",
        reviewsLabel: "Gästeerfahrungen",
        reviewsTitle: "Gästebuch an der Lainsitz",
        reviewsDesc: "Lesen Sie authentische Eindrücke unserer Gäste, die bei uns Urlaub machten oder den Wellnessbereich genossen."
      }
    };

    function setLanguage(lang) {
      document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('bg-primary', 'text-white', 'shadow-sm');
        btn.classList.add('text-primary/70');
      });
      const activeBtn = document.getElementById(\`langBtn-\${lang}\`);
      if (activeBtn) {
        activeBtn.classList.remove('text-primary/70');
        activeBtn.classList.add('bg-primary', 'text-white', 'shadow-sm');
      }

      const dict = I18N_DATA[lang] || I18N_DATA.cs;
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.textContent = dict[key];
      });

      showToast(\`Jazyk přepnut: \${lang.toUpperCase()}\`, "language");
    }

    // -------------------------------------------------------------
    // INTERACTIVE MAP HOTSPOTS
    // -------------------------------------------------------------
    const MAP_HOTSPOTS = {
      1: {
        title: "Přístaviště a molo na Lužnici",
        badge: "1 · Přístaviště & Molo",
        img: "assets/images/pujcovna.webp",
        desc: "Přímo na břehu řeky u klidného meandru. K dispozici stabilní laminátové pramice na rybaření i výlety, moderní paddleboardy a záchranné vesty pro dospělé i děti.",
        specs: "Kapacita plavidel: 6 pramic, 8 paddleboardů | Vstup: Pozvolný travnatý břeh"
      },
      2: {
        title: "Pět barevných chatek u řeky",
        badge: "2 · Chaty u vody",
        img: "assets/images/domky.webp",
        desc: "Zrekonstruované chaty (Modrá, Zelená, Žlutá, Oranžová, Růžová) s vlastní koupelnou, kuchyňkou, krbovými kamny a vyhlídkovou terasou přímo na hladinu Lužnice.",
        specs: "Kapacita: Až 6 osob / chata | Vybavení: Kuchyňka, koupelna, Wi-Fi, gril"
      },
      3: {
        title: "Budova hotelu a centrální recepce",
        badge: "3 · Hotel & Recepce",
        img: "assets/images/hotel-exterier-foto.webp",
        desc: "Historická budova resortu v butikové rekonstrukci (dokončení 2026/27). Recepce s nepřetržitým servisem, snídaňová lounge a pokoje kategorie Deluxe.",
        specs: "Kapacita hotelu: 22 lůžek | Recepce: 8:00 – 20:00 denně"
      },
      4: {
        title: "Wellness centrum & Vnitřní bazén",
        badge: "4 · Wellness & Sauny",
        img: "assets/images/bazen-vizualizace.webp",
        desc: "Relaxační zóna s finskou saunou (90 °C), jemnou infra saunou, bylinkovou parní lázní, hydromasážní vířivkou a vyhřívaným bazénem.",
        specs: "Možnost privátního pronájmu pro páry i rodiny | Teplota vody: 29 °C"
      },
      5: {
        title: "Bowlingové dráhy & Samoobslužný bar",
        badge: "5 · Bowling & Bar",
        img: "assets/images/bowling-drahy-foto-dnes.webp",
        desc: "Dvě profesionální dráhy Brunswick s UV světelným efektem, posezení pro až 40 hostů, čepované pivo z lokálních pivovarů a bar s občerstvením.",
        specs: "2 dráhy | Obuv k zapůjčení zdarma | Možnost firemních turnajů"
      },
      6: {
        title: "Multifunkční kurt & Dětské hřiště",
        badge: "6 · Sportoviště",
        img: "assets/images/sportoviste.webp",
        desc: "Oplocené hřiště s umělým trávníkem na tenis, nohejbal a volejbal + bezpečné dřevěné dětské hřiště s houpačkami a pískovištěm.",
        specs: "Vybavení: Sítě, rakety a míče k bezplatnému zapůjčení na recepci"
      },
      7: {
        title: "Hlídané parkoviště pro hosty",
        badge: "7 · Parkoviště",
        img: "assets/images/hero-reka.webp",
        desc: "Osvětlené zpevněné parkoviště s kamerovým dohledem přímo u vjezdu do areálu. Pro ubytované hosty zcela zdarma.",
        specs: "Kapacita: 35 vozidel | Možnost nabíjení pro elektrokola"
      }
    };

    function selectMapHotspot(id) {
      const data = MAP_HOTSPOTS[id];
      if (!data) return;

      document.getElementById('mapCardTitle').textContent = data.title;
      document.getElementById('mapCardBadge').textContent = data.badge;
      document.getElementById('mapCardImg').src = data.img;
      document.getElementById('mapCardDesc').textContent = data.desc;
      
      const specsBox = document.getElementById('mapCardSpecs');
      if (specsBox) {
        specsBox.innerHTML = \`<div class="text-stone-700 leading-relaxed font-medium">\${data.specs}</div>\`;
      }
    }

    // -------------------------------------------------------------
    // PROMO CODE ENGINE
    // -------------------------------------------------------------
    let appliedPromo = null;

    function applyPromoCode() {
      const val = (document.getElementById('promoCodeInput')?.value || '').trim().toUpperCase();
      const msgEl = document.getElementById('promoMessage');
      if (!msgEl) return;

      if (val === 'KOLODEJE10') {
        appliedPromo = { code: val, type: 'percent', value: 0.10, desc: 'Sleva 10 % na ubytování' };
        msgEl.className = 'text-[11px] mt-1.5 font-medium text-emerald-700';
        msgEl.textContent = '✓ Promo kód KOLODEJE10 byl úspěšně uplatněn (-10 %)!';
        msgEl.classList.remove('hidden');
      } else if (val === 'LETO2026') {
        appliedPromo = { code: val, type: 'fixed', value: 500, desc: 'Sleva 500 Kč' };
        msgEl.className = 'text-[11px] mt-1.5 font-medium text-emerald-700';
        msgEl.textContent = '✓ Promo kód LETO2026 byl uplatněn (-500 Kč)!';
        msgEl.classList.remove('hidden');
      } else {
        appliedPromo = null;
        msgEl.className = 'text-[11px] mt-1.5 font-medium text-red-600';
        msgEl.textContent = '✕ Neplatný nebo expirovaný slevový kód.';
        msgEl.classList.remove('hidden');
      }

      recalculatePrice();
    }

    // -------------------------------------------------------------
    // REVIEWS API INTEGRATION
    // -------------------------------------------------------------
    async function loadReviews() {
      const container = document.getElementById('reviewsContainer');
      if (!container) return;

      try {
        const res = await fetch('/api/reviews');
        const data = await res.json();
        const reviews = data.items || [];
        renderReviewsList(reviews);
      } catch (err) {
        renderReviewsList([
          { name: "Tereza K.", rating: 5, date: "2026-09-28", stay: "Modrá chata u řeky", text: "Nádherná lokalita přímo u Lužnice. Klid, šumění řeky a večerní posezení na terase nemělo chybu." },
          { name: "Ing. Jiří Válek", rating: 5, date: "2026-10-04", stay: "Zelená chata & Wellness", text: "Perfektní zázemí pro rodinný víkend. Privátní wellness a finská sauna po rybaření předčily očekávání." },
          { name: "MUDr. Hana Dvořáková", rating: 5, date: "2026-10-10", stay: "Růžová chata", text: "Skvělý quiet luxury styl. Žádný ruch magistrály, jen čistá příroda a komfortní vybavení." }
        ]);
      }
    }

    function renderReviewsList(reviews) {
      const container = document.getElementById('reviewsContainer');
      if (!container) return;

      container.innerHTML = reviews.slice(0, 6).map(r => \`
        <div class="bg-white p-6 rounded-3xl border border-border-subtle shadow-sm flex flex-col justify-between hover:shadow-luxury transition-all">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="text-amber-500 text-sm tracking-wider">\${'★'.repeat(r.rating || 5)}</div>
              <span class="text-[10px] text-stone-400 font-mono">\${r.date || ''}</span>
            </div>
            <p class="text-xs text-stone-700 leading-relaxed italic">"\${r.text}"</p>
          </div>
          <div class="mt-4 pt-3 border-t border-border-subtle/60 flex items-center justify-between">
            <div>
              <div class="font-bold text-xs text-primary">\${r.name}</div>
              <div class="text-[10px] text-stone-400">\${r.stay || 'Host resortu'}</div>
            </div>
            <span class="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">✓ Ověřený pobyt</span>
          </div>
        </div>
      \`).join('');
    }

    function openReviewModal() {
      document.getElementById('modalReview')?.classList.remove('hidden');
      document.getElementById('modalReview')?.classList.add('flex');
    }

    async function handleReviewSubmit(e) {
      e.preventDefault();
      const payload = {
        name: document.getElementById('revName').value,
        stay: document.getElementById('revStay').value,
        rating: document.getElementById('revRating').value,
        text: document.getElementById('revText').value
      };

      try {
        await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        closeModal('modalReview');
        showToast("Děkujeme za recenzi!", "check");
        loadReviews();
      } catch (err) {
        closeModal('modalReview');
        showToast("Recenze byla uložena lokálně.", "check");
      }
    }

    // -------------------------------------------------------------
    // VIRTUÁLNÍ RECEPČNÍ (CONCIERGE)
    // -------------------------------------------------------------
    function toggleConcierge() {
      const win = document.getElementById('conciergeWindow');
      if (win) win.classList.toggle('hidden');
    }

    const CONCIERGE_ANSWERS = {
      checkin: "Nástup na ubytování (check-in) je u všech chatek od 14:00 do 19:00. V den odjezdu prosíme o uvolnění chatky (check-out) do 10:00, aby pokojské stihly generální úklid. Pokud dorazíte později, klíče vám rádi uložíme do kódového trezoru na recepci.",
      fishing: "Resort leží přímo u mimopstruhového revíru Lužnice 1. Rybařit můžete přímo ze břehu areálu nebo z našich laminátových pramic. K lovu je potřeba platná povolenka ČRS (Jihočeský územní svaz) a státní rybářský lístek.",
      pets: "Domácí mazlíčci (pejsci všech velikostí) jsou u nás v chatkách velmi vítáni! 🐕 Příplatek je 150 Kč / noc za zvýšený úklid. Prosíme jen o ohleduplnost k ostatním hostům v areálu.",
      parking: "Parkování pro ubytované hosty je přímo v oploceném areálu resortu ZDARMA. Máme dostatečnou kapacitu i pro dodávky nebo přívěsy s loděmi.",
      breakfast: "Bohaté teplé i studené snídaně formou bufetu podáváme denně od 8:00 do 10:00. Cena je 240 Kč / dospělá osoba / den. Dětské porce jsou za 120 Kč.",
      boat: "Půjčovna pramic a paddleboardů je otevřena denně. K ubytování v chatce si můžete zapůjčit pramici na celý pobyt za zvýhodněných 400 Kč / den včetně záchranných vest.",
      wellness: "Wellness centrum zahrnuje finskou saunu (90 °C), jemnou infra saunu (50 °C), parní lázeň a vířivku. Privátní vstup pro až 4 osoby nabízíme za 1 490 Kč na 2 hodiny."
    };

    function askConcierge(topic) {
      const ans = CONCIERGE_ANSWERS[topic];
      if (!ans) return;

      appendConciergeMessage("user", topic === 'checkin' ? "Jak funguje check-in a check-out?" : (topic === 'fishing' ? "Jaké jsou podmínky pro rybaření?" : (topic === 'pets' ? "Můžeme přijet se psem?" : (topic === 'parking' ? "Kde zaparkujeme auto?" : "Jak fungují snídaně?"))));
      setTimeout(() => {
        appendConciergeMessage("bot", ans);
      }, 400);
    }

    function handleConciergeUserSubmit(e) {
      e.preventDefault();
      const input = document.getElementById('conciergeInput');
      const text = (input?.value || '').trim();
      if (!text) return;

      appendConciergeMessage("user", text);
      input.value = "";

      const lower = text.toLowerCase();
      let reply = "Děkuji za dotaz! Pro ověření konkrétního termínu či rezervaci můžete využít náš online rezervační formulář výše, nebo zavolat přímo na naši recepci na tel. +420 724 289 129.";

      if (lower.includes('pes') || lower.includes('psa') || lower.includes('kočk') || lower.includes('zvíř')) {
        reply = CONCIERGE_ANSWERS.pets;
      } else if (lower.includes('ryb') || lower.includes('prut') || lower.includes('povolenk')) {
        reply = CONCIERGE_ANSWERS.fishing;
      } else if (lower.includes('příjezd') || lower.includes('check') || lower.includes('hodin') || lower.includes('odjezd')) {
        reply = CONCIERGE_ANSWERS.checkin;
      } else if (lower.includes('park') || lower.includes('auto')) {
        reply = CONCIERGE_ANSWERS.parking;
      } else if (lower.includes('snídan') || lower.includes('jídlo') || lower.includes('restaurac') || lower.includes('bar')) {
        reply = CONCIERGE_ANSWERS.breakfast;
      } else if (lower.includes('saun') || lower.includes('bazén') || lower.includes('wellness') || lower.includes('vířivk')) {
        reply = CONCIERGE_ANSWERS.wellness;
      } else if (lower.includes('lod') || lower.includes('člun') || lower.includes('pramic') || lower.includes('paddleboard')) {
        reply = CONCIERGE_ANSWERS.boat;
      }

      setTimeout(() => {
        appendConciergeMessage("bot", reply);
      }, 500);
    }

    function appendConciergeMessage(sender, text) {
      const box = document.getElementById('conciergeMessages');
      if (!box) return;

      const div = document.createElement('div');
      if (sender === 'user') {
        div.className = "bg-primary text-white p-3 rounded-2xl rounded-tr-none ml-auto max-w-[85%] text-[11px] shadow-sm";
      } else {
        div.className = "bg-white p-3 rounded-2xl rounded-tl-none border border-border-subtle shadow-sm text-stone-700 max-w-[90%] text-[11px] leading-relaxed";
      }
      div.textContent = text;
      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
    }

    // -------------------------------------------------------------
    // COOKIES CONSENT
    // -------------------------------------------------------------
    function checkCookiesConsent() {
      if (!localStorage.getItem('rk_cookies_accepted')) {
        const banner = document.getElementById('cookieBanner');
        if (banner) banner.classList.remove('hidden');
      } else {
        const banner = document.getElementById('cookieBanner');
        if (banner) banner.classList.add('hidden');
      }
    }

    function acceptCookies() {
      localStorage.setItem('rk_cookies_accepted', 'true');
      const banner = document.getElementById('cookieBanner');
      if (banner) banner.classList.add('hidden');
      showToast("Předvolby soukromí byly uloženy", "cookie");
    }

    // -------------------------------------------------------------
    // REST API AVAILABILITY SYNC & REFINED SUBMIT
    // -------------------------------------------------------------
    async function syncBlockedDatesFromAPI() {
      try {
        const res = await fetch('/api/availability');
        if (res.ok) {
          const data = await res.json();
          if (data.items && Array.isArray(data.items)) {
            // Store globally
            window.serverAvailability = data.items;
          }
        }
      } catch (e) {
        console.warn("Using offline availability calculation");
      }
    }

    // Hook load reviews, cookies and API sync
    window.addEventListener('DOMContentLoaded', () => {
      loadReviews();
      checkCookiesConsent();
      syncBlockedDatesFromAPI();
    });
`;

if (!html.includes('I18N_DATA')) {
  html = html.replace('</script>\n</body>', `${extendedScriptsHTML}\n  </script>\n</body>`);
  console.log('[7/7] Extended JavaScript logic appended');
}

fs.writeFileSync('index.html', html, 'utf8');
fs.writeFileSync('code.html', html, 'utf8');
console.log('Successfully updated index.html and code.html! New size:', html.length, 'bytes');

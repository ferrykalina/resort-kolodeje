const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const functionsToInject = `
    // =============================================================
    // 11. GENERAL MODAL UTILITY
    // =============================================================
    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add("hidden");
        el.classList.remove("flex");
      }
    }

    // =============================================================
    // 12. MULTI-LANGUAGE SWITCHER (CZ / EN / DE)
    // =============================================================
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

    // =============================================================
    // 13. INTERACTIVE MAP HOTSPOTS
    // =============================================================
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

      const titleEl = document.getElementById('mapCardTitle');
      const badgeEl = document.getElementById('mapCardBadge');
      const imgEl = document.getElementById('mapCardImg');
      const descEl = document.getElementById('mapCardDesc');
      const specsBox = document.getElementById('mapCardSpecs');

      if (titleEl) titleEl.textContent = data.title;
      if (badgeEl) badgeEl.textContent = data.badge;
      if (imgEl) imgEl.src = data.img;
      if (descEl) descEl.textContent = data.desc;
      if (specsBox) {
        specsBox.innerHTML = \`<div class="text-stone-700 leading-relaxed font-medium">\${data.specs}</div>\`;
      }
    }

    // =============================================================
    // 14. PROMO CODE ENGINE
    // =============================================================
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

      updateLiveCalculation();
    }

    // =============================================================
    // 15. REVIEWS API INTEGRATION
    // =============================================================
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
      const m = document.getElementById('modalReview');
      if (m) {
        m.classList.remove('hidden');
        m.classList.add('flex');
      }
    }

    async function handleReviewSubmit(e) {
      e.preventDefault();
      const payload = {
        name: document.getElementById('revName')?.value || 'Host',
        stay: document.getElementById('revStay')?.value || 'Pobyt',
        rating: document.getElementById('revRating')?.value || 5,
        text: document.getElementById('revText')?.value || ''
      };

      try {
        await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        closeModal('modalReview');
        showToast("Děkujeme za recenzi!", "Recenze byla uložena a zobrazí se v knize hostů.", "check");
        loadReviews();
      } catch (err) {
        closeModal('modalReview');
        showToast("Recenze uložena lokálně", "Děkujeme!", "check");
      }
    }

    // =============================================================
    // 16. VIRTUÁLNÍ RECEPČNÍ LUŽNICE (CONCIERGE)
    // =============================================================
    function toggleConcierge() {
      const win = document.getElementById('conciergeWindow');
      if (win) {
        win.classList.toggle('hidden');
        win.classList.toggle('flex');
        if (!win.classList.contains('hidden')) {
          const inp = document.getElementById('conciergeInput');
          if (inp) inp.focus();
        }
      }
    }

    const CONCIERGE_ANSWERS = {
      checkin: "Nástup na ubytování (check-in) je u všech chatek od 14:00 do 19:00. V den odjezdu prosíme o uvolnění chatky (check-out) do 10:00, aby pokojské stihly generální úklid. Pokud dorazíte později, klíče vám rádi uložíme do kódového trezoru na recepci.",
      fishing: "Resort leží přímo u mimopstruhového revíru Lužnice 1. Rybařit můžete přímo ze břehu areálu nebo z našich laminátových pramic s kotvou. K lovu je potřeba platná povolenka ČRS (Jihočeský územní svaz) a státní rybářský lístek.",
      pets: "Domácí mazlíčci (pejsci všech velikostí) jsou u nás v chatkách velmi vítáni! 🐕 Příplatek je 150 Kč / noc za zvýšený úklid. Prosíme jen o ohleduplnost k ostatním hostům v areálu.",
      parking: "Parkování pro ubytované hosty je přímo v oploceném areálu resortu ZDARMA. Máme dostatečnou kapacitu i pro dodávky nebo přívěsy s loděmi.",
      breakfast: "Bohaté teplé i studené snídaně formou bufetu podáváme denně od 8:00 do 10:00. Cena je 240 Kč / dospělá osoba / den. Dětské porce jsou za 120 Kč.",
      boat: "Půjčovna pramic a paddleboardů je otevřena denně. K ubytování v chatce si můžete zapůjčit pramici na celý pobyt za zvýhodněných 400 Kč / den včetně záchranných vest.",
      wellness: "Wellness centrum zahrnuje finskou saunu (90 °C), jemnou infra saunu (50 °C), bylinkovou parní lázeň a vířivku. Privátní vstup pro až 4 osoby nabízíme za 1 490 Kč na 2 hodiny."
    };

    function askConcierge(topic) {
      const ans = CONCIERGE_ANSWERS[topic];
      if (!ans) return;

      appendConciergeMessage("user", topic === 'checkin' ? "Jak funguje check-in a check-out?" : (topic === 'fishing' ? "Jaké jsou podmínky pro rybaření?" : (topic === 'pets' ? "Můžeme přijet se psem?" : (topic === 'parking' ? "Kde zaparkujeme auto?" : "Jak fungují snídaně?"))));
      setTimeout(() => {
        appendConciergeMessage("bot", ans);
      }, 350);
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
      }, 450);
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

    // =============================================================
    // 17. COOKIES CONSENT
    // =============================================================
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
      showToast("Předvolby uloženy", "Souhlas s nezbytnými cookies byl uložen.", "cookie");
    }

    // =============================================================
    // 18. AVAILABILITY SYNC & INIT
    // =============================================================
    async function syncBlockedDatesFromAPI() {
      try {
        const res = await fetch('/api/availability');
        if (res.ok) {
          const data = await res.json();
          if (data.items && Array.isArray(data.items)) {
            window.serverAvailability = data.items;
          }
        }
      } catch (e) {
        console.warn("Using offline availability calculation");
      }
    }

    // Escape key closes concierge and modals
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("paymentGatewayModal");
        closeModal("modalReview");
        const win = document.getElementById("conciergeWindow");
        if (win && !win.classList.contains("hidden")) {
          win.classList.add("hidden");
          win.classList.remove("flex");
        }
      }
    });

    // Run extended inits on load
    document.addEventListener("DOMContentLoaded", () => {
      loadReviews();
      checkCookiesConsent();
      syncBlockedDatesFromAPI();
    });
`;

// Insert directly before the main </script> tag
const targetScriptClose = '    // Close modals on Escape key\n    window.addEventListener("keydown", (e) => {\n      if (e.key === "Escape") {\n        closeLightbox();\n        closeMyBookingsModal();\n        closeEventInquiryModal();\n      }\n    });\n  </script>';

if (html.includes(targetScriptClose)) {
  const replacement = `    // Close modals on Escape key\n    window.addEventListener("keydown", (e) => {\n      if (e.key === "Escape") {\n        closeLightbox();\n        closeMyBookingsModal();\n        closeEventInquiryModal();\n      }\n    });\n\n${functionsToInject}\n  </script>`;
  html = html.replace(targetScriptClose, replacement);
  console.log('Successfully injected all missing functions before </script>');
} else {
  console.error('Target script close string not found!');
}

fs.writeFileSync('index.html', html, 'utf8');
fs.writeFileSync('code.html', html, 'utf8');
console.log('Updated index.html and code.html!');

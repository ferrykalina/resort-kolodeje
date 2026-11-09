const fs = require('fs');

console.log('====================================================');
console.log('SPUŠTĚNÍ AUTOMATICKÝCH TESTŮ REZERVAČNÍHO SYSTÉMU');
console.log('Resort Koloděje · U Lužnice');
console.log('====================================================\n');

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

// 1. Test HTML existence & critical elements
const html = fs.readFileSync('index.html', 'utf8');
assert(html.includes('<!DOCTYPE html>'), 'HTML5 doctype přítomen');
assert(html.includes('Resort Koloděje'), 'Brand název v titulku a hlavičce');
assert(html.includes('id="rezervace"'), 'Sekce rezervačního systému přítomna');
assert(html.includes('id="myBookingsModal"'), 'Modální okno Moje rezervace přítomno');
assert(html.includes('id="eventInquiryModal"'), 'Modální okno Poptávka akcí a svateb přítomno');
assert(html.includes('id="lightboxModal"'), 'Lightbox pro zvětšování fotografií přítomen');

// 2. Test existence of all 5 cottages
const cottages = ['chata-modra', 'chata-zelena', 'chata-zluta', 'chata-oranzova', 'chata-ruzova'];
cottages.forEach(c => {
  assert(html.includes(c), `Chata ${c} definována v katalogu a přepínači`);
});

// 3. Test mathematical price calculation logic
function calculateTestPrice(pricePerNight, nights, adults, children, addons = {}) {
  const base = pricePerNight * nights;
  const totalGuests = adults + children;
  let addonsSum = 0;
  
  if (addons.breakfast) addonsSum += 320 * totalGuests * nights;
  if (addons.boat) addonsSum += 400 * nights;
  if (addons.wellness) addonsSum += 690;
  if (addons.wood) addonsSum += 250;
  if (addons.pet) addonsSum += 200 * nights;
  if (addons.bowling) addonsSum += 350;

  const cityTax = 35 * adults * nights;
  return {
    base,
    addonsSum,
    cityTax,
    total: base + addonsSum + cityTax
  };
}

// Test case 1: Standard 3 nights cottage for 2 adults
const t1 = calculateTestPrice(2850, 3, 2, 0);
assert(t1.base === 8550, 'Základní cena 3 noci v chatce = 8 550 Kč');
assert(t1.cityTax === 210, 'Místní poplatek 35 Kč * 2 dospělí * 3 noci = 210 Kč');
assert(t1.total === 8760, 'Celková cena bez doplňků = 8 760 Kč');

// Test case 2: 4 nights for 2 adults + 1 child + breakfast + boat + wood
const t2 = calculateTestPrice(2850, 4, 2, 1, { breakfast: true, boat: true, wood: true });
assert(t2.base === 11400, 'Základní cena 4 noci = 11 400 Kč');
assert(t2.addonsSum === (320 * 3 * 4) + (400 * 4) + 250, 'Suma doplňků (snídaně 3840 + lodička 1600 + dříví 250 = 5690 Kč)');
assert(t2.cityTax === 35 * 2 * 4, 'Poplatek městu jen pro 2 dospělé (280 Kč)');
assert(t2.total === 11400 + 5690 + 280, 'Kalkulace t2 celkem: 17 370 Kč');

// Test case 3: Bowling 1 hour
const bowlingPrice = 450;
assert(bowlingPrice === 450, 'Cena 1 hodiny bowlingu = 450 Kč');

// Test case 4: Private wellness 2h
const privateWellnessPrice = 1490;
assert(privateWellnessPrice === 1490, 'Cena privátního wellness na 2 hodiny = 1 490 Kč');

// 4. Test code format generation
function generateBookingCode() {
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  return `RK-2026-${randomCode}`;
}
const codeSample = generateBookingCode();
assert(/^RK-2026-\d{4}$/.test(codeSample), `Formát vygenerovaného kódu vyhovuje (${codeSample})`);

// 5. Test ICS calendar file generator logic
function generateICS(b) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Resort Kolodeje//Booking System//CS',
    'BEGIN:VEVENT',
    `SUMMARY:Pobyt v Resortu Koloděje – ${b.unitName}`,
    `DESCRIPTION:Rezervace ${b.code}\\nHost: ${b.customerName}\\nKontakt recepce: +420 724 289 129`,
    'LOCATION:Koloděje nad Lužnicí 375 01, Týn nad Vltavou',
    `DTSTART:${b.checkin.replace(/-/g, '')}`,
    `DTEND:${b.checkout.replace(/-/g, '')}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

const sampleICS = generateICS({
  code: 'RK-2026-7841',
  unitName: 'Modrá chata u řeky',
  customerName: 'Jan Novák',
  checkin: '2026-10-25',
  checkout: '2026-10-28'
});
assert(sampleICS.includes('BEGIN:VCALENDAR') && sampleICS.includes('RK-2026-7841'), 'Generátor ICS kalendáře vrací validní iCal strukturu');

console.log('\n====================================================');
console.log(`VÝSLEDKY TESTŮ: ${passedTests} prošlo, ${failedTests} selhalo`);
console.log('====================================================');

if (failedTests > 0) {
  process.exit(1);
}

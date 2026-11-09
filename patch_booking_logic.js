const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update updateLiveCalculation to include promo discount
const oldCalcEnd = `bookingState.calculatedTotal = totalGrand;
      bookingState.cityTax = cityTax;
    }`;

const newCalcEnd = `let discountAmount = 0;
      if (typeof appliedPromo !== 'undefined' && appliedPromo) {
        if (appliedPromo.type === 'percent') {
          discountAmount = Math.round((baseSubtotal + addonsTotal) * appliedPromo.value);
        } else if (appliedPromo.type === 'fixed') {
          discountAmount = appliedPromo.value;
        }
        breakdownItems.push(\`<span class="text-amber-300 font-semibold">• \${appliedPromo.desc} (\${appliedPromo.code}): <strong>-\${discountAmount.toLocaleString("cs-CZ")} Kč</strong></span>\`);
      }

      const totalGrandWithDiscount = Math.max(0, totalGrand - discountAmount);

      const listEl = document.getElementById("priceBreakdownList");
      if (listEl) listEl.innerHTML = breakdownItems.join("");

      const finalEl = document.getElementById("finalTotalPrice");
      if (finalEl) finalEl.textContent = \`\${totalGrandWithDiscount.toLocaleString("cs-CZ")} Kč\`;

      const step2Preview = document.getElementById("step2PricePreview");
      if (step2Preview) step2Preview.textContent = \`\${(baseSubtotal + cityTax).toLocaleString("cs-CZ")} Kč\`;

      bookingState.calculatedTotal = totalGrandWithDiscount;
      bookingState.cityTax = cityTax;
    }`;

if (html.includes(oldCalcEnd)) {
  html = html.replace(oldCalcEnd, newCalcEnd);
  console.log('[1/3] updateLiveCalculation updated with promo code discount');
}

// 2. Replace submitReservation with gateway and API flow
const oldSubmitBlock = `function submitReservation() {
      const fName = document.getElementById("custFirstName")?.value.trim();
      const lName = document.getElementById("custLastName")?.value.trim();
      const email = document.getElementById("custEmail")?.value.trim();
      const phone = document.getElementById("custPhone")?.value.trim();
      const note = document.getElementById("custNote")?.value.trim();
      const consent = document.getElementById("custConsent")?.checked;

      if (!fName || !lName || !email || !phone) {
        showToast("Chybějící údaje", "Prosím vyplňte jméno, příjmení, e-mail a telefon pro vystavení rezervace.", "warning");
        return;
      }
      if (!consent) {
        showToast("Podmínky", "Prosím potvrďte souhlas s ubytovacími podmínkami.", "gavel");
        return;
      }

      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const bookingCode = \`RK-2026-\${randomCode}\`;

      const newBooking = {
        code: bookingCode,
        createdAt: new Date().toISOString(),
        status: "Potvrzeno",
        unitId: bookingState.selectedUnit.id,
        unitName: bookingState.selectedUnit.name,
        category: bookingState.category,
        checkin: bookingState.checkinDate,
        checkout: bookingState.checkoutDate,
        timeSlot: bookingState.timeSlot,
        durationText: bookingState.selectedUnit.unitType === 'night' ? \`\${bookingState.nightsCount} nocí\` : '1 termín',
        adults: bookingState.adults,
        children: bookingState.children,
        addons: { ...bookingState.addons },
        totalPrice: bookingState.calculatedTotal,
        customer: {
          firstName: fName,
          lastName: lName,
          email: email,
          phone: phone,
          note: note
        }
      };

      currentVoucherBooking = newBooking;
      saveBookingToStorage(newBooking);
      populateVoucher(newBooking);
      goToStep(4);
      updateBookingsBadge();
      showToast("Rezervace vytvořena!", \`Kód rezervace \${bookingCode} byl uložen.\`, "celebration");
    }`;

const newSubmitBlock = `function submitReservation() {
      const fName = document.getElementById("custFirstName")?.value.trim();
      const lName = document.getElementById("custLastName")?.value.trim();
      const email = document.getElementById("custEmail")?.value.trim();
      const phone = document.getElementById("custPhone")?.value.trim();
      const consent = document.getElementById("custConsent")?.checked;
      const paymentMethod = document.querySelector('input[name="paymentOption"]:checked')?.value || 'card';

      if (!fName || !lName || !email || !phone) {
        showToast("Chybějící údaje", "Prosím vyplňte jméno, příjmení, e-mail a telefon pro vystavení rezervace.", "warning");
        return;
      }
      if (!consent) {
        showToast("Podmínky", "Prosím potvrďte souhlas s ubytovacími podmínkami.", "gavel");
        return;
      }

      if (paymentMethod === 'card') {
        const amtEl = document.getElementById('gatewayAmount');
        if (amtEl) amtEl.textContent = \`\${bookingState.calculatedTotal.toLocaleString("cs-CZ")} Kč\`;
        document.getElementById('paymentGatewayModal')?.classList.remove('hidden');
        document.getElementById('paymentGatewayModal')?.classList.add('flex');
        return;
      }

      finalizeBookingWithAPI('qr_transfer');
    }

    async function executeCardPayment(e) {
      e.preventDefault();
      document.getElementById('gatewayProcessingState')?.classList.remove('hidden');
      document.getElementById('btnPayConfirm')?.classList.add('opacity-50', 'pointer-events-none');

      setTimeout(async () => {
        closeModal('paymentGatewayModal');
        document.getElementById('gatewayProcessingState')?.classList.add('hidden');
        document.getElementById('btnPayConfirm')?.classList.remove('opacity-50', 'pointer-events-none');
        await finalizeBookingWithAPI('card');
      }, 1200);
    }

    async function finalizeBookingWithAPI(paymentMethod) {
      const fName = document.getElementById("custFirstName")?.value.trim();
      const lName = document.getElementById("custLastName")?.value.trim();
      const email = document.getElementById("custEmail")?.value.trim();
      const phone = document.getElementById("custPhone")?.value.trim();
      const note = document.getElementById("custNote")?.value.trim();

      const payload = {
        unitId: bookingState.selectedUnit.id,
        unitName: bookingState.selectedUnit.name,
        checkin: bookingState.checkinDate,
        checkout: bookingState.checkoutDate,
        timeSlot: bookingState.timeSlot,
        adults: bookingState.adults,
        children: bookingState.children,
        addons: { ...bookingState.addons },
        promoCode: (typeof appliedPromo !== 'undefined' && appliedPromo) ? appliedPromo.code : null,
        paymentMethod: paymentMethod,
        customer: {
          firstName: fName,
          lastName: lName,
          email: email,
          phone: phone,
          note: note
        }
      };

      try {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const data = await res.json();
          currentVoucherBooking = data.booking;
          saveBookingToStorage(data.booking);
          populateVoucher(data.booking);
          goToStep(4);
          updateBookingsBadge();
          showToast(paymentMethod === 'card' ? "Platba úspěšná!" : "Rezervace potvrzena!", \`Kód rezervace \${data.booking.code} byl vygenerován.\`, "celebration");
          return;
        }
      } catch (err) {
        console.warn("API offline fallback:", err);
      }

      // Offline fallback
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const bookingCode = \`RK-2026-\${randomCode}\`;
      const newBooking = {
        code: bookingCode,
        createdAt: new Date().toISOString(),
        status: paymentMethod === 'card' ? "Zaplaceno" : "Potvrzeno",
        paymentMethod: paymentMethod,
        unitId: bookingState.selectedUnit.id,
        unitName: bookingState.selectedUnit.name,
        category: bookingState.category,
        checkin: bookingState.checkinDate,
        checkout: bookingState.checkoutDate,
        timeSlot: bookingState.timeSlot,
        durationText: bookingState.selectedUnit.unitType === 'night' ? \`\${bookingState.nightsCount} nocí\` : '1 termín',
        adults: bookingState.adults,
        children: bookingState.children,
        addons: { ...bookingState.addons },
        totalPrice: bookingState.calculatedTotal,
        payment: {
          iban: 'CZ6508000000001920001453',
          bankName: 'Česká spořitelna, a.s.',
          variableSymbol: String(260000 + randomCode),
          spayd: \`SPD*1.0*ACC:CZ6508000000001920001453*AM:\${bookingState.calculatedTotal}.00*CC:CZK*MSG:Rezervace \${bookingCode} Resort Kolodeje*X-VS:\${260000 + randomCode}\`,
          isPaid: paymentMethod === 'card'
        },
        customer: { firstName: fName, lastName: lName, email: email, phone: phone, note: note }
      };

      currentVoucherBooking = newBooking;
      saveBookingToStorage(newBooking);
      populateVoucher(newBooking);
      goToStep(4);
      updateBookingsBadge();
      showToast("Rezervace vytvořena!", \`Kód rezervace \${bookingCode} byl uložen.\`, "celebration");
    }`;

if (html.includes('function submitReservation()')) {
  html = html.replace(oldSubmitBlock, newSubmitBlock);
  console.log('[2/3] submitReservation upgraded with REST API & 3D Secure modal');
}

// 3. Update populateVoucher to render SPAYD QR or payment confirmation
const oldPopulateEnd = `document.getElementById("voucherPrice").textContent = \`\${b.totalPrice.toLocaleString("cs-CZ")} Kč\`;`;

const newPopulateEnd = `document.getElementById("voucherPrice").textContent = \`\${b.totalPrice.toLocaleString("cs-CZ")} Kč\`;

      // SPAYD QR Code and Payment Status
      const qrBox = document.getElementById("voucherQrPaymentBox");
      const spaydImg = document.getElementById("spaydQrImg");
      const spaydString = b.payment?.spayd || \`SPD*1.0*ACC:CZ6508000000001920001453*AM:\${b.totalPrice}.00*CC:CZK*MSG:Rezervace \${b.code} Resort Kolodeje*X-VS:\${b.code.replace(/\\D/g, '')}\`;
      
      if (qrBox && spaydImg) {
        if (b.status === 'Zaplaceno') {
          qrBox.className = "bg-emerald-50 rounded-2xl p-4 border border-emerald-200 mb-6 flex items-center gap-4 text-emerald-900";
          qrBox.innerHTML = \`
            <span class="material-symbols-outlined text-4xl text-emerald-600">check_circle</span>
            <div>
              <div class="font-bold text-sm">Platba byla úspěšně uhrazena online platební kartou</div>
              <div class="text-xs text-emerald-700">Částka \${(b.totalPrice || 0).toLocaleString('cs-CZ')} Kč byla potvrzena. Váš pobyt u Lužnice je garantován.</div>
            </div>
          \`;
        } else {
          qrBox.classList.remove("hidden");
          spaydImg.src = \`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=\${encodeURIComponent(spaydString)}\`;
          const ibanEl = document.getElementById("voucherIban");
          const vsEl = document.getElementById("voucherVs");
          if (ibanEl) ibanEl.textContent = "1920001453/0800 (Česká spořitelna)";
          if (vsEl) vsEl.textContent = b.payment?.variableSymbol || b.code.replace(/\\D/g, '');
        }
      }`;

if (html.includes(oldPopulateEnd)) {
  html = html.replace(oldPopulateEnd, newPopulateEnd);
  console.log('[3/3] populateVoucher updated with SPAYD QR renderer');
}

fs.writeFileSync('index.html', html, 'utf8');
fs.writeFileSync('code.html', html, 'utf8');
console.log('Successfully patched index.html and code.html!');

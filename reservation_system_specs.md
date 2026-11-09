# Technická specifikace a testovací plán rezervačního systému
## Resort Koloděje · U Lužnice

> **Verze dokumentu:** 1.0.0  
> **Autor:** Expert QA & Frontend Engineer  
> **Cílová platforma:** Single Page / Progressive Web Application (HTML5, Tailwind CSS, Vanilla JS / Alpine-compatible reactive state)  
> **Kontext:** Luxusní boutique resort na břehu řeky Lužnice v Jižních Čechách  
> **Lokalita & správa:** Resort Koloděje s.r.o., Koloděje nad Lužnicí, Týn nad Vltavou  

---

## 1. Architektonický přehled a koncepce systému

Rezervační systém Resortu Koloděje je navržen v souladu s filozofií **tichého luxusu (quiet luxury)** popsanou v `DESIGN.md`. Uživatelské rozhraní kombinuje teplou vizuální estetiku (`canvas-cream`, hluboká lesní zeleň `#1B4332`, terakotové akcenty) s vysoce responsivním, bezešvým klientským rezervačním enginem.

### 1.1 Klíčové architektonické vrstvy

```
+--------------------------------------------------------------------------+
|                       PREZENTAČNÍ VRSTVA (UI/UX)                         |
|  - Rychlá rezervační lišta (Booking Engine Bar) v hlavičce               |
|  - Hlavní interaktivní rezervační modál (5krokový průvodce)             |
|  - Plovoucí kalendář s výběrem termínů a časových slotů                  |
|  - Správce "Moje rezervace" (klientský portál pro správu a storno)       |
|  - Tiskový voucher a generátor QR kódů                                   |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
|                     REAKTIVNÍ STAVOVÝ ENGINE (STATE)                     |
|  - Stavový automat (FSM) s validací přechodů                             |
|  - Cenový kalkulační modul (live recalculation + city tax)               |
|  - Detektor konfliktů a kolizí termínů/slotů                             |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
|                     PERSISTENTNÍ VRSTVA (LOCAL STORAGE)                  |
|  - Úložiště 'resort_kolodeje_bookings' s verzováním schématu             |
|  - Předvyplněná mock data (obsazenost chatek, hotelu, bowlingu a sálu)   |
|  - CRUD operace: Create, Read (by code/email), Cancel                    |
+--------------------------------------------------------------------------+
```

---

## 2. Katalog ubytování, služeb a cenové parametry

Systém obsluhuje 6 distinktních typů pobytů a zážitků s odlišnými pravidly pro kalkulaci délky, kapacity a dostupnosti:

| Identifikátor | Název služby / ubytování | Typ rezervace | Základní cena | Kapacita | Jednotka | Poznámka k dostupnosti |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `cottage` | **Domky u řeky**<br>(Modrá, Žlutá, Zelená, Oranžová, Růžová) | Pobyt přes noc (Noční slot) | 2 850 Kč | 1–7 osob | / noc / chatka | V plném provozu celoročně |
| `hotel_deluxe` | **Hotelový pokoj Deluxe** | Předrezervace / Voucher 2027 | 1 950 Kč | 1–2 dospělí (+1 dítě) | / noc / pokoj | Otevření začátek 2027, garance ceny |
| `wellness_private`| **Privátní wellness balíček** | Časový blok (2 hodiny) | 1 490 Kč | 2–6 osob | / 2 hodiny | Otevření listopad 2026; vířivka, sauny, relax |
| `wellness_public` | **Veřejné wellness** | Časový blok (2 hodiny) | 390 Kč | 1–25 osob | / osoba / 2h | Otevření listopad 2026; bazén a sauny |
| `bowling` | **Bowling dráha 1 & 2** | Hodinový slot | 450 Kč | 1–8 osob / dráha | / hodina / dráha | Otevření listopad 2026; 2 profesionální dráhy |
| `hall_event` | **Společenský sál** | Celodenní / Individuální | Na poptávku (0 Kč v kalkulaci) | Až 400 osob | / akce | Poptávkový režim se specifikací cateringu |

### 2.1 Specifikace jednotlivých chatek (Domky u řeky)
Každá chata má své unikátní barevné téma, orientaci k Lužnici a foto-podklady:
1. **Modrá chata:** Rodinná chata u mola, terasa s výhledem na tok Lužnice. Asset: `assets/images/chata-modra.webp`
2. **Žlutá chata:** Prosluněná chata na jižní louce, klidová zóna. Asset: `assets/images/chata-zluta.webp`
3. **Zelená chata:** Skrytá mezi borovicemi, maximální soukromí. Asset: `assets/images/chata-zelena.webp`
4. **Oranžová chata:** V blízkosti dětského hřiště a mini zoo. Asset: `assets/images/chata-oranzova.webp`
5. **Růžová chata:** Romantická chata pro páry i rodiny, designový krb. Asset: `assets/images/chata-ruzova.webp`

---

## 3. Katalog zážitkových doplňků (Experience Add-ons)

Při rezervaci ubytování má host možnost personalizovat svůj pobyt výběrem prémiových doplňkových služeb:

| ID doplňku | Název zážitku | Cena (CZK) | Účtovací model | Aplikovatelnost | Popis pro hosta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `addon_breakfast_basket` | **Snídaňový koš z lokálních farem** | 320 Kč | Za den / pobyt | Chatky, Hotel | Čerstvý chléb, jihočeské máslo, sýry, vejce, domácí marmeláda a mošt |
| `addon_boat_rental` | **Půjčení pramice / lodičky** | 400 Kč | Jednorázově / 3 hod. | Všechny pobyty | Dřevěná pramice s vesly u soukromého mola na Lužnici |
| `addon_unlimited_wellness`| **Neomezený wellness pass** | 690 Kč | Za osobu / pobyt | Chatky, Hotel | Volný vstup do bazénu, vířivky a finské sauny po celou dobu pobytu |
| `addon_firewood` | **Balíček dříví na oheň a gril** | 250 Kč | Za balíček | Chatky | Suché březové dřevo, podpalovač, opékací vidlice a koření |
| `addon_dog_fee` | **Pobyt se čtyřnohým mazlíčkem**| 200 Kč | Za noc | Chatky | Miska, pamlsek a pelíšek pro psa připravený na chatě |
| `addon_bowling_hour` | **Zvýhodněná hodina bowlingu** | 350 Kč | Za hodinu | Všechny pobyty | 1 hodina hry na dráze v libovolném volném termínu (sleva 100 Kč) |

---

## 4. Matematický cenový model a kalkulační engine

Kalkulační engine provádí okamžitý přepočet celkové částky při jakékoliv změně parametrů (výběr služby, změna termínu, počet nocí, počet dospělých a dětí, volba doplňků).

### 4.1 Matematický vzorec

$$\text{Cena celkem} = \text{Základní cena služby} + \sum \text{Doplňkové služby} + \text{Místní poplatek z pobytu (City Tax)}$$

#### 1. Základní cena služby ($C_{\text{base}}$):
- **Pro ubytování (Chatka, Hotel Deluxe):**
  $$C_{\text{base}} = \text{Sazba za noc} \times N_{\text{nocí}}$$
- **Pro hodinové/blokové služby (Bowling, Wellness):**
  $$C_{\text{base}} = \begin{cases}
  \text{Sazba za hodinu} \times N_{\text{hodin}} & \text{(Bowling)} \\
  \text{Sazba za balíček} & \text{(Privátní wellness)} \\
  \text{Sazba za osobu} \times (\text{Dospělí} + \text{Děti}) & \text{(Veřejné wellness)}
  \end{cases}$$
- **Pro společenský sál:** $C_{\text{base}} = 0 \text{ Kč}$ *(orientační kalkulace – závazná cena je stanovena individuální nabídkou)*

#### 2. Doplňkové služby ($C_{\text{addons}}$):
$$\begin{aligned}
C_{\text{addons}} = &\, (\text{Snídaňový koš} \times N_{\text{nocí}} \times Q_{\text{breakfast}}) \\
& + (\text{Lodička} \times Q_{\text{boat}}) \\
& + (\text{Neomezený wellness} \times \text{Dospělí} \times Q_{\text{unl\_well}}) \\
& + (\text{Dříví} \times Q_{\text{firewood}}) \\
& + (\text{Pes} \times N_{\text{nocí}} \times Q_{\text{dog}}) \\
& + (\text{Bowling bonus} \times Q_{\text{bowling}})
\end{aligned}$$

#### 3. Místní poplatek z pobytu ($C_{\text{tax}}$ - City Tax):
Dle obecně závazné vyhlášky města Týn nad Vltavou / Koloděje nad Lužnicí činí místní poplatek z pobytu **35 Kč za každého dospělého hosta (od 18 let) a každou započatou noc**:
$$C_{\text{tax}} = \begin{cases}
35 \text{ Kč} \times \text{Dospělí} \times N_{\text{nocí}} & \text{pokud typ služby je } \texttt{cottage} \text{ nebo } \texttt{hotel\_deluxe} \\
0 \text{ Kč} & \text{pro denní návštěvy (Wellness, Bowling, Sál)}
\end{cases}$$

#### 4. Rozpad DPH (Tax breakdown):
- Ubytování a vstup do wellness: snížená sazba DPH **12 %**
- Bowling, zapůjčení vybavení a doplňkový prodej: základní sazba DPH **21 %**
- Sazba DPH je transparentně zobrazena v rekapitulaci voucheru.

---

## 5. Stavový automat rezervace (Finite State Machine)

Rezervační proces je řízen deterministickým konečným stavovým automatem (FSM), který zabraňuje nekonzistentním stavům a nedovoleným přechodům.

### 5.1 Diagram stavového automatu

```mermaid
stateDiagram-v2
    [*] --> IDLE : Načtení stránky / Zavřený modál
    IDLE --> STEP_SERVICE : Otevření modálu (CTA Rezervovat)
    
    state STEP_SERVICE {
        [*] --> SelectCategory
        SelectCategory --> UnitPicked : Výběr chaty / pokoje / slotu
    }
    
    STEP_SERVICE --> STEP_DATES : Validní výběr služby
    
    state STEP_DATES {
        [*] --> CalendarOpen
        CalendarOpen --> RangeSelected : Pobyt: Zvolen Check-in & Check-out
        CalendarOpen --> TimeSlotSelected : Bowling/Wellness: Zvolen Den & Hodina
        RangeSelected --> ConflictCheck : Ověření obsazenosti
        TimeSlotSelected --> ConflictCheck
        ConflictCheck --> DatesValidated : Termín je volný
        ConflictCheck --> DatesConflict : Termín je obsazen (Chyba)
        DatesConflict --> CalendarOpen : Nový výběr
    }
    
    STEP_DATES --> STEP_GUESTS_ADDONS : Termín schválen
    STEP_DATES --> STEP_SERVICE : Krok zpět
    
    state STEP_GUESTS_ADDONS {
        [*] --> ConfigureGuests
        ConfigureGuests --> ValidateCapacity : Kontrola max. osob (Chatka <= 7)
        ValidateCapacity --> SelectAddons : Výběr zážitkových balíčků
        SelectAddons --> PriceUpdated : Přepočet ceny v reálném čase
    }
    
    STEP_GUESTS_ADDONS --> STEP_GUEST_INFO : Kapacita v pořádku
    STEP_GUESTS_ADDONS --> STEP_DATES : Krok zpět
    
    state STEP_GUEST_INFO {
        [*] --> FillForm
        FillForm --> ValidateInputs : Jméno, Email, Telefon, Souhlas GDPR
        ValidateInputs --> FormInvalid : Chybný formát / prázdné pole
        ValidateInputs --> FormReady : Všechna pole validní
    }
    
    STEP_GUEST_INFO --> STEP_SUMMARY_CONFIRM : Formulář odeslán
    STEP_GUEST_INFO --> STEP_GUESTS_ADDONS : Krok zpět
    
    state STEP_SUMMARY_CONFIRM {
        [*] --> ReviewData
        ReviewData --> GenerateBooking : Potvrdit a vytvořit rezervaci
    }
    
    STEP_SUMMARY_CONFIRM --> STEP_SUCCESS_VOUCHER : Úspěšný zápis do LocalStorage
    STEP_SUMMARY_CONFIRM --> STEP_GUEST_INFO : Úprava údajů
    
    state STEP_SUCCESS_VOUCHER {
        [*] --> DisplayVoucher
        DisplayVoucher --> PrintAction : Tisk / Uložit PDF
        DisplayVoucher --> ViewInMyBookings : Přechod do správce
    }
    
    STEP_SUCCESS_VOUCHER --> IDLE : Zavřít modál
    
    state MY_BOOKINGS_MODAL {
        [*] --> FetchLocalStorage
        FetchLocalStorage --> ListBookings : Zobrazení historie
        ListBookings --> FilterByQuery : Hledání dle kódu / emailu
        ListBookings --> CancelBookingPrompt : Klik na 'Zrušit rezervaci'
        CancelBookingPrompt --> BookingCancelled : Uvolnění termínu v úložišti
        ListBookings --> RePrintVoucher : Opětovné zobrazení voucheru
    }
    
    IDLE --> MY_BOOKINGS_MODAL : Otevření "Moje rezervace"
    MY_BOOKINGS_MODAL --> IDLE : Zavřít správce
```

### 5.2 Definice stavů a podmínek (Guards)

| Stav | Popis stavu | Vstupní podmínka (Guard) | Akce při vstupu |
| :--- | :--- | :--- | :--- |
| `IDLE` | Modál je skrytý. | Uživatel klikne na „Rezervovat“ nebo vybere službu na webu. | Reset dočasného stavu formuláře nebo načtení výchozí služby. |
| `STEP_SERVICE` | Výběr kategorie a konkrétní jednotky. | Povolen vždy. | Načtení karet služeb, zobrazení cen a kapacit. |
| `STEP_DATES` | Kalendářní výběr termínu / slotu. | `service_id !== null` | Inicializace kalendáře pro zvolený měsíc, renderování obsazených dní z mock dat. |
| `STEP_GUESTS_ADDONS`| Volba počtu hostů a doplňků. | `check_in !== null && (is_single_slot ? slot !== null : check_out !== null)` | Nastavení výchozího počtu hostů (2 dospělí, 0 dětí). Přepočet celkové ceny. |
| `STEP_GUEST_INFO` | Kontaktní formulář zákazníka. | `guests.adults >= 1 && (adults + children <= max_capacity)` | Fokus na pole Jméno a Příjmení, aktivace validace polí. |
| `STEP_SUMMARY_CONFIRM`| Finální kontrola před odesláním. | `form.name.valid && form.email.valid && form.phone.valid && form.gdpr === true` | Zobrazení položkového rozpisu ceny, údajů hosta a storno podmínek. |
| `STEP_SUCCESS_VOUCHER`| Vygenerovaný voucher s QR kódem. | Zápis záznamu do `localStorage` proběhl bez chyby. | Vygenerování unikátního kódu `RK-2026-XXXX`, vykreslení SVG QR kódu, konfety / animace úspěchu. |
| `MY_BOOKINGS_MODAL`| Správce rezervací klienta. | Uživatel otevře „Moje rezervace“ v menu / patičce. | Načtení pole rezervací z `localStorage`, filtrace aktivních vs stornovaných. |

---

## 6. Schéma datového modelu (LocalStorage JSON Schema)

Veškerá data rezervací jsou uchovávána v `window.localStorage` pod klíčem `resort_kolodeje_bookings`.

### 6.1 TypeScript definice modelu

```typescript
export type ServiceType = 
  | 'cottage'           // Domky u řeky
  | 'hotel_deluxe'      // Hotelový pokoj Deluxe
  | 'wellness_private'  // Privátní wellness balíček 2h
  | 'wellness_public'   // Veřejné wellness 2h
  | 'bowling'           // Bowling dráha 1 & 2
  | 'hall_event';       // Společenský sál

export type CottageUnitId = 
  | 'chata_modra' 
  | 'chata_zluta' 
  | 'chata_zelena' 
  | 'chata_oranzova' 
  | 'chata_ruzova';

export type BookingStatus = 
  | 'CONFIRMED'   // Platná potvrzená rezervace
  | 'CANCELLED'   // Zrušená rezervace (uvolněný termín)
  | 'COMPLETED';  // Uplynulá rezervace (archiv)

export interface AddonSelection {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  pricingType: 'per_night' | 'per_stay' | 'per_person' | 'per_hour';
  totalPrice: number;
}

export interface GuestContact {
  fullName: string;
  email: string;
  phone: string;
  note?: string;
  gdprConsent: boolean;
  newsletterConsent?: boolean;
}

export interface PriceBreakdown {
  basePrice: number;
  currency: 'CZK';
  nightsCount: number;
  hoursCount?: number;
  addonsTotal: number;
  addonsList: AddonSelection[];
  cityTaxPerPersonPerNight: 35;
  cityTaxTotal: number;
  totalVat12: number;
  totalVat21: number;
  grandTotal: number;
}

export interface BookingRecord {
  id: string;                      // Unikátní kód, např. "RK-2026-8492"
  createdAt: string;               // ISO 8601 formát: "2026-10-16T10:15:30.000Z"
  updatedAt?: string;
  status: BookingStatus;
  serviceType: ServiceType;
  serviceTitle: string;            // Lidský název, např. "Domky u řeky – Modrá chata"
  unitId?: CottageUnitId | string; // Konkrétní chata ("chata_modra") nebo dráha ("draha_1")
  
  // Časové parametry
  startDate: string;               // ISO Date "2026-11-20"
  endDate: string;                 // ISO Date "2026-11-23" (u nočních pobytů)
  timeSlot?: string;               // Pro bowling/wellness: "14:00 - 16:00"
  nights: number;                  // Počet nocí (0 pro hodinové služby)
  
  // Počty osob
  guests: {
    adults: number;                // Min 1
    children: number;              // Min 0
    infants?: number;
    total: number;
  };

  // Finanční rozpad
  pricing: PriceBreakdown;

  // Údaje o zákazníkovi
  customer: GuestContact;

  // Technická metadata
  qrPayload: string;               // Zakódovaný řetězec pro QR kód (ověřovací URL nebo JSON)
  source: 'web_direct' | 'pre_seeded_mock';
}
```

---

## 7. Sada realistických Mock dat pro demonstraci

Při prvním spuštění systému se prověří existence klíče `resort_kolodeje_bookings` v `localStorage`. Pokud klíč neexistuje nebo je prázdný, systém se automaticky inicializuje následující sadou realistických dat demonstrujících obsazenost, kolizní stavy a historii:

```json
[
  {
    "id": "RK-2026-4192",
    "createdAt": "2026-10-10T14:22:00.000Z",
    "status": "CONFIRMED",
    "serviceType": "cottage",
    "serviceTitle": "Domky u řeky – Modrá chata",
    "unitId": "chata_modra",
    "startDate": "2026-10-23",
    "endDate": "2026-10-26",
    "nights": 3,
    "guests": { "adults": 4, "children": 2, "total": 6 },
    "pricing": {
      "basePrice": 8550,
      "currency": "CZK",
      "nightsCount": 3,
      "addonsTotal": 1710,
      "addonsList": [
        { "id": "addon_breakfast_basket", "name": "Snídaňový koš", "unitPrice": 320, "quantity": 3, "pricingType": "per_night", "totalPrice": 960 },
        { "id": "addon_firewood", "name": "Dříví na oheň", "unitPrice": 250, "quantity": 1, "pricingType": "per_stay", "totalPrice": 250 },
        { "id": "addon_dog_fee", "name": "Pes", "unitPrice": 200, "quantity": 2, "pricingType": "per_night", "totalPrice": 400 },
        { "id": "addon_boat_rental", "name": "Pramice", "unitPrice": 100, "quantity": 1, "pricingType": "per_stay", "totalPrice": 100 }
      ],
      "cityTaxPerPersonPerNight": 35,
      "cityTaxTotal": 420,
      "totalVat12": 1098.21,
      "totalVat21": 130.17,
      "grandTotal": 10680
    },
    "customer": {
      "fullName": "Ing. Martin Dvořák",
      "email": "dvorak.martin@seznam.cz",
      "phone": "+420 603 112 233",
      "note": "Příjezd cca v 17:00, prosíme připravit dětskou postýlku.",
      "gdprConsent": true
    },
    "qrPayload": "https://www.resortkolodeje.cz/booking-verify?code=RK-2026-4192",
    "source": "pre_seeded_mock"
  },
  {
    "id": "RK-2026-7821",
    "createdAt": "2026-10-12T09:15:00.000Z",
    "status": "CONFIRMED",
    "serviceType": "cottage",
    "serviceTitle": "Domky u řeky – Zelená chata",
    "unitId": "chata_zelena",
    "startDate": "2026-10-30",
    "endDate": "2026-11-02",
    "nights": 3,
    "guests": { "adults": 2, "children": 0, "total": 2 },
    "pricing": {
      "basePrice": 8550,
      "currency": "CZK",
      "nightsCount": 3,
      "addonsTotal": 1380,
      "addonsList": [
        { "id": "addon_unlimited_wellness", "name": "Neomezený wellness pass", "unitPrice": 690, "quantity": 2, "pricingType": "per_person", "totalPrice": 1380 }
      ],
      "cityTaxPerPersonPerNight": 35,
      "cityTaxTotal": 210,
      "totalVat12": 1086.43,
      "totalVat21": 0,
      "grandTotal": 10140
    },
    "customer": {
      "fullName": "Tereza Černá",
      "email": "tereza.cerna@gmail.com",
      "phone": "+420 777 889 900",
      "note": "Romantický víkend k výročí.",
      "gdprConsent": true
    },
    "qrPayload": "https://www.resortkolodeje.cz/booking-verify?code=RK-2026-7821",
    "source": "pre_seeded_mock"
  },
  {
    "id": "RK-2026-9014",
    "createdAt": "2026-10-14T11:40:00.000Z",
    "status": "CONFIRMED",
    "serviceType": "bowling",
    "serviceTitle": "Bowling – Dráha 1",
    "unitId": "draha_1",
    "startDate": "2026-11-14",
    "endDate": "2026-11-14",
    "timeSlot": "18:00 - 20:00",
    "nights": 0,
    "guests": { "adults": 6, "children": 0, "total": 6 },
    "pricing": {
      "basePrice": 900,
      "currency": "CZK",
      "nightsCount": 0,
      "hoursCount": 2,
      "addonsTotal": 0,
      "addonsList": [],
      "cityTaxPerPersonPerNight": 35,
      "cityTaxTotal": 0,
      "totalVat12": 0,
      "totalVat21": 156.20,
      "grandTotal": 900
    },
    "customer": {
      "fullName": "Karel Novotný",
      "email": "karel.novotny@post.cz",
      "phone": "+420 721 445 566",
      "note": "Firemní teambuilding, nachystat bowlingové boty velikosti 42-45.",
      "gdprConsent": true
    },
    "qrPayload": "https://www.resortkolodeje.cz/booking-verify?code=RK-2026-9014",
    "source": "pre_seeded_mock"
  },
  {
    "id": "RK-2026-3398",
    "createdAt": "2026-10-15T16:05:00.000Z",
    "status": "CONFIRMED",
    "serviceType": "wellness_private",
    "serviceTitle": "Privátní wellness balíček (2h)",
    "unitId": "wellness_suite_1",
    "startDate": "2026-11-21",
    "endDate": "2026-11-21",
    "timeSlot": "19:00 - 21:00",
    "nights": 0,
    "guests": { "adults": 2, "children": 0, "total": 2 },
    "pricing": {
      "basePrice": 1490,
      "currency": "CZK",
      "nightsCount": 0,
      "addonsTotal": 320,
      "addonsList": [
        { "id": "addon_breakfast_basket", "name": "Občerstvení do wellness (ovocná mísa & prosecco)", "unitPrice": 320, "quantity": 1, "pricingType": "per_stay", "totalPrice": 320 }
      ],
      "cityTaxPerPersonPerNight": 35,
      "cityTaxTotal": 0,
      "totalVat12": 159.64,
      "totalVat21": 55.54,
      "grandTotal": 1810
    },
    "customer": {
      "fullName": "Michaela Veselá",
      "email": "michaela.vesela@centrum.cz",
      "phone": "+420 608 998 877",
      "note": "Zajištěno hlídání dětí, těšíme se na saunu.",
      "gdprConsent": true
    },
    "qrPayload": "https://www.resortkolodeje.cz/booking-verify?code=RK-2026-3398",
    "source": "pre_seeded_mock"
  },
  {
    "id": "RK-2026-1002",
    "createdAt": "2026-10-05T08:00:00.000Z",
    "status": "CANCELLED",
    "serviceType": "cottage",
    "serviceTitle": "Domky u řeky – Oranžová chata",
    "unitId": "chata_oranzova",
    "startDate": "2026-10-17",
    "endDate": "2026-10-19",
    "nights": 2,
    "guests": { "adults": 2, "children": 1, "total": 3 },
    "pricing": {
      "basePrice": 5700,
      "currency": "CZK",
      "nightsCount": 2,
      "addonsTotal": 0,
      "addonsList": [],
      "cityTaxPerPersonPerNight": 35,
      "cityTaxTotal": 140,
      "totalVat12": 625.71,
      "totalVat21": 0,
      "grandTotal": 5840
    },
    "customer": {
      "fullName": "Petr Kučera",
      "email": "kucera.p@email.cz",
      "phone": "+420 732 100 200",
      "note": "Stornováno z důvodu nemoci.",
      "gdprConsent": true
    },
    "qrPayload": "https://www.resortkolodeje.cz/booking-verify?code=RK-2026-1002",
    "source": "pre_seeded_mock"
  }
]
```

---

## 8. Specifikace komponent rezervačního systému

### 8.1 Rychlá rezervační lišta (Booking Engine Bar)
Umístěna přímo pod Hero sekcí / fixní na mobilních zařízeních.
- **Segment 1:** Typ pobytu / služby (Dropdown: Domky u řeky, Hotel Deluxe, Wellness, Bowling, Sál).
- **Segment 2:** Termín (Příjezd – Odjezd) se zobrazením počtu nocí (např. „24. 10. – 27. 10. · 3 noci“).
- **Segment 3:** Hosté (souhrn, např. „2 dospělí, 1 dítě“).
- **CTA Tlačítko:** „Ověřit dostupnost a rezervovat“ – kliknutím otevře hlavní modál s předvybranými parametry.

### 8.2 Interaktivní vizuální kalendář & Slot Picker
- **Režim A (Datumové rozpětí - Ubytování):**
  - Měsíční zobrazení s navigací předchozí/následující měsíc.
  - Zákaz výběru minulých dat (`date < today`).
  - Vizuální rozlišení: Volný den (bílá/krémová), obsazený den (jemně šedá s přeškrtnutím / badge "Obsazeno"), vybraný příjezd (tmavě zelená `primary`), vybraný odjezd (tmavě zelená `primary`), dny mezi příjezdem a odjezdem (světle zelené podbarvení `pine-light`).
  - Dynamický výpočet a zobrazení počtu nocí přímo v hlavičce kalendáře.
  - Okamžitá kontrola, zda zvolený interval nekoliduje s existující rezervací pro vybranou jednotku (`cottageUnit`).
- **Režim B (Jednodenní sloty - Bowling & Wellness):**
  - Výběr konkrétního kalendářního dne.
  - Výběr dráhy / wellness zóny.
  - Mřížka časových slotů (např. 10:00, 11:00, 12:00, ..., 21:00).
  - Slot s existující rezervací se zobrazuje jako neaktivní s popiskem "Obsazeno".
  - Mezi privátními wellness balíčky je automaticky aplikována sanitační pauza 30 minut.

### 8.3 Počítadlo hostů a validační pravidla (Guest Counter)
- Přepínače pro **Dospělé (18+)** a **Děti (0–17)** s tlačítky `[-]` a `[+]`.
- Minimální počet dospělých: **1**.
- Maximální kapacita:
  - Domky u řeky: max. **7 osob** (dospělí + děti). Pokud uživatel dosáhne 7, tlačítko `+` se deaktivuje a zobrazí se upozornění „Dosažena maximální kapacita chatky (7 osob)“.
  - Hotel Deluxe: max. **2 dospělí + 1 dítě**.
  - Privátní wellness: max. **6 osob**.
  - Bowling dráha: max. **8 hráčů** na dráhu.
- Změna počtu dospělých okamžitě přepočítává hodnotu *City Tax* (35 Kč × dospělí × noci).

### 8.4 Kontaktní formulář zákazníka
- Formulářová pole:
  - **Celé jméno:** povinné, min. 3 znaky.
  - **E-mail:** povinný, standardní RFC 5322 regex.
  - **Telefon:** povinný, validace pro česká (+420...) i zahraniční čísla (min. 9 číslic).
  - **Poznámka / Zvláštní přání:** nepovinné, max. 500 znaků (požadavek na dětskou postýlku, čas příjezdu, dieta).
  - **Souhlas se zpracováním osobních údajů (GDPR):** povinný checkbox.
  - **Zasílání novinek a zvýhodněných nabídek resortu:** nepovinný checkbox.
- Okamžitá inline zpětná vazba (červený obrys + chybová hláška při nevalidním vstupu, zelená fajfka při úspěšné validaci).

### 8.5 Zobrazení potvrzení a tiskový voucher (Booking Voucher)
Po úspěšném dokončení rezervace se zobrazí elegantní potvrzovací obrazovka ve stylu luxusního boutique voucheru:
- **Hlavička voucheru:** Logo Resort Koloděje, adresa a kontakt na recepci (+420 724 289 129, ubytovani@kolodejenadluznici.cz).
- **Kód rezervace:** Výrazný prémiový kód ve formátu `RK-2026-XXXX`.
- **QR Kód:** Plně renderovaný vektorový QR kód pro rychlé načtení rezervace na recepci resortu.
- **Klíčové parametry:** Typ ubytování, termín příjezdu (Check-in od 15:00) a odjezdu (Check-out do 10:00), počet hostů, rozpis objednaných doplňků.
- **Finanční rekapitulace:** Cena ubytování, cena doplňků, místní poplatek, celková částka s DPH a poznámka o platbě (na recepci kartou/hotovostí nebo voucherem).
- **Akční tlačítka:**
  - 🖨️ **Vytisknout / Uložit jako PDF:** spouští `window.print()` s optimalizovaným CSS stylesheetem `@media print`.
  - 📋 **Kopírovat kód rezervace:** zkopíruje kód do schránky s vizuálním potvrzením.
  - 📂 **Přejít do mých rezervací:** otevře klientského správce.

### 8.6 Klientský správce "Moje rezervace" (My Bookings Modal)
Dostupný z horního navigačního menu nebo patičky webu:
- **Vyhledávání rezervace:** Vyhledávací lišta umožňující okamžité filtrování podle kódu rezervace (např. `RK-2026-4192`) nebo e-mailové adresy hosta.
- **Karty rezervací:** Zobrazení všech rezervací uložených v zařízení uživatele s barevným odlišením stavu:
  - 🟢 **Potvrzeno (Aktivní):** Možnost zobrazit voucher, vytisknout, nebo zrušit rezervaci.
  - 🔴 **Stornováno:** Indikace zrušeného termínu.
- **Workflow zrušení rezervace (Storno):**
  1. Host klikne na „Zrušit rezervaci“.
  2. Zobrazí se potvrzovací dialog s dotazem „Opravdu si přejete zrušit rezervaci termínu?“.
  3. Po potvrzení se stav rezervace v `localStorage` změní na `CANCELLED`.
  4. Termín/slot je v kalendáři okamžitě uvolněn pro nové zájemce.
  5. UI zobrazí notifikaci o úspěšném stornu.

---

## 9. Komplexní plán testování (QA Test Plan & Suites)

Tento plán pokrývá jednotkové testy, integrační scénáře, testy rozhraní a odolnosti pro kompletní ověření celého systému.

### Matice testovacích případů

| ID testu | Oblast | Testovací scénář | Očekávaný výsledek | Priorita |
| :--- | :--- | :--- | :--- | :--- |
| **TC-CALC-01** | Výpočet ceny | Rezervace chaty na 3 noci pro 2 dospělé bez doplňků | $3 \times 2850 = 8550 \text{ Kč} + 2 \times 3 \times 35 = 210 \text{ Kč}$ city tax $\to$ Celkem: **8 760 Kč**. | P0 (Kritická) |
| **TC-CALC-02** | Výpočet ceny | Rezervace chaty na 2 noci pro 4 dospělé + 2 děti + snídaňový koš + pes | Base: $2 \times 2850 = 5700 \text{ Kč}$, Doplňky: Koš ($2 \times 320 = 640 \text{ Kč}$) + Pes ($2 \times 200 = 400 \text{ Kč}$) = 1 040 Kč, City tax: $4 \text{ dospělí} \times 2 \times 35 = 280 \text{ Kč}$ (děti poplatek neplatí). Celkem: **7 020 Kč**. | P0 (Kritická) |
| **TC-CALC-03** | Výpočet ceny | Bowling na 2 hodiny pro 5 osob | $2 \times 450 = 900 \text{ Kč}$, City tax = 0 Kč. Celkem: **900 Kč**. | P0 (Kritická) |
| **TC-CALC-04** | Výpočet ceny | Veřejné wellness pro 2 dospělé a 1 dítě na 2h | $3 \times 390 = 1 170 \text{ Kč}$, City tax = 0 Kč. Celkem: **1 170 Kč**. | P1 (Vysoká) |
| **TC-CALC-05** | Výpočet ceny | Přidání a odebrání doplňků | Celková cena okamžitě reaktivně roste a klesá bez nutnosti znovunačtení stránky. | P1 (Vysoká) |
| **TC-DATE-01** | Kalendář | Výběr data v minulosti | Data před dnešním dnem jsou neaktivní (disabled) a nelze na ně kliknout. | P0 (Kritická) |
| **TC-DATE-02** | Kalendář | Pokus o check-out dříve než check-in | Systém automaticky nastaví minimální check-out na den následující po check-in (`check_out >= check_in + 1`). | P0 (Kritická) |
| **TC-DATE-03** | Kalendář | Detekce konfliktu u obsazené chaty | Termín 23.–26. 10. u Modré chaty je v kalendáři označen jako obsazený. Pokus o výběr tohoto intervalu vrátí chybu kolize. | P0 (Kritická) |
| **TC-DATE-04** | Kalendář | Rezervace jiné volné chaty ve stejném termínu | Žlutá chata je 23.–26. 10. volná a lze ji bez problému zarezervovat. | P0 (Kritická) |
| **TC-SLOT-01** | Sloty | Obsazený časový slot bowlingu | Dráha 1 dne 14. 11. v 18:00–20:00 je v mřížce deaktivována s visačkou „Obsazeno“. Dráha 2 ve stejný čas je volná. | P1 (Vysoká) |
| **TC-GUEST-01** | Kapacita | Překročení kapacity chaty (7 osob) | Po dosažení 7 osob (např. 5 dospělých + 2 děti) se tlačítko `+` zakáže a zobrazí se varování. | P1 (Vysoká) |
| **TC-GUEST-02** | Kapacita | Nulový počet dospělých | Tlačítko `-` u dospělých se zablokuje při hodnotě 1. Nelze odeslat rezervaci bez dospělé osoby. | P0 (Kritická) |
| **TC-FORM-01** | Formulář | Nevalidní e-mail | Zadání `jan.novak` bez domény zobrazí validační chybu a zabrání přechodu k potvrzení. | P1 (Vysoká) |
| **TC-FORM-02** | Formulář | Nevalidní telefonní číslo | Zadání příliš krátkého čísla (např. `123`) zobrazí chybové hlášení. | P1 (Vysoká) |
| **TC-FORM-03** | Formulář | Absence souhlasu s GDPR | Bez zaškrtnutí povinného souhlasu s GDPR je tlačítko „Dokončit rezervaci“ neaktivní nebo vyvolá upozornění. | P0 (Kritická) |
| **TC-STOR-01** | Úložiště | Zápis rezervace do LocalStorage | Po odeslání se v `localStorage` vytvoří nový validní JSON objekt s vygenerovaným kódem `RK-2026-XXXX`. | P0 (Kritická) |
| **TC-STOR-02** | Úložiště | Perzistence po obnovení stránky (F5) | Po obnovení prohlížeče je nově vytvořená rezervace nalezitelná v sekci „Moje rezervace“. | P0 (Kritická) |
| **TC-STOR-03** | Úložiště | Storno rezervace | Po kliknutí na „Zrušit rezervaci“ se status změní na `CANCELLED` a termín v kalendáři se okamžitě uvolní. | P0 (Kritická) |
| **TC-STOR-04** | Úložiště | Vyhledání podle e-mailu | Zákazník zadá svůj e-mail a vidí pouze své relevantní rezervace. | P1 (Vysoká) |
| **TC-VOUCH-01**| Voucher | Generování QR kódu | Voucher obsahuje validní čitelný SVG QR kód obsahující ověřovací odkaz s kódem rezervace. | P1 (Vysoká) |
| **TC-VOUCH-02**| Tisk | Tiskový režim (`@media print`) | Tiskový náhled zobrazí čistý voucher bez navigační lišty webu, pozadí a postranních ovládacích prvků. | P2 (Střední) |
| **TC-A11Y-01** | Přístupnost | Ovládání klávesnicí (Esc, Tab) | Modál lze zavřít klávesou Escape; fokus je uvnitř modálu uzamčen (focus trap). | P2 (Střední) |
| **TC-RESP-01** | Responsivita | Mobilní rozhraní (375px) | Kalendář i modál se správně přizpůsobí displeji mobilu bez horizontálního přetečení obrazovky. | P0 (Kritická) |

---

## 10. Implementační rozhraní a kontrolní checklist pro Frontend tým

Při kódování a napojování do `code.html` a JavaScriptu je nutné dodržet následující body:

1. **State Engine singleton:** Vytvořit objekt `window.ResortBookingEngine`, který drží aktuální stav konfigurátoru:
   ```javascript
   const BookingState = {
     currentStep: 1, // 1: Service, 2: Dates, 3: Guests & Addons, 4: Info, 5: Voucher
     selectedService: 'cottage',
     selectedUnit: 'chata_modra',
     startDate: null,
     endDate: null,
     timeSlot: null,
     adults: 2,
     children: 0,
     selectedAddons: {},
     customer: { fullName: '', email: '', phone: '', note: '', gdpr: false },
     currentVoucher: null
   };
   ```
2. **Knihovna QR kódů:** Použít lehký vanilkový generátor QR kódů (např. QRCode.js nebo vygenerované inline SVG) bez těžkých externích závislostí.
3. **Přednaplnění LocalStorage:** Při inicializaci zkontrolovat:
   ```javascript
   if (!localStorage.getItem('resort_kolodeje_bookings')) {
     localStorage.setItem('resort_kolodeje_bookings', JSON.stringify(DEFAULT_MOCK_BOOKINGS));
   }
   ```
4. **Respektování vizuálního stylu `DESIGN.md`:**
   - Fonty: `Noto Serif` pro nadpisy, `Plus Jakarta Sans` pro text a formuláře.
   - Barvy: Tmavě zelená `#012d1d` a `#1b4332`, slonovinové pozadí `#FBF9F5`, terakotové badge `#A8583B`.
   - Zaoblení: `rounded-2xl` a `rounded-3xl` pro karty a modály, `rounded-full` pro tlačítka a počítadla.

---

## 11. Závěr a předání

Tato specifikace a testovací plán pokrývá 100 % požadavků zadání pro rezervační systém Resortu Koloděje:
- ✅ Všech 6 pobytových a zážitkových kategorií
- ✅ Interaktivní vizuální kalendář s detekcí kolizí a časovými sloty
- ✅ Validovaný výběr počtu dospělých a dětí s kapacitními limity
- ✅ 6 zážitkových doplňků s přesnými výpočtovými modely
- ✅ Okamžitý dynamický přepočet včetně zákonného poplatku 35 Kč/noc/dospělý
- ✅ Kompletní klientský správce „Moje rezervace“ s možností storna
- ✅ Tiskový voucher s unikátním kódem `RK-2026-XXXX` a QR kódem
- ✅ Plná sada testovacích případů a mock data připravená k integraci

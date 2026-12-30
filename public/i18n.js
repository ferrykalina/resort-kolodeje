// Statické texty (cs) jsou přímo v index.html u atributů data-t / data-ta.
// Zde jsou české texty vytvářené skriptem a kompletní překlady en + de.
window.I18N = {
  cs: {
    'c.modra': 'Modrý', 'c.zelena': 'Zelený', 'c.zluta': 'Žlutý', 'c.oranzova': 'Oranžový', 'c.ruzova': 'Růžový',
    cottageName: '{c} domek', taken: 'obsazeno',
    kitchen: 'Kuchyň', bedroom: 'Ložnice', living: 'Obývací pokoj', terrace: 'Terasa',
    hintStart: 'Vyberte den příjezdu.', hintEnd: 'Teď vyberte den odjezdu.', hintBlocked: 'Ten pobyt by zasahoval do obsazených dnů. Vyberte jiný odjezd.',
    range: '{a} až {b}, {n}', night1: '1 noc', night2: '{n} noci', night5: '{n} nocí',
    pStay: 'Domek, {n}', pTax: 'Poplatek z pobytu', pSum: 'Celkem', pNote: 'Orientační cena. Konečnou vám potvrdíme spolu s termínem.',
    foundN: 'Volné domky: {list}.', foundNone: 'V tomto termínu je všechno obsazené. Zkuste jiné dny.', badRange: 'Zkontrolujte termín: příjezd nejdřív dnes, odjezd po příjezdu a nejvýš 30 nocí.',
    calFail: 'Obsazenost se nepodařilo načíst. Poptávku můžete poslat i tak, nebo zavolejte na +420 724 289 129.',
    needDates: 'Nejdřív vyberte v kalendáři příjezd a odjezd.', required: 'Vyplňte prosím', badEmail: 'Zkontrolujte e-mail', badPhone: 'Zkontrolujte telefon', tooMany: 'Domek je nejvýš pro 7 osob.',
    fail: 'Něco se nepovedlo. Zkuste to znovu, nebo zavolejte na +420 724 289 129.', occupied: 'Tento termín mezitím někdo obsadil. Vyberte prosím jiný.',
    sending: 'Odesílám…', doneH: 'Poptávku máme', doneP: 'Termín ještě není závazný. Ověříme ho a ozveme se vám na {mail}.', doneCode: 'Váš kód: {code}', another: 'Poslat další poptávku',
    inqOk: 'Děkujeme, zpráva dorazila. Ozveme se vám.',
    notFound: 'Poptávku s tímto kódem a e-mailem jsme nenašli.', status: 'Stav: {s}', cancel: 'Zrušit poptávku', cancelSure: 'Opravdu zrušit?', cancelled: 'Poptávka je zrušená.',
    stWait: 'čeká na potvrzení', stOk: 'potvrzeno', stNo: 'zrušeno',
    gAll: 'Vše', gCot: 'Domky', gArea: 'Areál', gNew: 'Připravujeme', vizCap: 'vizualizace',
    'g.hero-reka': 'Molo na Lužnici', 'g.domky': 'Domky z ptačí perspektivy', 'g.chatky-terasa': 'Terasa domku', 'g.chatky-obyvaci-prostor': 'Obývací pokoj', 'g.chatky-loznice': 'Ložnice v podkroví', 'g.chatky-kuchyne': 'Kuchyň',
    'g.chata-ruzova': 'Růžový domek', 'g.obcerstveni-vecer-foto': 'Večer u občerstvení', 'g.obcerstveni-bar-foto': 'Bar U Zvířátek', 'g.obcerstveni-interier-foto': 'Uvnitř U Zvířátek', 'g.obcerstveni-posezeni-foto': 'Setkání u občerstvení', 'g.pujcovna': 'Loď na řece', 'g.mini-zoo-kozy-slepice': 'Kozy v mini zoo', 'g.detske-hriste': 'Dětské hřiště',
    'g.wellness-prostor-foto-2': 'Vířivka během příprav', 'g.wellness-vizualizace': 'Vířivka a sauny', 'g.odpocivarna-vizualizace-1': 'Odpočívárna', 'g.bowling-vizualizace': 'Bowling', 'g.sal-prostor-dnes': 'Sál během příprav', 'g.hotel-exterier-foto': 'Budova hotelu dnes'
  },
  en: {
    // skript
    'c.modra': 'Blue', 'c.zelena': 'Green', 'c.zluta': 'Yellow', 'c.oranzova': 'Orange', 'c.ruzova': 'Pink',
    cottageName: '{c} cottage', taken: 'booked',
    kitchen: 'Kitchen', bedroom: 'Bedroom', living: 'Living room', terrace: 'Terrace',
    hintStart: 'Choose your arrival date.', hintEnd: 'Now choose your departure date.', hintBlocked: 'That stay would overlap with days already booked. Please choose another departure date.',
    range: '{a} to {b}, {n}', night1: '1 night', night2: '{n} nights', night5: '{n} nights',
    pStay: 'Cottage, {n}', pTax: 'Tourist tax', pSum: 'Total', pNote: 'This is a guide price. We’ll confirm the final price along with your dates.',
    foundN: 'Cottages available: {list}.', foundNone: 'Everything is booked for these dates. Please try different ones.', badRange: 'Please check your dates: arrive today or later, leave after you arrive, 30 nights at most.',
    calFail: 'We couldn’t load the availability. You can still send an enquiry, or call us on +420 724 289 129.',
    needDates: 'Please choose your arrival and departure in the calendar first.', required: 'Please fill this in', badEmail: 'Please check your email', badPhone: 'Please check your phone number', tooMany: 'A cottage sleeps up to 7 people.',
    fail: 'Something went wrong. Please try again, or call us on +420 724 289 129.', occupied: 'Someone has just booked these dates. Please choose different ones.',
    sending: 'Sending…', doneH: 'We have your enquiry', doneP: 'Your dates aren’t confirmed yet. We’ll check them and get back to you at {mail}.', doneCode: 'Your code: {code}', another: 'Send another enquiry',
    inqOk: 'Thank you, your message has arrived. We’ll be in touch.',
    notFound: 'We couldn’t find an enquiry with this code and email.', status: 'Status: {s}', cancel: 'Cancel enquiry', cancelSure: 'Really cancel?', cancelled: 'Your enquiry has been cancelled.',
    stWait: 'awaiting confirmation', stOk: 'confirmed', stNo: 'cancelled',
    gAll: 'All', gCot: 'Cottages', gArea: 'Grounds', gNew: 'Coming soon', vizCap: 'visualisation',
    'g.hero-reka': 'Jetty on the Lužnice', 'g.domky': 'The cottages from above', 'g.chatky-terasa': 'Cottage terrace', 'g.chatky-obyvaci-prostor': 'Living room', 'g.chatky-loznice': 'Attic bedroom', 'g.chatky-kuchyne': 'Kitchen',
    'g.chata-ruzova': 'Pink cottage', 'g.obcerstveni-vecer-foto': 'Evening at the snack bar', 'g.obcerstveni-bar-foto': 'The bar at U Zvířátek', 'g.obcerstveni-interier-foto': 'Inside U Zvířátek', 'g.obcerstveni-posezeni-foto': 'Get-together at the snack bar', 'g.pujcovna': 'Boat on the river', 'g.mini-zoo-kozy-slepice': 'Goats in the mini zoo', 'g.detske-hriste': 'Playground',
    'g.wellness-prostor-foto-2': 'Hot tub, work in progress', 'g.wellness-vizualizace': 'Hot tub and saunas', 'g.odpocivarna-vizualizace-1': 'Relaxation room', 'g.bowling-vizualizace': 'Bowling', 'g.sal-prostor-dnes': 'Hall, work in progress', 'g.hotel-exterier-foto': 'The hotel building today',
    // hlavička a úvod
    skip: 'Skip to booking', demo: 'Website preview: availability is sample data and enquiries aren’t sent anywhere.', menu: 'Menu',
    navCottages: 'Cottages', navArea: 'Grounds', navWellness: 'Wellness', navEvents: 'Bowling & hall', navGallery: 'Photos', navContact: 'Contact', book: 'Book',
    altHero: 'Boat, paddleboard and pedalo by the jetty on the River Lužnice', h1: 'Where time stands still', lead: 'Five colourful cottages right by the River Lužnice in South Bohemia. Each sleeps up to seven.',
    arrival: 'Arrival', departure: 'Departure', guests: 'Guests', find: 'Find a free cottage',
    // domky a poptávka
    cotH: 'Pick your colour', cotP: 'The cottages are open. The calendar shows which days are booked, and we’ll confirm your dates by phone or email.', cottage: 'Cottage',
    f1h: 'Sleeps up to 7', f1: 'Two bedrooms for 5 people, extra beds for up to 2 and a cot', f2h: 'Your own kitchen', f2: 'Fully equipped, with a hob and fridge',
    f3h: 'Wood-burning stove', f3: 'Living room with a sofa and TV, air conditioning', f4h: 'Terrace and parking', f4: 'Seating for barbecues, space for a car and caravan by the cottage',
    prevM: 'Previous month', nextM: 'Next month', pickDates: 'When are you coming?',
    adults: 'Adults', children: 'Children', first: 'First name', last: 'Surname', email: 'Email', phone: 'Phone', note: 'Note (optional)', pet: 'We’re bringing a dog',
    sendBook: 'Send a no-obligation enquiry', privacy: 'We’ll only use your details to deal with your enquiry.',
    lookH: 'Already sent an enquiry? Check its status', code: 'Enquiry code', check: 'Show',
    // areál
    areaH: 'Around the resort', areaP: 'Everything is just a few steps from the cottages.',
    a1h: 'U Zvířátek snack bar', a1: 'Covered terrace and outdoor seating. Please call to check opening hours.', a2h: 'Jetty and hire', a2: 'Equipment for water and land, subject to availability.',
    a3h: 'Mini zoo', a3: 'Goats and hens that children love.', a4h: 'Playground', a4: 'Swings, a slide and climbing frames.', a5h: 'Sports court', a5: 'Fenced and multi-purpose.', a6h: 'Self-service bar', a6: 'Seating under parasols.',
    // wellness, sál, bowling, hotel
    altPool: 'Visualisation of the heated pool', wH: 'Wellness for guests and locals alike', wP: 'A heated pool, a hot tub for up to six, Finnish, steam and infrared saunas, and a relaxation room.', wS: 'Coming soon. Call us and we’ll tell you the opening date.', ask: 'Ask us', viz: 'Visualisation',
    sH: 'people fit in our function hall', sP: 'Weddings, celebrations, company parties and concerts. A stage with a projector, a sound system, two bars and accommodation on the same site.', askHall: 'Enquire about dates',
    bH: 'Bowling', bP: 'Two lanes, its own bar, comfortable seating and a big TV for watching matches.', bS: 'Coming soon.',
    hH: 'Hotel and restaurant', hP: 'New rooms on the same site as the wellness area and bowling.', hS: 'We plan to open in early 2027.',
    // výlety a fotky
    tH: 'Days out from your cottage', t1h: 'Koloděje nad Lužnicí Château', t1: 'A Baroque château right in the village.', t2h: 'Týn nad Vltavou', t2: 'A historic town near where the Lužnice meets the Vltava.', t3h: 'Židova strouha', t3: 'The rocky valley of a stream that flows into the Lužnice.',
    gFilter: 'Filter photos', gH: 'Take a look around', prevP: 'Previous', nextP: 'Next', close: 'Close',
    // kontakt
    kH: 'Call or write to us', map: 'Get directions on Mapy.cz', ech: 'The cottages on e-chalupy.cz',
    about: 'What are you interested in?', oWed: 'Wedding', oCorp: 'Company event', oHall: 'Function hall', oWell: 'Wellness', oBowl: 'Bowling', oHotel: 'Hotel', oRent: 'Equipment hire', oElse: 'Something else',
    name: 'Full name', when: 'Date (optional)', count: 'Number of people (optional)', msg: 'Message', send: 'Send message'
  },
  de: {
    // skript
    'c.modra': 'Blaues', 'c.zelena': 'Grünes', 'c.zluta': 'Gelbes', 'c.oranzova': 'Oranges', 'c.ruzova': 'Rosa',
    cottageName: '{c} Haus', taken: 'belegt',
    kitchen: 'Küche', bedroom: 'Schlafzimmer', living: 'Wohnzimmer', terrace: 'Terrasse',
    hintStart: 'Wählen Sie den Anreisetag.', hintEnd: 'Wählen Sie nun den Abreisetag.', hintBlocked: 'Dieser Aufenthalt würde sich mit belegten Tagen überschneiden. Bitte wählen Sie eine andere Abreise.',
    range: '{a} bis {b}, {n}', night1: '1 Nacht', night2: '{n} Nächte', night5: '{n} Nächte',
    pStay: 'Haus, {n}', pTax: 'Kurtaxe', pSum: 'Gesamt', pNote: 'Unverbindlicher Richtpreis. Den endgültigen Preis bestätigen wir Ihnen zusammen mit dem Termin.',
    foundN: 'Noch frei: {list} Haus.', foundNone: 'In diesem Zeitraum ist alles belegt. Bitte versuchen Sie andere Tage.', badRange: 'Bitte prüfen Sie den Termin: Anreise ab heute, Abreise danach, höchstens 30 Nächte.',
    calFail: 'Die Belegung konnte nicht geladen werden. Sie können trotzdem eine Anfrage senden oder uns anrufen: +420 724 289 129.',
    needDates: 'Bitte wählen Sie zuerst An- und Abreise im Kalender.', required: 'Bitte ausfüllen', badEmail: 'Bitte E-Mail prüfen', badPhone: 'Bitte Telefonnummer prüfen', tooMany: 'Ein Haus bietet Platz für höchstens 7 Personen.',
    fail: 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an: +420 724 289 129.', occupied: 'Dieser Termin wurde inzwischen vergeben. Bitte wählen Sie einen anderen.',
    sending: 'Wird gesendet…', doneH: 'Ihre Anfrage ist da', doneP: 'Der Termin ist noch nicht verbindlich. Wir prüfen ihn und melden uns bei Ihnen unter {mail}.', doneCode: 'Ihr Code: {code}', another: 'Weitere Anfrage senden',
    inqOk: 'Vielen Dank, Ihre Nachricht ist angekommen. Wir melden uns bei Ihnen.',
    notFound: 'Zu diesem Code und dieser E-Mail haben wir keine Anfrage gefunden.', status: 'Status: {s}', cancel: 'Anfrage stornieren', cancelSure: 'Wirklich stornieren?', cancelled: 'Ihre Anfrage ist storniert.',
    stWait: 'wartet auf Bestätigung', stOk: 'bestätigt', stNo: 'storniert',
    gAll: 'Alle', gCot: 'Häuser', gArea: 'Anlage', gNew: 'In Vorbereitung', vizCap: 'Visualisierung',
    'g.hero-reka': 'Steg an der Lužnice', 'g.domky': 'Die Häuser von oben', 'g.chatky-terasa': 'Terrasse am Haus', 'g.chatky-obyvaci-prostor': 'Wohnzimmer', 'g.chatky-loznice': 'Schlafzimmer unterm Dach', 'g.chatky-kuchyne': 'Küche',
    'g.chata-ruzova': 'Rosa Haus', 'g.obcerstveni-vecer-foto': 'Abend am Imbiss', 'g.obcerstveni-bar-foto': 'Die Bar im U Zvířátek', 'g.obcerstveni-interier-foto': 'Drinnen im U Zvířátek', 'g.obcerstveni-posezeni-foto': 'Treffen am Imbiss', 'g.pujcovna': 'Boot auf dem Fluss', 'g.mini-zoo-kozy-slepice': 'Ziegen im Mini-Zoo', 'g.detske-hriste': 'Spielplatz',
    'g.wellness-prostor-foto-2': 'Whirlpool im Aufbau', 'g.wellness-vizualizace': 'Whirlpool und Saunen', 'g.odpocivarna-vizualizace-1': 'Ruheraum', 'g.bowling-vizualizace': 'Bowling', 'g.sal-prostor-dnes': 'Saal im Umbau', 'g.hotel-exterier-foto': 'Das Hotelgebäude heute',
    // hlavička a úvod
    skip: 'Zur Buchung springen', demo: 'Vorschau der Website: Die Belegung ist nur ein Beispiel, Anfragen werden nicht versendet.', menu: 'Menü',
    navCottages: 'Häuser', navArea: 'Anlage', navWellness: 'Wellness', navEvents: 'Bowling & Saal', navGallery: 'Fotos', navContact: 'Kontakt', book: 'Buchen',
    altHero: 'Boot, Paddleboard und Tretboot am Steg an der Lužnice', h1: 'Hier bleibt die Zeit stehen', lead: 'Fünf bunte Ferienhäuser direkt an der Lužnice in Südböhmen. Jedes für bis zu sieben Personen.',
    arrival: 'Anreise', departure: 'Abreise', guests: 'Gäste', find: 'Freies Haus finden',
    // domky a poptávka
    cotH: 'Wählen Sie Ihre Farbe', cotP: 'Die Häuser sind geöffnet. Belegte Tage sehen Sie im Kalender, den Termin bestätigen wir Ihnen dann telefonisch oder per E-Mail.', cottage: 'Haus',
    f1h: 'Bis zu 7 Personen', f1: 'Zwei Schlafzimmer für 5 Personen, Zustellbetten für bis zu 2 und ein Kinderbett', f2h: 'Eigene Küche', f2: 'Voll ausgestattet, mit Kochfeld und Kühlschrank',
    f3h: 'Kaminofen', f3: 'Wohnzimmer mit Sofa und Fernseher, Klimaanlage', f4h: 'Terrasse und Parkplatz', f4: 'Sitzplatz zum Grillen, Platz für Auto und Wohnwagen am Haus',
    prevM: 'Voriger Monat', nextM: 'Nächster Monat', pickDates: 'Wann kommen Sie?',
    adults: 'Erwachsene', children: 'Kinder', first: 'Vorname', last: 'Nachname', email: 'E-Mail', phone: 'Telefon', note: 'Anmerkung (optional)', pet: 'Wir kommen mit Hund',
    sendBook: 'Unverbindlich anfragen', privacy: 'Wir verwenden Ihre Angaben nur, um Ihre Anfrage zu bearbeiten.',
    lookH: 'Schon angefragt? Hier sehen Sie den Stand', code: 'Anfragecode', check: 'Anzeigen',
    // areál
    areaH: 'Was Sie im Resort finden', areaP: 'Alles ist nur ein paar Schritte von den Häusern entfernt.',
    a1h: 'Imbiss U Zvířátek', a1: 'Überdachte Terrasse und Plätze im Freien. Die Öffnungszeiten erfragen Sie bitte telefonisch.', a2h: 'Steg und Verleih', a2: 'Ausrüstung für Wasser und Land, je nach Verfügbarkeit.',
    a3h: 'Mini-Zoo', a3: 'Ziegen und Hühner, die Kinder gernhaben.', a4h: 'Spielplatz', a4: 'Schaukeln, Rutsche und Klettergerüste.', a5h: 'Sportplatz', a5: 'Eingezäunt und vielseitig nutzbar.', a6h: 'Selbstbedienungsbar', a6: 'Sitzplätze unter Sonnenschirmen.',
    // wellness, sál, bowling, hotel
    altPool: 'Visualisierung des beheizten Pools', wH: 'Wellness für Gäste und Leute aus der Umgebung', wP: 'Beheizter Pool, Whirlpool für bis zu sechs Personen, finnische Sauna, Dampf- und Infrarotsauna sowie ein Ruheraum.', wS: 'In Vorbereitung. Den Eröffnungstermin nennen wir Ihnen gern am Telefon.', ask: 'Nachfragen', viz: 'Visualisierung',
    sH: 'Personen finden im Festsaal Platz', sP: 'Hochzeiten, Feiern, Firmenfeste und Konzerte. Bühne mit Projektor, Tonanlage, zwei Bars und Unterkunft auf demselben Gelände.', askHall: 'Saaltermin anfragen',
    bH: 'Bowling', bP: 'Zwei Bahnen, eigene Bar, bequeme Sitzplätze und ein großer Fernseher für Sportübertragungen.', bS: 'In Vorbereitung.',
    hH: 'Hotel und Restaurant', hP: 'Neue Zimmer auf demselben Gelände wie Wellness und Bowling.', hS: 'Die Eröffnung planen wir für Anfang 2027.',
    // výlety a fotky
    tH: 'Ausflüge vom Haus aus', t1h: 'Schloss Koloděje nad Lužnicí', t1: 'Barockschloss direkt im Ort.', t2h: 'Týn nad Vltavou', t2: 'Historische Stadt nahe der Mündung der Lužnice in die Moldau.', t3h: 'Židova strouha', t3: 'Felsiges Tal eines Bachs, der in die Lužnice mündet.',
    gFilter: 'Fotos filtern', gH: 'Schauen Sie sich um', prevP: 'Zurück', nextP: 'Weiter', close: 'Schließen',
    // kontakt
    kH: 'Rufen Sie an oder schreiben Sie uns', map: 'Route in Mapy.cz öffnen', ech: 'Die Häuser auf e-chalupy.cz',
    about: 'Wofür interessieren Sie sich?', oWed: 'Hochzeit', oCorp: 'Firmenfeier', oHall: 'Festsaal', oWell: 'Wellness', oBowl: 'Bowling', oHotel: 'Hotel', oRent: 'Verleih', oElse: 'Etwas anderes',
    name: 'Vor- und Nachname', when: 'Termin (optional)', count: 'Personenzahl (optional)', msg: 'Nachricht', send: 'Nachricht senden'
  }
};

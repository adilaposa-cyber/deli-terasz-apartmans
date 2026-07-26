import type { Language } from "./translations"

export interface FaqItem {
  q: Record<Language, string>
  a: Record<Language, string>
}

// Gyakori kérdések 4 nyelven. A magyar változatnak egyeznie kell az
// app/gyik/layout.tsx FAQ-sémájával (a Google így tudja kiemelt találatként mutatni).
export const FAQ_ITEMS: FaqItem[] = [
  {
    q: {
      hu: "Mikor lehet bejelentkezni és kijelentkezni?",
      en: "What are the check-in and check-out times?",
      de: "Wann sind Check-in und Check-out?",
      nl: "Wat zijn de in- en uitchecktijden?",
    },
    a: {
      hu: "A bejelentkezés 15:00 órától lehetséges, a kijelentkezés 10:00 óráig tart. Önálló bejelentkezés (self check-in) működik kulcsszéffel, így bármikor megérkezhet — a kódot a foglalás visszaigazolásában küldjük el.",
      en: "Check-in is from 15:00, check-out is until 10:00. Self check-in works with a key safe, so you can arrive at any time — we send the code in your booking confirmation.",
      de: "Check-in ab 15:00 Uhr, Check-out bis 10:00 Uhr. Der Selbst-Check-in erfolgt über einen Schlüsselsafe, Sie können also jederzeit ankommen — den Code senden wir mit der Buchungsbestätigung.",
      nl: "Inchecken vanaf 15:00 uur, uitchecken tot 10:00 uur. Zelf inchecken gaat via een sleutelkluis, dus u kunt op elk moment aankomen — de code sturen we met uw boekingsbevestiging.",
    },
  },
  {
    q: {
      hu: "Van ingyenes parkolás?",
      en: "Is there free parking?",
      de: "Gibt es kostenlose Parkplätze?",
      nl: "Is er gratis parkeergelegenheid?",
    },
    a: {
      hu: "Igen, minden apartmanhoz ingyenes, saját parkolóhely tartozik közvetlenül az épület előtt. Nem kell előre foglalni, és nem kerül semmibe.",
      en: "Yes, each apartment has its own free parking space right in front of the building. No reservation needed and no extra cost.",
      de: "Ja, zu jedem Apartment gehört ein eigener kostenloser Parkplatz direkt vor dem Gebäude. Keine Reservierung nötig, keine Zusatzkosten.",
      nl: "Ja, bij elk appartement hoort een eigen gratis parkeerplaats direct voor het gebouw. Reserveren is niet nodig en het kost niets extra.",
    },
  },
  {
    q: {
      hu: "Mennyi az idegenforgalmi adó (IFA)?",
      en: "How much is the tourist tax?",
      de: "Wie hoch ist die Kurtaxe?",
      nl: "Hoeveel bedraagt de toeristenbelasting?",
    },
    a: {
      hu: "Az idegenforgalmi adó 450 Ft fő/éjszaka, vagy 1,5 EUR fő/éjszaka. A 18 év alattiaknak ingyenes. Az IFA nem része a szállásdíjnak, a helyszínen fizetendő.",
      en: "The tourist tax is 450 HUF per person per night, or 1.5 EUR per person per night. Free for guests under 18. It is not included in the room rate and is paid on site.",
      de: "Die Kurtaxe beträgt 450 HUF pro Person und Nacht bzw. 1,5 EUR pro Person und Nacht. Für Gäste unter 18 Jahren kostenlos. Sie ist nicht im Übernachtungspreis enthalten und wird vor Ort bezahlt.",
      nl: "De toeristenbelasting bedraagt 450 HUF per persoon per nacht, of 1,5 EUR per persoon per nacht. Gratis voor gasten onder de 18. Niet inbegrepen in de kamerprijs, ter plaatse te betalen.",
    },
  },
  {
    q: {
      hu: "Hány fő fér el az apartmanokban?",
      en: "How many guests can the apartments accommodate?",
      de: "Für wie viele Gäste sind die Apartments geeignet?",
      nl: "Hoeveel gasten kunnen de appartementen herbergen?",
    },
    a: {
      hu: "Az A apartmanban 6 fő, a B apartmanban 5 fő, a C apartmanban 5 fő fér el. Mindegyik apartman 2 hálószobás, 60–61 m² alapterületű.",
      en: "Apartment A sleeps 6, Apartment B sleeps 5 and Apartment C sleeps 5 guests. All apartments have 2 bedrooms and are 60–61 m².",
      de: "Apartment A bietet Platz für 6, Apartment B für 5 und Apartment C für 5 Gäste. Alle Apartments haben 2 Schlafzimmer und 60–61 m².",
      nl: "Appartement A biedt plaats aan 6, appartement B aan 5 en appartement C aan 5 gasten. Alle appartementen hebben 2 slaapkamers en zijn 60–61 m².",
    },
  },
  {
    q: {
      hu: "Van WiFi az apartmanokban?",
      en: "Is there WiFi in the apartments?",
      de: "Gibt es WLAN in den Apartments?",
      nl: "Is er wifi in de appartementen?",
    },
    a: {
      hu: "Igen, minden apartmanban ingyenes, nagy sebességű WiFi érhető el (kb. 42 Mbps). A TV-ken streaming szolgáltatások (Netflix, YouTube) és számos TV-csatorna is elérhető.",
      en: "Yes, free high-speed WiFi is available in every apartment (around 42 Mbps). The TVs offer streaming services (Netflix, YouTube) and many TV channels.",
      de: "Ja, in jedem Apartment steht kostenloses Highspeed-WLAN zur Verfügung (ca. 42 Mbit/s). Die TVs bieten Streamingdienste (Netflix, YouTube) und viele Sender.",
      nl: "Ja, in elk appartement is gratis snelle wifi beschikbaar (ongeveer 42 Mbps). De tv's bieden streamingdiensten (Netflix, YouTube) en veel zenders.",
    },
  },
  {
    q: {
      hu: "Kérhető gyerekágy vagy kiságy?",
      en: "Can I request a cot or baby bed?",
      de: "Kann ein Kinderbett angefordert werden?",
      nl: "Kan ik een kinderbedje aanvragen?",
    },
    a: {
      hu: "Igen, 0–3 éves korig ingyenesen kérhető kiságy, elérhetőség függvényében. Kérjük, foglaláskor jelezze a megjegyzés rovatban. Pótágyat nem tudunk biztosítani.",
      en: "Yes, a cot is available free of charge for children aged 0–3, subject to availability. Please mention it in the notes when booking. Extra beds are not available.",
      de: "Ja, für Kinder von 0–3 Jahren ist ein Kinderbett kostenlos verfügbar, nach Verfügbarkeit. Bitte bei der Buchung im Bemerkungsfeld angeben. Zustellbetten bieten wir nicht an.",
      nl: "Ja, voor kinderen van 0–3 jaar is een kinderbedje gratis beschikbaar, op basis van beschikbaarheid. Vermeld dit bij het boeken in het opmerkingenveld. Extra bedden zijn niet beschikbaar.",
    },
  },
  {
    q: {
      hu: "Vihetek magammal háziállatot?",
      en: "Are pets allowed?",
      de: "Sind Haustiere erlaubt?",
      nl: "Zijn huisdieren toegestaan?",
    },
    a: {
      hu: "Sajnos háziállatot nem tudunk fogadni az apartmanokban.",
      en: "Unfortunately, pets cannot be accommodated in the apartments.",
      de: "Leider können in den Apartments keine Haustiere untergebracht werden.",
      nl: "Helaas kunnen huisdieren niet in de appartementen worden ondergebracht.",
    },
  },
  {
    q: {
      hu: "Hogyan és mikor kell fizetni?",
      en: "How and when do I pay?",
      de: "Wie und wann wird bezahlt?",
      nl: "Hoe en wanneer betaal ik?",
    },
    a: {
      hu: "A weboldalon azonnal, biztonságosan fizethet bankkártyával, Apple Pay-jel, Google Pay-jel vagy SimplePay-jel. A foglalás a sikeres fizetés után válik véglegessé, és azonnal küldjük az e-mailes visszaigazolást.",
      en: "You can pay instantly and securely on the website by card, Apple Pay, Google Pay or SimplePay. Your booking is confirmed after successful payment and we send the confirmation e-mail immediately.",
      de: "Sie können sofort und sicher auf der Website per Karte, Apple Pay, Google Pay oder SimplePay bezahlen. Die Buchung wird nach erfolgreicher Zahlung bestätigt, die Bestätigungs-E-Mail senden wir sofort.",
      nl: "U kunt direct en veilig op de website betalen met kaart, Apple Pay, Google Pay of SimplePay. Uw boeking is definitief na een geslaagde betaling en we sturen direct de bevestigingsmail.",
    },
  },
  {
    q: {
      hu: "Lehet dohányozni az apartmanban?",
      en: "Is smoking allowed in the apartment?",
      de: "Ist Rauchen im Apartment erlaubt?",
      nl: "Is roken toegestaan in het appartement?",
    },
    a: {
      hu: "Az apartmanok nemdohányzók, belül tilos a dohányzás. A teraszon és az udvaron lehetőség van rá.",
      en: "The apartments are non-smoking; smoking indoors is not permitted. You may smoke on the terrace and in the courtyard.",
      de: "Die Apartments sind Nichtraucher-Apartments, Rauchen im Innenbereich ist nicht gestattet. Auf der Terrasse und im Hof ist es möglich.",
      nl: "De appartementen zijn rookvrij; binnen roken is niet toegestaan. Op het terras en op de binnenplaats mag het wel.",
    },
  },
  {
    q: {
      hu: "Van csendes pihenőidő?",
      en: "Are there quiet hours?",
      de: "Gibt es Ruhezeiten?",
      nl: "Zijn er stiltetijden?",
    },
    a: {
      hu: "Igen, 20:00 és 09:00 között kérjük a csend megtartását. Bulit, rendezvényt, legény- vagy leánybúcsút nem tartunk lehetségesnek az apartmanokban.",
      en: "Yes, please keep quiet between 20:00 and 09:00. Parties, events, stag or hen dos are not permitted in the apartments.",
      de: "Ja, zwischen 20:00 und 09:00 Uhr bitten wir um Ruhe. Partys, Veranstaltungen sowie Junggesellen- und Junggesellinnenabschiede sind in den Apartments nicht gestattet.",
      nl: "Ja, tussen 20:00 en 09:00 uur vragen wij om stilte. Feesten, evenementen en vrijgezellenfeesten zijn niet toegestaan in de appartementen.",
    },
  },
  {
    q: {
      hu: "Milyen messze van a városközpont?",
      en: "How far is the city centre?",
      de: "Wie weit ist das Stadtzentrum entfernt?",
      nl: "Hoe ver is het stadscentrum?",
    },
    a: {
      hu: "Az apartmanok Győr-Ménfőcsanakon találhatók, csendes környéken. A győri városháza kb. 10 km-re, a bazilika 11 km-re van. A Ménfőcsanak vasútállomás gyalog kb. 950 méterre található, az autópálya közel van.",
      en: "The apartments are in Győr-Ménfőcsanak, in a quiet neighbourhood. Győr town hall is about 10 km away, the basilica 11 km. Ménfőcsanak railway station is about 950 m on foot, and the motorway is close by.",
      de: "Die Apartments liegen in Győr-Ménfőcsanak in einer ruhigen Gegend. Das Rathaus von Győr ist etwa 10 km entfernt, die Basilika 11 km. Der Bahnhof Ménfőcsanak liegt ca. 950 m zu Fuß entfernt, die Autobahn ist in der Nähe.",
      nl: "De appartementen liggen in Győr-Ménfőcsanak, in een rustige buurt. Het stadhuis van Győr ligt op ongeveer 10 km, de basiliek op 11 km. Station Ménfőcsanak is ongeveer 950 m lopen en de snelweg is dichtbij.",
    },
  },
  {
    q: {
      hu: "Lemondható a foglalás?",
      en: "Can I cancel my booking?",
      de: "Kann ich meine Buchung stornieren?",
      nl: "Kan ik mijn boeking annuleren?",
    },
    a: {
      hu: "A lemondási feltételek a választott ajánlattól függenek. Kérjük, lemondási szándékát mielőbb jelezze telefonon (+36 30 149 9009) vagy e-mailben (deliterasza@outlook.hu).",
      en: "Cancellation terms depend on the selected offer. Please let us know as soon as possible by phone (+36 30 149 9009) or e-mail (deliterasza@outlook.hu).",
      de: "Die Stornierungsbedingungen hängen vom gewählten Angebot ab. Bitte teilen Sie uns eine Stornierung so früh wie möglich telefonisch (+36 30 149 9009) oder per E-Mail (deliterasza@outlook.hu) mit.",
      nl: "De annuleringsvoorwaarden hangen af van het gekozen aanbod. Laat het ons zo snel mogelijk weten via telefoon (+36 30 149 9009) of e-mail (deliterasza@outlook.hu).",
    },
  },
]

export const FAQ_TEXT = {
  title: { hu: "Gyakori kérdések", en: "Frequently asked questions", de: "Häufige Fragen", nl: "Veelgestelde vragen" },
  subtitle: {
    hu: "Minden, amit a foglalás előtt tudni érdemes",
    en: "Everything worth knowing before you book",
    de: "Alles Wissenswerte vor Ihrer Buchung",
    nl: "Alles wat u moet weten voordat u boekt",
  },
  stillQuestions: {
    hu: "További kérdése van?",
    en: "Still have questions?",
    de: "Haben Sie weitere Fragen?",
    nl: "Heeft u nog vragen?",
  },
  contactUs: { hu: "Írjon nekünk", en: "Contact us", de: "Kontaktieren Sie uns", nl: "Neem contact op" },
} as const

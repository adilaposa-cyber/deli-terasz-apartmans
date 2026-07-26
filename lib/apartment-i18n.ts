import type { Language } from "./translations"

// Apartman-tartalom fordítása: felszereltség-kifejezések + ágytípusok + leírások.
// A magyar szöveg a "kulcs", ehhez rendeljük a 3 idegen nyelvet.
const TERMS: Record<string, Record<Language, string>> = {
  // Felszereltség / szolgáltatások
  "Ingyenes WiFi": { hu: "Ingyenes WiFi", en: "Free WiFi", de: "Kostenloses WLAN", nl: "Gratis wifi" },
  "Ingyenes WiFi (42 Mbps)": { hu: "Ingyenes WiFi (42 Mbps)", en: "Free WiFi (42 Mbps)", de: "Kostenloses WLAN (42 Mbps)", nl: "Gratis wifi (42 Mbps)" },
  "Ingyenes magánparkoló": { hu: "Ingyenes magánparkoló", en: "Free private parking", de: "Kostenloser Privatparkplatz", nl: "Gratis privéparkeren" },
  "Ingyenes parkolás": { hu: "Ingyenes parkolás", en: "Free parking", de: "Kostenlose Parkplätze", nl: "Gratis parkeren" },
  "Felszerelt konyha": { hu: "Felszerelt konyha", en: "Equipped kitchen", de: "Ausgestattete Küche", nl: "Uitgeruste keuken" },
  "Amerikai konyha konyhaszigettel": { hu: "Amerikai konyha konyhaszigettel", en: "American kitchen with island", de: "Amerikanische Küche mit Kücheninsel", nl: "Amerikaanse keuken met kookeiland" },
  "TV + streaming": { hu: "TV + streaming", en: "TV + streaming", de: "TV + Streaming", nl: "TV + streaming" },
  "Légkondicionáló": { hu: "Légkondicionáló", en: "Air conditioning", de: "Klimaanlage", nl: "Airconditioning" },
  "Mosogatógép": { hu: "Mosogatógép", en: "Dishwasher", de: "Geschirrspüler", nl: "Vaatwasser" },
  "Erkély": { hu: "Erkély", en: "Balcony", de: "Balkon", nl: "Balkon" },
  "Terasz": { hu: "Terasz", en: "Terrace", de: "Terrasse", nl: "Terras" },
  "Terasz (kültéri étkező)": { hu: "Terasz (kültéri étkező)", en: "Terrace (outdoor dining)", de: "Terrasse (Außenessbereich)", nl: "Terras (buiten eten)" },
  "Belső udvarra nyíló kilátás": { hu: "Belső udvarra nyíló kilátás", en: "Inner courtyard view", de: "Blick auf den Innenhof", nl: "Uitzicht op binnenplaats" },
  "Akadálymentes": { hu: "Akadálymentes", en: "Wheelchair accessible", de: "Barrierefrei", nl: "Rolstoeltoegankelijk" },
  "Allergiamentes": { hu: "Allergiamentes", en: "Allergy-free", de: "Allergikerfreundlich", nl: "Allergievrij" },
  "Külön bejárat": { hu: "Külön bejárat", en: "Private entrance", de: "Separater Eingang", nl: "Aparte ingang" },
  "Hangszigetelés": { hu: "Hangszigetelés", en: "Soundproofing", de: "Schallisolierung", nl: "Geluidsisolatie" },
  "Csomagmegőrző": { hu: "Csomagmegőrző", en: "Luggage storage", de: "Gepäckaufbewahrung", nl: "Bagageopslag" },
  "Redőnyök": { hu: "Redőnyök", en: "Window blinds", de: "Rollläden", nl: "Rolluiken" },
  "Redőny minden ablakon": { hu: "Redőny minden ablakon", en: "Blinds on every window", de: "Rollläden an allen Fenstern", nl: "Rolluiken voor elk raam" },
  "Kávéfőző": { hu: "Kávéfőző", en: "Coffee maker", de: "Kaffeemaschine", nl: "Koffiezetapparaat" },
  "Elektromos vízforraló": { hu: "Elektromos vízforraló", en: "Electric kettle", de: "Wasserkocher", nl: "Waterkoker" },
  "Sütő": { hu: "Sütő", en: "Oven", de: "Backofen", nl: "Oven" },
  "Hűtőszekrény": { hu: "Hűtőszekrény", en: "Refrigerator", de: "Kühlschrank", nl: "Koelkast" },
  "Étkezőasztal": { hu: "Étkezőasztal", en: "Dining table", de: "Esstisch", nl: "Eettafel" },
  "Törölközők": { hu: "Törölközők", en: "Towels", de: "Handtücher", nl: "Handdoeken" },
  "Ágynemű": { hu: "Ágynemű", en: "Bed linen", de: "Bettwäsche", nl: "Beddengoed" },
  "Nemdohányzó": { hu: "Nemdohányzó", en: "Non-smoking", de: "Nichtraucher", nl: "Niet-roken" },
  "Önálló bejelentkezés": { hu: "Önálló bejelentkezés", en: "Self check-in", de: "Selbst-Check-in", nl: "Zelf inchecken" },
  "Önálló bejelentkezés (kulcsszéf)": { hu: "Önálló bejelentkezés (kulcsszéf)", en: "Self check-in (key safe)", de: "Selbst-Check-in (Schlüsselsafe)", nl: "Zelf inchecken (sleutelkluis)" },
  // Ágytípusok
  "1 egyszemélyes ágy": { hu: "1 egyszemélyes ágy", en: "1 single bed", de: "1 Einzelbett", nl: "1 eenpersoonsbed" },
  "2 egyszemélyes ágy": { hu: "2 egyszemélyes ágy", en: "2 single beds", de: "2 Einzelbetten", nl: "2 eenpersoonsbedden" },
  "1 nagy franciaágy": { hu: "1 nagy franciaágy", en: "1 large double bed", de: "1 großes Doppelbett", nl: "1 groot tweepersoonsbed" },
  "1 kanapéágy": { hu: "1 kanapéágy", en: "1 sofa bed", de: "1 Schlafsofa", nl: "1 slaapbank" },
}

export function localizeTerm(hu: string, language: Language): string {
  return TERMS[hu]?.[language] ?? hu
}

// Apartman-leírások fordítása (apartman-id szerint)
export const APARTMENT_DESCRIPTIONS: Record<string, Record<Language, string>> = {
  "a-apartman": {
    hu: "Tágas, légkondicionált, erkélyes-teraszos apartman 6 fő részére, csendes utcára néző kilátással. 2 hálószoba (5 ágy), nappali kanapéággyal, mosogatógéppel és sütővel felszerelt konyha, zuhanyzós fürdőszoba. Külön bejárat, hangszigetelés, akadálymentesített.",
    en: "Spacious, air-conditioned apartment for 6 guests with a balcony and terrace, overlooking a quiet street. 2 bedrooms (5 beds), living room with a sofa bed, kitchen equipped with dishwasher and oven, bathroom with shower. Private entrance, soundproofing, wheelchair accessible.",
    de: "Geräumiges, klimatisiertes Apartment für 6 Gäste mit Balkon und Terrasse und Blick auf eine ruhige Straße. 2 Schlafzimmer (5 Betten), Wohnzimmer mit Schlafsofa, Küche mit Geschirrspüler und Backofen, Badezimmer mit Dusche. Separater Eingang, Schallisolierung, barrierefrei.",
    nl: "Ruim, airconditioned appartement voor 6 gasten met balkon en terras, uitkijkend op een rustige straat. 2 slaapkamers (5 bedden), woonkamer met slaapbank, keuken met vaatwasser en oven, badkamer met douche. Aparte ingang, geluidsisolatie, rolstoeltoegankelijk.",
  },
  "b-apartman": {
    hu: "Tágas, világos apartman 5 fő részére, amerikai konyhával és konyhaszigettel. 2 hálószoba (franciaágy + 2 egyszemélyes ágy), belső udvarra néző terasz, amely kültéri étkezőként is használható. Allergiamentes és akadálymentesített.",
    en: "Spacious, bright apartment for 5 guests with an American kitchen and kitchen island. 2 bedrooms (double bed + 2 single beds), terrace overlooking the inner courtyard that also serves as an outdoor dining area. Allergy-free and wheelchair accessible.",
    de: "Geräumiges, helles Apartment für 5 Gäste mit amerikanischer Küche und Kücheninsel. 2 Schlafzimmer (Doppelbett + 2 Einzelbetten), Terrasse mit Blick auf den Innenhof, die auch als Außenessbereich dient. Allergikerfreundlich und barrierefrei.",
    nl: "Ruim, licht appartement voor 5 gasten met een Amerikaanse keuken en kookeiland. 2 slaapkamers (tweepersoonsbed + 2 eenpersoonsbedden), terras met uitzicht op de binnenplaats dat ook als buiteneetkamer dient. Allergievrij en rolstoeltoegankelijk.",
  },
  "c-apartman": {
    hu: "Légkondicionált, teraszos apartman 5 fő részére, belső udvarra néző kilátással. 2 hálószoba (3 egyszemélyes ágy), nappali kanapéággyal, teljesen felszerelt konyha. Minden ablakon redőny — csendes, nyugodt pihenéshez.",
    en: "Air-conditioned apartment with a terrace for 5 guests, overlooking the inner courtyard. 2 bedrooms (3 single beds), living room with a sofa bed, fully equipped kitchen. Blinds on every window — for a quiet, peaceful stay.",
    de: "Klimatisiertes Apartment mit Terrasse für 5 Gäste, mit Blick auf den Innenhof. 2 Schlafzimmer (3 Einzelbetten), Wohnzimmer mit Schlafsofa, voll ausgestattete Küche. Rollläden an allen Fenstern — für einen ruhigen, erholsamen Aufenthalt.",
    nl: "Airconditioned appartement met terras voor 5 gasten, uitkijkend op de binnenplaats. 2 slaapkamers (3 eenpersoonsbedden), woonkamer met slaapbank, volledig uitgeruste keuken. Rolluiken voor elk raam — voor een rustig, vredig verblijf.",
  },
}

// Rövid, listás leírások a főoldali és apartmanlista-kártyákhoz
export const APARTMENT_SHORT_DESC: Record<string, Record<Language, string>> = {
  "a-apartman": {
    hu: "Tágas, légkondicionált apartman 6 fő részére: 2 hálószoba, 5 ágy, erkély és terasz.",
    en: "Spacious, air-conditioned apartment for 6 guests: 2 bedrooms, 5 beds, balcony and terrace.",
    de: "Geräumiges, klimatisiertes Apartment für 6 Gäste: 2 Schlafzimmer, 5 Betten, Balkon und Terrasse.",
    nl: "Ruim, airconditioned appartement voor 6 gasten: 2 slaapkamers, 5 bedden, balkon en terras.",
  },
  "b-apartman": {
    hu: "Tágas, világos apartman 5 fő részére: amerikai konyha, belső udvari terasz.",
    en: "Spacious, bright apartment for 5 guests: American kitchen, inner courtyard terrace.",
    de: "Geräumiges, helles Apartment für 5 Gäste: amerikanische Küche, Terrasse zum Innenhof.",
    nl: "Ruim, licht appartement voor 5 gasten: Amerikaanse keuken, terras aan de binnenplaats.",
  },
  "c-apartman": {
    hu: "Légkondicionált, teraszos apartman 5 fő részére: terasz, redőnyök.",
    en: "Air-conditioned apartment with terrace for 5 guests: terrace, window blinds.",
    de: "Klimatisiertes Apartment mit Terrasse für 5 Gäste: Terrasse, Rollläden.",
    nl: "Airconditioned appartement met terras voor 5 gasten: terras, rolluiken.",
  },
}

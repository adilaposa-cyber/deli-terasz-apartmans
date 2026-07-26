"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle, X, Send, Bot, User } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

interface Message {
  id: string
  text: string
  sender: "user" | "bot"
  timestamp: Date
}

// A válaszok **csillagos** részeit félkövérré alakítja, hogy ne nyers
// csillagokat lásson a látogató. (Csak félkövér — más jelölést nem használunk.)
function renderMessageText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  )
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const { language } = useLanguage()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // A szövegmező magassága kövesse a beírt szöveget (1 sortól max. ~5 sorig)
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`
  }, [inputValue])

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = getWelcomeMessage()
      setMessages([
        {
          id: "1",
          text: welcomeMessage,
          sender: "bot",
          timestamp: new Date(),
        },
      ])
    }
  }, [isOpen, language])

  const getWelcomeMessage = () => {
    const messages = {
      hu: "Üdvözlöm a Déli Terasz Apartmanokban! 🏠 Segíthetek információkkal apartmanjainkról, foglalásról, szolgáltatásokról és minden egyébről. Miben segíthetek?",
      en: "Welcome to Déli Terrace Apartments! 🏠 I can help you with information about our apartments, booking, services and everything else. How can I help you?",
      de: "Willkommen bei Déli Terrasse Apartments! 🏠 Ich kann Ihnen mit Informationen über unsere Apartments, Buchungen, Dienstleistungen und allem anderen helfen. Wie kann ich Ihnen helfen?",
      nl: "Welkom bij Déli Terras Appartementen! 🏠 Ik kan u helpen met informatie over onze appartementen, boekingen, diensten en al het andere. Hoe kan ik u helpen?",
    }
    return messages[language] || messages.hu
  }

  const getResponse = (input: string): string => {
    const lowerInput = input.toLowerCase()

    // Apartman specifikus információk
    if (lowerInput.includes("a apartman") || lowerInput.includes("apartment a")) {
      return getApartmentAInfo()
    }
    if (lowerInput.includes("b apartman") || lowerInput.includes("apartment b")) {
      return getApartmentBInfo()
    }
    if (lowerInput.includes("c apartman") || lowerInput.includes("apartment c")) {
      return getApartmentCInfo()
    }

    // Általános apartman információk
    if (
      lowerInput.includes("apartman") ||
      lowerInput.includes("apartment") ||
      lowerInput.includes("szállás") ||
      lowerInput.includes("accommodation")
    ) {
      return getGeneralApartmentInfo()
    }

    // Foglalás
    if (
      lowerInput.includes("foglal") ||
      lowerInput.includes("book") ||
      lowerInput.includes("reserv") ||
      lowerInput.includes("buchen")
    ) {
      return getBookingInfo()
    }

    // Árak
    if (
      lowerInput.includes("ár") ||
      lowerInput.includes("price") ||
      lowerInput.includes("cost") ||
      lowerInput.includes("preis") ||
      lowerInput.includes("prijs")
    ) {
      return getPriceInfo()
    }

    // Parkolás
    if (lowerInput.includes("parkol") || lowerInput.includes("parking") || lowerInput.includes("parken")) {
      return getParkingInfo()
    }

    // WiFi
    if (lowerInput.includes("wifi") || lowerInput.includes("internet")) {
      return getWifiInfo()
    }

    // Bejelentkezés
    if (
      lowerInput.includes("bejelentkezés") ||
      lowerInput.includes("check") ||
      lowerInput.includes("kulcs") ||
      lowerInput.includes("key")
    ) {
      return getCheckinInfo()
    }

    // Cím, helyszín
    if (
      lowerInput.includes("cím") ||
      lowerInput.includes("address") ||
      lowerInput.includes("hol") ||
      lowerInput.includes("where") ||
      lowerInput.includes("adresse")
    ) {
      return getAddressInfo()
    }

    // Kapcsolat
    if (
      lowerInput.includes("telefon") ||
      lowerInput.includes("phone") ||
      lowerInput.includes("email") ||
      lowerInput.includes("kapcsolat") ||
      lowerInput.includes("contact")
    ) {
      return getContactInfo()
    }

    // IFA
    if (
      lowerInput.includes("ifa") ||
      lowerInput.includes("adó") ||
      lowerInput.includes("tax") ||
      lowerInput.includes("tourist tax")
    ) {
      return getTaxInfo()
    }

    // Felszereltség
    if (
      lowerInput.includes("felszerelt") ||
      lowerInput.includes("equipment") ||
      lowerInput.includes("facilities") ||
      lowerInput.includes("ausstattung")
    ) {
      return getEquipmentInfo()
    }

    // Értékelések
    if (
      lowerInput.includes("értékelés") ||
      lowerInput.includes("review") ||
      lowerInput.includes("rating") ||
      lowerInput.includes("bewertung")
    ) {
      return getReviewInfo()
    }

    // Alapértelmezett válasz
    return getDefaultResponse()
  }

  const getApartmentAInfo = () => {
    const info = {
      hu: `🏠 **A Apartman részletek:**
      
📍 **Cím:** 9012 Győr, Öreg Út 21/A
⭐ **Értékelés:** 9.3/10 (234 értékelés alapján)
👥 **Kapacitás:** 6 fő (2 hálószoba + nappali)
🛏️ **Ágyak:** 2×2 egyszemélyes ágy + 1 kanapéágy
📐 **Méret:** Tágas, 2 hálószobás apartman

✨ **Felszereltség:**
• Légkondicionálás
• Teljesen felszerelt konyha (mosogatógép, mikrohullámú, hűtő)
• Mosógép, vasaló
• Smart TV, Netflix, YouTube, 300+ csatorna
• Ingyenes WiFi (42 Mbps)
• Saját fürdőszoba zuhanyzóval
• Erkély, terasz
• Hangszigetelés

🚗 **Parkolás:** Ingyenes privát parkoló közvetlenül az apartman előtt
🔑 **Bejelentkezés:** Önálló, kulcsszéffel (a kódot foglalás után küldjük)
💰 **IFA:** 450 Ft/fő/éj (18 év alatt ingyenes)

Szeretne foglalni vagy további információt?`,
      en: `🏠 **Apartment A Details:**
      
📍 **Address:** 9012 Győr, Öreg Út 21/A
⭐ **Rating:** 9.3/10 (based on 234 reviews)
👥 **Capacity:** 6 guests (2 bedrooms + living room)
🛏️ **Beds:** 2×2 single beds + 1 sofa bed
📐 **Size:** Spacious, 2-bedroom apartment

✨ **Equipment:**
• Air conditioning
• Fully equipped kitchen (dishwasher, microwave, fridge)
• Washing machine, iron
• Smart TV, Netflix, YouTube, 300+ channels
• Free WiFi (42 Mbps)
• Private bathroom with shower
• Balcony, terrace
• Soundproofing

🚗 **Parking:** Free private parking directly in front of apartment
🔑 **Check-in:** Self check-in with key safe (code sent after booking)
💰 **Tourist tax:** 450 HUF/person/night (free under 18)

Would you like to book or need more information?`,
      de: `🏠 **Apartment A Details:**
      
📍 **Adresse:** 9012 Győr, Öreg Út 21/A
⭐ **Bewertung:** 9.3/10 (basierend auf 234 Bewertungen)
👥 **Kapazität:** 6 Gäste (2 Schlafzimmer + Wohnzimmer)
🛏️ **Betten:** 2×2 Einzelbetten + 1 Schlafsofa
📐 **Größe:** Geräumiges, 2-Schlafzimmer-Apartment

✨ **Ausstattung:**
• Klimaanlage
• Voll ausgestattete Küche (Geschirrspüler, Mikrowelle, Kühlschrank)
• Waschmaschine, Bügeleisen
• Smart TV, Netflix, YouTube, 300+ Kanäle
• Kostenloses WLAN (42 Mbps)
• Privates Badezimmer mit Dusche
• Balkon, Terrasse
• Schallisolierung

🚗 **Parken:** Kostenloser Privatparkplatz direkt vor dem Apartment
🔑 **Check-in:** Selbst-Check-in mit Schlüsselsafe (Code nach Buchung gesendet)
💰 **Kurtaxe:** 450 HUF/Person/Nacht (unter 18 kostenlos)

Möchten Sie buchen oder weitere Informationen?`,
      nl: `🏠 **Appartement A Details:**
      
📍 **Adres:** 9012 Győr, Öreg Út 21/A
⭐ **Beoordeling:** 9.3/10 (gebaseerd op 234 beoordelingen)
👥 **Capaciteit:** 6 gasten (2 slaapkamers + woonkamer)
🛏️ **Bedden:** 2×2 eenpersoonsbedden + 1 slaapbank
📐 **Grootte:** Ruim, 2-slaapkamer appartement

✨ **Uitrusting:**
• Airconditioning
• Volledig uitgeruste keuken (vaatwasser, magnetron, koelkast)
• Wasmachine, strijkijzer
• Smart TV, Netflix, YouTube, 300+ kanalen
• Gratis WiFi (42 Mbps)
• Privé badkamer met douche
• Balkon, terras
• Geluidsisolatie

🚗 **Parkeren:** Gratis privé parkeerplaats direct voor het appartement
🔑 **Inchecken:** Zelf inchecken met sleutelkluis (code na boeking verzonden)
💰 **Toeristenbelasting:** 450 HUF/persoon/nacht (gratis onder 18)

Wilt u boeken of meer informatie?`,
    }
    return info[language] || info.hu
  }

  const getApartmentBInfo = () => {
    const info = {
      hu: `🏠 **B Apartman részletek:**
      
📍 **Cím:** 9012 Győr, Öreg Út 21/B
⭐ **Értékelés:** 9.5/10 (229 értékelés alapján)
👥 **Kapacitás:** 5 fő (2 hálószoba)
🛏️ **Ágyak:** 1 francia ágy + 2 egyszemélyes ágy
📐 **Méret:** 61 m², tágas amerikai konyhával

✨ **Felszereltség:**
• Légkondicionálás
• Amerikai konyha konyhaszigetttel
• Mosogatógép, mosógép
• Smart TV, Netflix, YouTube
• Ingyenes WiFi (nagy sebesség)
• Saját fürdőszoba fürdőkáddal
• Erkély, terasz
• Akadálymentesített

🚗 **Parkolás:** Ingyenes privát parkoló
🔑 **Bejelentkezés:** Önálló, kulcsszéffel
💰 **IFA:** 450 Ft/fő/éj (18 év alatt ingyenes)

**Vendégek szerint:** "Tágas, világos, szépen felszerelt. Az amerikai konyháért kifejezetten rajongtunk!"

Szeretne foglalni vagy további információt?`,
      en: `🏠 **Apartment B Details:**
      
📍 **Address:** 9012 Győr, Öreg Út 21/B
⭐ **Rating:** 9.5/10 (based on 229 reviews)
👥 **Capacity:** 5 guests (2 bedrooms)
🛏️ **Beds:** 1 double bed + 2 single beds
📐 **Size:** 61 m², spacious with American kitchen

✨ **Equipment:**
• Air conditioning
• American kitchen with kitchen island
• Dishwasher, washing machine
• Smart TV, Netflix, YouTube
• Free WiFi (high speed)
• Private bathroom with bathtub
• Balcony, terrace
• Wheelchair accessible

🚗 **Parking:** Free private parking
🔑 **Check-in:** Self check-in with key safe
💰 **Tourist tax:** 450 HUF/person/night (free under 18)

**Guest reviews:** "Spacious, bright, beautifully equipped. We especially loved the American kitchen!"

Would you like to book or need more information?`,
      de: `🏠 **Apartment B Details:**
      
📍 **Adresse:** 9012 Győr, Öreg Út 21/B
⭐ **Bewertung:** 9.5/10 (basierend auf 229 Bewertungen)
👥 **Kapazität:** 5 Gäste (2 Schlafzimmer)
🛏️ **Betten:** 1 Doppelbett + 2 Einzelbetten
📐 **Größe:** 61 m², geräumig mit amerikanischer Küche

✨ **Ausstattung:**
• Klimaanlage
• Amerikanische Küche mit Kücheninsel
• Geschirrspüler, Waschmaschine
• Smart TV, Netflix, YouTube
• Kostenloses WLAN (hohe Geschwindigkeit)
• Privates Badezimmer mit Badewanne
• Balkon, Terrasse
• Rollstuhlgerecht

🚗 **Parken:** Kostenloser Privatparkplatz
🔑 **Check-in:** Selbst-Check-in mit Schlüsselsafe
💰 **Kurtaxe:** 450 HUF/Person/Nacht (unter 18 kostenlos)

**Gästebewertungen:** "Geräumig, hell, schön ausgestattet. Wir liebten besonders die amerikanische Küche!"

Möchten Sie buchen oder weitere Informationen?`,
      nl: `🏠 **Appartement B Details:**
      
📍 **Adres:** 9012 Győr, Öreg Út 21/B
⭐ **Beoordeling:** 9.5/10 (gebaseerd op 229 beoordelingen)
👥 **Capaciteit:** 5 gasten (2 slaapkamers)
🛏️ **Bedden:** 1 tweepersoonsbed + 2 eenpersoonsbedden
📐 **Grootte:** 61 m², ruim met Amerikaanse keuken

✨ **Uitrusting:**
• Airconditioning
• Amerikaanse keuken met kookeiland
• Vaatwasser, wasmachine
• Smart TV, Netflix, YouTube
• Gratis WiFi (hoge snelheid)
• Privé badkamer met bad
• Balkon, terras
• Rolstoeltoegankelijk

🚗 **Parkeren:** Gratis privé parkeerplaats
🔑 **Inchecken:** Zelf inchecken met sleutelkluis
💰 **Toeristenbelasting:** 450 HUF/persoon/nacht (gratis onder 18)

**Gastbeoordelingen:** "Ruim, licht, mooi uitgerust. We hielden vooral van de Amerikaanse keuken!"

Wilt u boeken of meer informatie?`,
    }
    return info[language] || info.hu
  }

  const getApartmentCInfo = () => {
    const info = {
      hu: `🏠 **C Apartman részletek:**
      
📍 **Cím:** 9012 Győr, Öreg Út 21/C
⭐ **Értékelés:** 9.1/10 (149 értékelés alapján)
👥 **Kapacitás:** 5 fő (2 hálószoba + nappali)
🛏️ **Ágyak:** 2 egyszemélyes + 1 egyszemélyes + 1 kanapéágy
📐 **Méret:** Tágas, belső udvari kilátással

✨ **Felszereltség:**
• Légkondicionálás
• Teljesen felszerelt konyha
• Mosogatógép, mosógép
• Smart TV streaming szolgáltatásokkal
• Ingyenes WiFi (42 Mbps)
• Saját fürdőszoba fürdőkáddal
• Erkély, terasz, patio

🚗 **Parkolás:** Ingyenes privát parkoló
🔑 **Bejelentkezés:** Önálló, kulcsszéffel
💰 **IFA:** 450 Ft/fő/éj (18 év alatt ingyenes)

**Vendégek szerint:** "Rendkívüli! Nyugodt, csendes hely, minden ablakon redőny. Teljesen felszerelt!"

**Különlegesség:** Párok kedvence - 10.0/10 pont kétfős utakhoz!

Szeretne foglalni vagy további információt?`,
      en: `🏠 **Apartment C Details:**
      
📍 **Address:** 9012 Győr, Öreg Út 21/C
⭐ **Rating:** 9.1/10 (based on 149 reviews)
👥 **Capacity:** 5 guests (2 bedrooms + living room)
🛏️ **Beds:** 2 single + 2 single + 1 sofa bed
📐 **Size:** Spacious, with inner courtyard views

✨ **Equipment:**
• Air conditioning
• Fully equipped kitchen
• Dishwasher, washing machine
• Smart TV with streaming services
• Free WiFi (42 Mbps)
• Private bathroom with bathtub
• Balcony, terrace, patio

🚗 **Parking:** Free private parking
🔑 **Check-in:** Self check-in with key safe
💰 **Tourist tax:** 450 HUF/person/night (free under 18)

**Guest reviews:** "Extraordinary! Quiet, peaceful place, shutters on all windows. Fully equipped!"

**Special:** Couples' favorite - 10.0/10 for couples' trips!

Would you like to book or need more information?`,
      de: `🏠 **Apartment C Details:**
      
📍 **Adresse:** 9012 Győr, Öreg Út 21/C
⭐ **Bewertung:** 9.1/10 (basierend auf 149 Bewertungen)
👥 **Kapazität:** 5 Gäste (2 Schlafzimmer + Wohnzimmer)
🛏️ **Betten:** 2 Einzelbetten + 2 Einzelbetten + 1 Schlafsofa
📐 **Größe:** Geräumig, mit Innenhofblick

✨ **Ausstattung:**
• Klimaanlage
• Voll ausgestattete Küche
• Geschirrspüler, Waschmaschine
• Smart TV mit Streaming-Diensten
• Kostenloses WLAN (42 Mbps)
• Privates Badezimmer mit Badewanne
• Balkon, Terrasse, Patio

🚗 **Parken:** Kostenloser Privatparkplatz
🔑 **Check-in:** Selbst-Check-in mit Schlüsselsafe
💰 **Kurtaxe:** 450 HUF/Person/Nacht (unter 18 kostenlos)

**Gästebewertungen:** "Außergewöhnlich! Ruhiger, friedlicher Ort, Rollläden an allen Fenstern. Voll ausgestattet!"

**Besonderheit:** Paare-Favorit - 10.0/10 für Paarreisen!

Möchten Sie buchen oder weitere Informationen?`,
      nl: `🏠 **Appartement C Details:**
      
📍 **Adres:** 9012 Győr, Öreg Út 21/C
⭐ **Beoordeling:** 9.1/10 (gebaseerd op 149 beoordelingen)
👥 **Capaciteit:** 5 gasten (2 slaapkamers + woonkamer)
🛏️ **Bedden:** 2 eenpersoonsbed + 2 eenpersoonsbed + 1 slaapbank
📐 **Grootte:** Ruim, met uitzicht op binnenplaats

✨ **Uitrusting:**
• Airconditioning
• Volledig uitgeruste keuken
• Vaatwasser, wasmachine
• Smart TV met streaming diensten
• Gratis WiFi (42 Mbps)
• Privé badkamer met bad
• Balkon, terras, patio

🚗 **Parkeren:** Gratis privé parkeerplaats
🔑 **Inchecken:** Zelf inchecken met sleutelkluis
💰 **Toeristenbelasting:** 450 HUF/persoon/nacht (gratis onder 18)

**Gastbeoordelingen:** "Buitengewoon! Rustige, vredige plek, rolluiken op alle ramen. Volledig uitgerust!"

**Speciaal:** Koppels favoriet - 10.0/10 voor koppelreizen!

Wilt u boeken of meer informatie?`,
    }
    return info[language] || info.hu
  }

  const getGeneralApartmentInfo = () => {
    const info = {
      hu: `🏠 **Déli Terasz Apartmanok áttekintése:**

📍 **Helyszín:** 9012 Győr, Öreg Út 21/A-C (csendes, családi házas környék)
⭐ **Átlagos értékelés:** 9.2-9.5/10 (557+ értékelés)

🏠 **3 apartman közül választhat:**
• **A Apartman:** 6 fő, 9.3/10, 28.000 Ft/éj
• **B Apartman:** 5 fő, 9.5/10, 27.000 Ft/éj  
• **C Apartman:** 5 fő, 9.1/10, 26.000 Ft/éj

✨ **Minden apartmanban:**
• Ingyenes WiFi (42+ Mbps)
• Ingyenes privát parkolás
• Légkondicionálás
• Teljesen felszerelt konyha
• Smart TV, Netflix, YouTube
• Önálló bejelentkezés kulcsszéffel
• Mosógép, mosogatógép
• Erkély/terasz

🎯 **Miért válasszon minket:**
• 9+ km Győr központjától
• Csendes, biztonságos környék
• Családbarát
• Kiváló ár-érték arány
• 24/7 önálló bejelentkezés

Melyik apartman érdekli? Segítek a választásban!`,
      en: `🏠 **Déli Terrace Apartments Overview:**

📍 **Location:** 9012 Győr, Öreg Út 21/A-C (quiet, residential area)
⭐ **Average rating:** 9.2-9.5/10 (557+ reviews)

🏠 **Choose from 3 apartments:**
• **Apartment A:** 6 guests, 9.3/10, 28,000 HUF/night
• **Apartment B:** 5 guests, 9.5/10, 27,000 HUF/night  
• **Apartment C:** 5 guests, 9.1/10, 26,000 HUF/night

✨ **In every apartment:**
• Free WiFi (42+ Mbps)
• Free private parking
• Air conditioning
• Fully equipped kitchen
• Smart TV, Netflix, YouTube
• Self check-in with key safe
• Washing machine, dishwasher
• Balcony/terrace

🎯 **Why choose us:**
• 9+ km from Győr center
• Quiet, safe neighborhood
• Family-friendly
• Excellent value for money
• 24/7 self check-in

Which apartment interests you? I can help you choose!`,
      de: `🏠 **Déli Terrasse Apartments Überblick:**

📍 **Lage:** 9012 Győr, Öreg Út 21/A-C (ruhige Wohngegend)
⭐ **Durchschnittsbewertung:** 9.2-9.5/10 (557+ Bewertungen)

🏠 **Wählen Sie aus 3 Apartments:**
• **Apartment A:** 6 Gäste, 9.3/10, 28.000 HUF/Nacht
• **Apartment B:** 5 Gäste, 9.5/10, 27.000 HUF/Nacht  
• **Apartment C:** 5 Gäste, 9.1/10, 26.000 HUF/Nacht

✨ **In jedem Apartment:**
• Kostenloses WLAN (42+ Mbps)
• Kostenloser Privatparkplatz
• Klimaanlage
• Voll ausgestattete Küche
• Smart TV, Netflix, YouTube
• Selbst-Check-in mit Schlüsselsafe
• Waschmaschine, Geschirrspüler
• Balkon/Terrasse

🎯 **Warum uns wählen:**
• 9+ km vom Zentrum Győr
• Ruhige, sichere Nachbarschaft
• Familienfreundlich
• Ausgezeichnetes Preis-Leistungs-Verhältnis
• 24/7 Selbst-Check-in

Welches Apartment interessiert Sie? Ich helfe bei der Auswahl!`,
      nl: `🏠 **Déli Terras Appartementen Overzicht:**

📍 **Locatie:** 9012 Győr, Öreg Út 21/A-C (rustige woonwijk)
⭐ **Gemiddelde beoordeling:** 9.2-9.5/10 (557+ beoordelingen)

🏠 **Kies uit 3 appartementen:**
• **Appartement A:** 6 gasten, 9.3/10, 28.000 HUF/nacht
• **Appartement B:** 5 gasten, 9.5/10, 27.000 HUF/nacht  
• **Appartement C:** 5 gasten, 9.1/10, 26.000 HUF/nacht

✨ **In elk appartement:**
• Gratis WiFi (42+ Mbps)
• Gratis privé parkeerplaats
• Airconditioning
• Volledig uitgeruste keuken
• Smart TV, Netflix, YouTube
• Zelf inchecken met sleutelkluis
• Wasmachine, vaatwasser
• Balkon/terras

🎯 **Waarom voor ons kiezen:**
• 9+ km van Győr centrum
• Rustige, veilige buurt
• Gezinsvriendelijk
• Uitstekende prijs-kwaliteitverhouding
• 24/7 zelf inchecken

Welk appartement interesseert u? Ik help bij de keuze!`,
    }
    return info[language] || info.hu
  }

  const getBookingInfo = () => {
    const info = {
      hu: `📅 **Foglalási információk:**

🌐 **Online foglalás:** Látogasson el weboldalunkra és kattintson a "Foglalás" gombra

📋 **Foglalási folyamat:**
1. Apartman és dátum kiválasztása
2. Személyes adatok megadása
3. Fizetés bankkártyával (Stripe)
4. Automatikus visszaigazolás emailben

💳 **Fizetés:** Biztonságos online fizetés Stripe-pal
📧 **Visszaigazolás:** Azonnali email megerősítés
🔑 **Kulcs:** Kulcsszéf kód a regisztráció után

⏰ **Bejelentkezés:** 15:00-tól
⏰ **Kijelentkezés:** 10:00-ig

📞 **Segítség:** +36 30 149 9009
📧 **Email:** deliterasza@outlook.hu

💡 **Tipp:** Foglaljon előre a legjobb árakért és elérhetőségért!

Szeretne most foglalni? Irányítsam a foglalási oldalra?`,
      en: `📅 **Booking Information:**

🌐 **Online booking:** Visit our website and click the "Booking" button

📋 **Booking process:**
1. Select apartment and dates
2. Enter personal details
3. Pay with credit card (Stripe)
4. Automatic email confirmation

💳 **Payment:** Secure online payment with Stripe
📧 **Confirmation:** Instant email confirmation
🔑 **Key:** Key safe code after registration

⏰ **Check-in:** From 15:00
⏰ **Check-out:** Until 10:00

📞 **Help:** +36 30 149 9009
📧 **Email:** deliterasza@outlook.hu

💡 **Tip:** Book in advance for the best prices and availability!

Would you like to book now? Should I direct you to the booking page?`,
      de: `📅 **Buchungsinformationen:**

🌐 **Online-Buchung:** Besuchen Sie unsere Website und klicken Sie auf "Buchung"

📋 **Buchungsprozess:**
1. Apartment und Daten auswählen
2. Persönliche Daten eingeben
3. Mit Kreditkarte bezahlen (Stripe)
4. Automatische E-Mail-Bestätigung

💳 **Zahlung:** Sichere Online-Zahlung mit Stripe
📧 **Bestätigung:** Sofortige E-Mail-Bestätigung
🔑 **Schlüssel:** Schlüsselsafe-Code nach Registrierung

⏰ **Check-in:** Ab 15:00
⏰ **Check-out:** Bis 10:00

📞 **Hilfe:** +36 30 149 9009
📧 **E-Mail:** deliterasza@outlook.hu

💡 **Tipp:** Buchen Sie im Voraus für die besten Preise und Verfügbarkeit!

Möchten Sie jetzt buchen? Soll ich Sie zur Buchungsseite weiterleiten?`,
      nl: `📅 **Boekingsinformatie:**

🌐 **Online boeken:** Bezoek onze website en klik op de "Boeken" knop

📋 **Boekingsproces:**
1. Appartement en datums selecteren
2. Persoonlijke gegevens invoeren
3. Betalen met creditcard (Stripe)
4. Automatische email bevestiging

💳 **Betaling:** Veilige online betaling met Stripe
📧 **Bevestiging:** Directe email bevestiging
🔑 **Sleutel:** Sleutelkluis code na registratie

⏰ **Inchecken:** Vanaf 15:00
⏰ **Uitchecken:** Tot 10:00

📞 **Hulp:** +36 30 149 9009
📧 **Email:** deliterasza@outlook.hu

💡 **Tip:** Boek van tevoren voor de beste prijzen en beschikbaarheid!

Wilt u nu boeken? Zal ik u naar de boekingspagina leiden?`,
    }
    return info[language] || info.hu
  }

  const getPriceInfo = () => {
    const info = {
      hu: `💰 **Áraink (per éjszaka):**

🏠 **A Apartman:** 28.000 Ft/éj (6 fő)
🏠 **B Apartman:** 27.000 Ft/éj (5 fő)  
🏠 **C Apartman:** 26.000 Ft/éj (5 fő)

💡 **Az ár tartalmazza:**
✅ Ingyenes WiFi
✅ Ingyenes parkolás
✅ Légkondicionálás
✅ Teljesen felszerelt konyha
✅ Netflix, YouTube
✅ Mosógép, mosogatógép
✅ Ágynemű, törölköző

💰 **Külön fizetendő:**
• IFA: 450 Ft/fő/éj (18 év alatt ingyenes)

🎯 **Kedvezmények:**
• Hosszabb tartózkodás esetén egyedi árajánlat
• Visszatérő vendégeknek kedvezmény

📞 **Egyedi ajánlatért:** +36 30 149 9009

Melyik apartman érdekli? Segítek kiszámolni a teljes költséget!`,
      en: `💰 **Our Prices (per night):**

🏠 **Apartment A:** 28,000 HUF/night (6 guests)
🏠 **Apartment B:** 27,000 HUF/night (5 guests)  
🏠 **Apartment C:** 26,000 HUF/night (5 guests)

💡 **Price includes:**
✅ Free WiFi
✅ Free parking
✅ Air conditioning
✅ Fully equipped kitchen
✅ Netflix, YouTube
✅ Washing machine, dishwasher
✅ Bed linen, towels

💰 **Additional costs:**
• Tourist tax: 450 HUF/person/night (free under 18)

🎯 **Discounts:**
• Custom quote for longer stays
• Discount for returning guests

📞 **For custom quote:** +36 30 149 9009

Which apartment interests you? I can help calculate the total cost!`,
      de: `💰 **Unsere Preise (pro Nacht):**

🏠 **Apartment A:** 28.000 HUF/Nacht (6 Gäste)
🏠 **Apartment B:** 27.000 HUF/Nacht (5 Gäste)  
🏠 **Apartment C:** 26.000 HUF/Nacht (5 Gäste)

💡 **Preis beinhaltet:**
✅ Kostenloses WLAN
✅ Kostenloser Parkplatz
✅ Klimaanlage
✅ Voll ausgestattete Küche
✅ Netflix, YouTube
✅ Waschmaschine, Geschirrspüler
✅ Bettwäsche, Handtücher

💰 **Zusätzliche Kosten:**
• Kurtaxe: 450 HUF/Person/Nacht (unter 18 kostenlos)

🎯 **Rabatte:**
• Individuelles Angebot für längere Aufenthalte
• Rabatt für wiederkehrende Gäste

📞 **Für individuelles Angebot:** +36 30 149 9009

Welches Apartment interessiert Sie? Ich kann die Gesamtkosten berechnen!`,
      nl: `💰 **Onze Prijzen (per nacht):**

🏠 **Appartement A:** 28.000 HUF/nacht (6 gasten)
🏠 **Appartement B:** 27.000 HUF/nacht (5 gasten)  
🏠 **Appartement C:** 26.000 HUF/nacht (5 gasten)

💡 **Prijs inclusief:**
✅ Gratis WiFi
✅ Gratis parkeren
✅ Airconditioning
✅ Volledig uitgeruste keuken
✅ Netflix, YouTube
✅ Wasmachine, vaatwasser
✅ Beddengoed, handdoeken

💰 **Extra kosten:**
• Toeristenbelasting: 450 HUF/persoon/nacht (gratis onder 18)

🎯 **Kortingen:**
• Aangepaste offerte voor langere verblijven
• Korting voor terugkerende gasten

📞 **Voor aangepaste offerte:** +36 30 149 9009

Welk appartement interesseert u? Ik kan de totale kosten berekenen!`,
    }
    return info[language] || info.hu
  }

  const getParkingInfo = () => {
    const info = {
      hu: `🚗 **Parkolási információk:**

✅ **Teljesen INGYENES** minden apartmannál!

🏠 **Parkolás típusa:**
• Privát parkolóhelyek
• Közvetlenül az apartmanok előtt
• Biztonságos, zárt terület
• Egy parkolóhely apartmanonként

🚙 **Járművek:**
• Személyautó: ✅ Közvetlenül az apartman előtt
• Busz/teherautó: ✅ 100m-re, bekötőútnál
• Utánfutó: ✅ Külön parkolási lehetőség

🔒 **Biztonság:**
• Zárt, privát terület
• Jól megvilágított
• Térfigyelő kamerák
• 24/7 hozzáférés

📍 **Helyszín:** 9012 Győr, Öreg Út 21/A-C
🗺️ **Navigáció:** GPS koordináták a foglalás után

💡 **Fontos:** Foglalás nem szükséges a parkoláshoz!

Van kérdése a parkolással kapcsolatban?`,
      en: `🚗 **Parking Information:**

✅ **Completely FREE** at all apartments!

🏠 **Parking type:**
• Private parking spaces
• Directly in front of apartments
• Secure, closed area
• One parking space per apartment

🚙 **Vehicles:**
• Car: ✅ Directly in front of apartment
• Bus/truck: ✅ 100m away, at access road
• Trailer: ✅ Separate parking option

🔒 **Security:**
• Closed, private area
• Well-lit
• Security cameras
• 24/7 access

📍 **Location:** 9012 Győr, Öreg Út 21/A-C
🗺️ **Navigation:** GPS coordinates after booking

💡 **Important:** No reservation needed for parking!

Do you have questions about parking?`,
      de: `🚗 **Parkinformationen:**

✅ **Völlig KOSTENLOS** bei allen Apartments!

🏠 **Parkplatz-Typ:**
• Private Parkplätze
• Direkt vor den Apartments
• Sicherer, geschlossener Bereich
• Ein Parkplatz pro Apartment

🚙 **Fahrzeuge:**
• Auto: ✅ Direkt vor dem Apartment
• Bus/LKW: ✅ 100m entfernt, an der Zufahrtsstraße
• Anhänger: ✅ Separate Parkmöglichkeit

🔒 **Sicherheit:**
• Geschlossener, privater Bereich
• Gut beleuchtet
• Überwachungskameras
• 24/7 Zugang

📍 **Standort:** 9012 Győr, Öreg Út 21/A-C
🗺️ **Navigation:** GPS-Koordinaten nach Buchung

💡 **Wichtig:** Keine Reservierung für Parkplatz nötig!

Haben Sie Fragen zum Parken?`,
      nl: `🚗 **Parkeerinformatie:**

✅ **Volledig GRATIS** bij alle appartementen!

🏠 **Parkeertype:**
• Privé parkeerplaatsen
• Direct voor de appartementen
• Veilig, afgesloten gebied
• Eén parkeerplaats per appartement

🚙 **Voertuigen:**
• Auto: ✅ Direct voor het appartement
• Bus/vrachtwagen: ✅ 100m verderop, bij toegangsweg
• Aanhanger: ✅ Aparte parkeermogelijkheid

🔒 **Veiligheid:**
• Afgesloten, privé gebied
• Goed verlicht
• Beveiligingscamera's
• 24/7 toegang

📍 **Locatie:** 9012 Győr, Öreg Út 21/A-C
🗺️ **Navigatie:** GPS coördinaten na boeking

💡 **Belangrijk:** Geen reservering nodig voor parkeren!

Heeft u vragen over parkeren?`,
    }
    return info[language] || info.hu
  }

  const getWifiInfo = () => {
    const info = {
      hu: `📶 **WiFi információk:**

✅ **Teljesen INGYENES** minden apartmanban!

🚀 **Sebesség:**
• 42+ Mbps letöltési sebesség
• Kiváló minőségű kapcsolat
• HD streaming-hez optimalizált
• Videóhívásokhoz alkalmas

📱 **Használat:**
• Korlátlan adatforgalom
• Több eszköz egyidejűleg
• Jelszó a szálláson
• 24/7 elérhető

🎬 **Streaming szolgáltatások:**
• Netflix ✅ (előfizetés biztosítva)
• YouTube ✅ (reklám nélkül)
• 300+ TV csatorna
• Showtime előfizetés

💻 **Ideális:**
• Távmunka
• Online oktatás
• Streaming
• Videóhívások
• Gaming

📍 **Lefedettség:** Teljes apartman területe
🔒 **Biztonság:** WPA2 titkosítás

Bármilyen kérdése van az internettel kapcsolatban?`,
      en: `📶 **WiFi Information:**

✅ **Completely FREE** in all apartments!

🚀 **Speed:**
• 42+ Mbps download speed
• Excellent quality connection
• Optimized for HD streaming
• Suitable for video calls

📱 **Usage:**
• Unlimited data
• Multiple devices simultaneously
• Password provided at accommodation
• Available 24/7

🎬 **Streaming services:**
• Netflix ✅ (subscription provided)
• YouTube ✅ (ad-free)
• 300+ TV channels
• Showtime subscription

💻 **Ideal for:**
• Remote work
• Online education
• Streaming
• Video calls
• Gaming

📍 **Coverage:** Entire apartment area
🔒 **Security:** WPA2 encryption

Do you have any questions about the internet?`,
      de: `📶 **WLAN-Informationen:**

✅ **Völlig KOSTENLOS** in allen Apartments!

🚀 **Geschwindigkeit:**
• 42+ Mbps Download-Geschwindigkeit
• Ausgezeichnete Verbindungsqualität
• Für HD-Streaming optimiert
• Geeignet für Videoanrufe

📱 **Nutzung:**
• Unbegrenztes Datenvolumen
• Mehrere Geräte gleichzeitig
• Passwort in der Unterkunft
• 24/7 verfügbar

🎬 **Streaming-Dienste:**
• Netflix ✅ (Abonnement bereitgestellt)
• YouTube ✅ (werbefrei)
• 300+ TV-Kanäle
• Showtime-Abonnement

💻 **Ideal für:**
• Remote-Arbeit
• Online-Bildung
• Streaming
• Videoanrufe
• Gaming

📍 **Abdeckung:** Gesamter Apartment-Bereich
🔒 **Sicherheit:** WPA2-Verschlüsselung

Haben Sie Fragen zum Internet?`,
      nl: `📶 **WiFi Informatie:**

✅ **Volledig GRATIS** in alle appartementen!

🚀 **Snelheid:**
• 42+ Mbps downloadsnelheid
• Uitstekende verbindingskwaliteit
• Geoptimaliseerd voor HD streaming
• Geschikt voor videogesprekken

📱 **Gebruik:**
• Onbeperkte data
• Meerdere apparaten tegelijk
• Wachtwoord verstrekt bij accommodatie
• 24/7 beschikbaar

🎬 **Streaming diensten:**
• Netflix ✅ (abonnement verstrekt)
• YouTube ✅ (reclamevrij)
• 300+ TV kanalen
• Showtime abonnement

💻 **Ideaal voor:**
• Thuiswerken
• Online onderwijs
• Streaming
• Videogesprekken
• Gaming

📍 **Dekking:** Gehele appartement gebied
🔒 **Beveiliging:** WPA2 encryptie

Heeft u vragen over het internet?`,
    }
    return info[language] || info.hu
  }

  const getCheckinInfo = () => {
    const info = {
      hu: `🔑 **Bejelentkezési információk:**

⏰ **Időpontok:**
• Bejelentkezés: 15:00-tól
• Kijelentkezés: 10:00-ig
• 24/7 önálló bejelentkezés

🏠 **Kulcsszéf rendszer:**
• Nincs recepció
• Kulcsszéf minden apartmannál
• A kódot a foglalás visszaigazolásában küldjük
• Automatikus hozzáférés

📋 **Folyamat:**
1. Online foglalás és fizetés
2. Vendégregisztráció (kötelező)
3. Kulcskód elküldése emailben
4. Érkezés és kulcs kivétele
5. Távozáskor kulcs visszahelyezése

📱 **Vendégregisztráció:**
• Turisztikai hivatal applikációja
• 1-2 perc alatt elvégezhető
• Minden vendégnek kötelező
• Személyes adatok védelme

🚗 **Parkolás:** Közvetlenül az apartman előtt
📞 **Segítség:** +36 30 149 9009 (24/7)

💡 **Tipp:** Korai érkezés esetén előre jelezze!

Van kérdése a bejelentkezéssel kapcsolatban?`,
      en: `🔑 **Check-in Information:**

⏰ **Times:**
• Check-in: From 15:00
• Check-out: Until 10:00
• 24/7 self check-in

🏠 **Key safe system:**
• No reception
• Key safe at each apartment
• The code is sent after booking confirmation
• Automatic access

📋 **Process:**
1. Online booking and payment
2. Guest registration (mandatory)
3. Key code sent by email
4. Arrival and key collection
5. Return key when leaving

📱 **Guest registration:**
• Tourism office application
• Takes 1-2 minutes
• Mandatory for all guests
• Personal data protection

🚗 **Parking:** Directly in front of apartment
📞 **Help:** +36 30 149 9009 (24/7)

💡 **Tip:** Please notify in advance for early arrival!

Do you have questions about check-in?`,
      de: `🔑 **Check-in Informationen:**

⏰ **Zeiten:**
• Check-in: Ab 15:00
• Check-out: Bis 10:00
• 24/7 Selbst-Check-in

🏠 **Schlüsselsafe-System:**
• Keine Rezeption
• Schlüsselsafe bei jedem Apartment
• The code is sent after booking confirmation
• Automatischer Zugang

📋 **Prozess:**
1. Online-Buchung und Zahlung
2. Gästeregistrierung (obligatorisch)
3. Schlüsselcode per E-Mail gesendet
4. Ankunft und Schlüsselabholung
5. Schlüssel bei Abreise zurücklegen

📱 **Gästeregistrierung:**
• Tourismusamt-Anwendung
• Dauert 1-2 Minuten
• Obligatorisch für alle Gäste
• Datenschutz

🚗 **Parken:** Direkt vor dem Apartment
📞 **Hilfe:** +36 30 149 9009 (24/7)

💡 **Tipp:** Bitte bei früher Ankunft vorher melden!

Haben Sie Fragen zum Check-in?`,
      nl: `🔑 **Inchecken Informatie:**

⏰ **Tijden:**
• Inchecken: Vanaf 15:00
• Uitchecken: Tot 10:00
• 24/7 zelf inchecken

🏠 **Sleutelkluis systeem:**
• Geen receptie
• Sleutelkluis bij elk appartement
• De code wordt na de boeking verzonden
• Automatische toegang

📋 **Proces:**
1. Online boeking en betaling
2. Gastregistratie (verplicht)
3. Sleutelcode per email verzonden
4. Aankomst en sleutel ophalen
5. Sleutel terugplaatsen bij vertrek

📱 **Gastregistratie:**
• Toerisme bureau applicatie
• Duurt 1-2 minuten
• Verplicht voor alle gasten
• Persoonlijke gegevensbescherming

🚗 **Parkeren:** Direct voor het appartement
📞 **Hulp:** +36 30 149 9009 (24/7)

💡 **Tip:** Meld vroege aankomst vooraf!

Heeft u vragen over inchecken?`,
    }
    return info[language] || info.hu
  }

  const getAddressInfo = () => {
    const info = {
      hu: `📍 **Címek és helyszín:**

🏠 **Apartmanok címei:**
• A Apartman: 9012 Győr, Öreg Út 21/A
• B Apartman: 9012 Győr, Öreg Út 21/B  
• C Apartman: 9012 Győr, Öreg Út 21/C

🗺️ **Elhelyezkedés:**
• Győr csendes, családi házas övezetében
• 9 km a győri városházától
• 11 km a győri bazilikától
• Közel az Achilles Parkhoz (3.9 km)

🚗 **Megközelítés:**
• Autóval: GPS koordináták a foglalás után
• Vonattal: Ménfőcsanak állomás (1.1 km)
• Repülőtér: Pozsony (92 km)

🏪 **Környék:**
• Türi vendéglő (350m)
• Mini Bécsi fagyizó (1.1 km)
• Cocktail bar (1.8 km)
• Lila-hegy (7 km)

🎯 **Miért jó a helyszín:**
• Csendes, biztonságos környék
• Könnyen megközelíthető
• Parkolás az apartman előtt
• Természet közelében

Segítség a navigációban? GPS koordinátákat küldök a foglalás után!`,
      en: `📍 **Addresses and Location:**

🏠 **Apartment addresses:**
• Apartment A: 9012 Győr, Öreg Út 21/A
• Apartment B: 9012 Győr, Öreg Út 21/B  
• Apartment C: 9012 Győr, Öreg Út 21/C

🗺️ **Location:**
• In quiet, residential area of Győr
• 9 km from Győr Town Hall
• 11 km from Győr Basilica
• Close to Achilles Park (3.9 km)

🚗 **Access:**
• By car: GPS coordinates after booking
• By train: Ménfőcsanak station (1.1 km)
• Airport: Bratislava (92 km)

🏪 **Surroundings:**
• Türi restaurant (350m)
• Mini Bécsi ice cream shop (1.1 km)
• Cocktail bar (1.8 km)
• Lila-hegy hill (7 km)

🎯 **Why the location is great:**
• Quiet, safe neighborhood
• Easy to reach
• Parking in front of apartment
• Close to nature

Need help with navigation? I'll send GPS coordinates after booking!`,
      de: `📍 **Adressen und Standort:**

🏠 **Apartment-Adressen:**
• Apartment A: 9012 Győr, Öreg Út 21/A
• Apartment B: 9012 Győr, Öreg Út 21/B  
• Apartment C: 9012 Győr, Öreg Út 21/C

🗺️ **Lage:**
• In ruhiger Wohngegend von Győr
• 9 km vom Rathaus Győr
• 11 km von der Basilika Győr
• Nahe Achilles Park (3.9 km)

🚗 **Anreise:**
• Mit dem Auto: GPS-Koordinaten nach Buchung
• Mit dem Zug: Bahnhof Ménfőcsanak (1.1 km)
• Flughafen: Bratislava (92 km)

🏪 **Umgebung:**
• Türi Restaurant (350m)
• Mini Bécsi Eisdiele (1.1 km)
• Cocktail Bar (1.8 km)
• Lila-hegy Hügel (7 km)

🎯 **Warum der Standort großartig ist:**
• Ruhige, sichere Nachbarschaft
• Leicht erreichbar
• Parken vor dem Apartment
• Nah zur Natur

Hilfe bei der Navigation? Ich sende GPS-Koordinaten nach der Buchung!`,
      nl: `📍 **Adressen en Locatie:**

🏠 **Appartement adressen:**
• Appartement A: 9012 Győr, Öreg Út 21/A
• Appartement B: 9012 Győr, Öreg Út 21/B  
• Appartement C: 9012 Győr, Öreg Út 21/C

🗺️ **Locatie:**
• In rustige woonwijk van Győr
• 9 km van Győr stadhuis
• 11 km van Győr basiliek
• Dicht bij Achilles Park (3.9 km)

🚗 **Bereikbaarheid:**
• Met de auto: GPS coördinaten na boeking
• Met de trein: Station Ménfőcsanak (1.1 km)
• Luchthaven: Bratislava (92 km)

🏪 **Omgeving:**
• Türi restaurant (350m)
• Mini Bécsi ijssalon (1.1 km)
• Cocktail bar (1.8 km)
• Lila-hegy heuvel (7 km)

🎯 **Waarom de locatie geweldig is:**
• Rustige, veilige buurt
• Gemakkelijk bereikbaar
• Parkeren voor het appartement
• Dicht bij de natuur

Hulp bij navigatie? Ik stuur GPS coördinaten na de boeking!`,
    }
    return info[language] || info.hu
  }

  const getContactInfo = () => {
    const info = {
      hu: `📞 **Kapcsolati információk:**

👤 **Tulajdonos:** Dénes Péter

📱 **Telefon:** +36 30 149 9009
• 24/7 elérhető
• WhatsApp, SMS, hívás
• Magyar, angol nyelven

📧 **Email:** deliterasza@outlook.hu
• Gyors válaszidő (1-2 óra)
• Foglalási kérdések
• Általános információk

🌐 **Weboldal:** deliterasz.hu
• Online foglalás
• Apartman részletek
• Galéria, értékelések

💬 **Kommunikáció:**
• Kedves, segítőkész
• Rugalmas megoldások
• Nem tolakodó
• Professzionális

⏰ **Válaszidő:**
• Telefon: Azonnali (24/7)
• Email: 1-2 óra
• WhatsApp: Perceken belül

🎯 **Miben segítünk:**
• Foglalási kérdések
• Apartman információk
• Helyi ajánlások
• Sürgős problémák

Bármikor hívjon vagy írjon!`,
      en: `📞 **Contact Information:**

👤 **Owner:** Péter Dénes

📱 **Phone:** +36 30 149 9009
• Available 24/7
• WhatsApp, SMS, calls
• Hungarian, English

📧 **Email:** deliterasza@outlook.hu
• Fast response time (1-2 hours)
• Booking questions
• General information

🌐 **Website:** deliterasz.hu
• Online booking
• Apartment details
• Gallery, reviews

💬 **Communication:**
• Kind, helpful
• Flexible solutions
• Not intrusive
• Professional

⏰ **Response time:**
• Phone: Immediate (24/7)
• Email: 1-2 hours
• WhatsApp: Within minutes

🎯 **How we help:**
• Booking questions
• Apartment information
• Local recommendations
• Urgent problems

Call or write anytime!`,
      de: `📞 **Kontaktinformationen:**

👤 **Eigentümer:** Péter Dénes

📱 **Telefon:** +36 30 149 9009
• 24/7 erreichbar
• WhatsApp, SMS, Anrufe
• Ungarisch, Englisch

📧 **E-Mail:** deliterasza@outlook.hu
• Schnelle Antwortzeit (1-2 Stunden)
• Buchungsfragen
• Allgemeine Informationen

🌐 **Website:** deliterasz.hu
• Online-Buchung
• Apartment-Details
• Galerie, Bewertungen

💬 **Kommunikation:**
• Freundlich, hilfsbereit
• Flexible Lösungen
• Nicht aufdringlich
• Professionell

⏰ **Antwortzeit:**
• Telefon: Sofort (24/7)
• E-Mail: 1-2 Stunden
• WhatsApp: Innerhalb von Minuten

🎯 **Wobei wir helfen:**
• Buchungsfragen
• Apartment-Informationen
• Lokale Empfehlungen
• Dringende Probleme

Rufen Sie jederzeit an oder schreiben Sie!`,
      nl: `📞 **Contactinformatie:**

👤 **Eigenaar:** Péter Dénes

📱 **Telefoon:** +36 30 149 9009
• 24/7 bereikbaar
• WhatsApp, SMS, bellen
• Hongaars, Engels

📧 **Email:** deliterasza@outlook.hu
• Snelle reactietijd (1-2 uur)
• Boekingsvragen
• Algemene informatie

🌐 **Website:** deliterasz.hu
• Online boeken
• Appartement details
• Galerij, beoordelingen

💬 **Communicatie:**
• Vriendelijk, behulpzaam
• Flexibele oplossingen
• Niet opdringerig
• Professioneel

⏰ **Reactietijd:**
• Telefoon: Direct (24/7)
• Email: 1-2 uur
• WhatsApp: Binnen minuten

🎯 **Waarmee we helpen:**
• Boekingsvragen
• Appartement informatie
• Lokale aanbevelingen
• Urgente problemen

Bel of schrijf altijd!`,
    }
    return info[language] || info.hu
  }

  const getTaxInfo = () => {
    const info = {
      hu: `💰 **Idegenforgalmi adó (IFA):**

💵 **Összeg:**
• 450 Ft/fő/éjszaka
• VAGY 1,5 EUR/fő/éjszaka
• 18 év alatt INGYENES

💳 **Fizetési módok:**
• Készpénz (előnyben részesített)
• Revolut utalás
• Bankkártya (kérésre)

🏠 **Hol kell fizetni:**
• A szálláson, az asztalon lévő üvegbe
• Érkezéskor vagy távozáskor
• Nincs előzetes fizetés szükséges

📱 **Revolut adatok:**
• Név: Péter Dénes
• Telefon: +36 30 149 9009
• Kód: LT703250043929932661

⚖️ **Jogszabály:**
• Helyi önkormányzati adó
• Kötelező minden vendégnek
• Nem része a szállás árának
• Booking/Airbnb nem tartalmazza

💡 **Példa számítás:**
• 2 fő, 3 éjszaka = 2×3×450 = 2.700 Ft
• 4 fő (2 gyerek 16 év alatt), 2 éjszaka = 2×2×450 = 1.800 Ft

Van kérdése az IFA-val kapcsolatban?`,
      en: `💰 **Tourist Tax (IFA):**

💵 **Amount:**
• 450 HUF/person/night
• OR 1.5 EUR/person/night
• FREE under 18 years

💳 **Payment methods:**
• Cash (preferred)
• Revolut transfer
• Credit card (on request)

🏠 **Where to pay:**
• At accommodation, in glass on table
• Upon arrival or departure
• No advance payment required

📱 **Revolut details:**
• Name: Péter Dénes
• Phone: +36 30 149 9009
• Code: LT703250043929932661

⚖️ **Legal requirement:**
• Local municipal tax
• Mandatory for all guests
• Not part of accommodation price
• Not included in Booking/Airbnb

💡 **Example calculation:**
• 2 people, 3 nights = 2×3×450 = 2,700 HUF
• 4 people (2 children under 16), 2 nights = 2×2×450 = 1,800 HUF

Do you have questions about the tourist tax?`,
      de: `💰 **Kurtaxe (IFA):**

💵 **Betrag:**
• 450 HUF/Person/Nacht
• ODER 1,5 EUR/Person/Nacht
• KOSTENLOS unter 18 Jahren

💳 **Zahlungsmethoden:**
• Bargeld (bevorzugt)
• Revolut-Überweisung
• Kreditkarte (auf Anfrage)

🏠 **Wo zu zahlen:**
• In der Unterkunft, in Glas auf dem Tisch
• Bei Ankunft oder Abreise
• Keine Vorauszahlung erforderlich

📱 **Revolut-Details:**
• Name: Péter Dénes
• Telefon: +36 30 149 9009
• Code: LT703250043929932661

⚖️ **Gesetzliche Anforderung:**
• Lokale Gemeindesteuer
• Obligatorisch für alle Gäste
• Nicht Teil des Unterkunftspreises
• Nicht in Booking/Airbnb enthalten

💡 **Beispielrechnung:**
• 2 Personen, 3 Nächte = 2×3×450 = 2.700 HUF
• 4 Personen (2 Kinder unter 16), 2 Nächte = 2×2×450 = 1.800 HUF

Haben Sie Fragen zur Kurtaxe?`,
      nl: `💰 **Toeristenbelasting (IFA):**

💵 **Bedrag:**
• 450 HUF/persoon/nacht
• OF 1,5 EUR/persoon/nacht
• GRATIS onder 18 jaar

💳 **Betaalmethoden:**
• Contant (voorkeur)
• Revolut overschrijving
• Creditcard (op verzoek)

🏠 **Waar te betalen:**
• Bij accommodatie, in glas op tafel
• Bij aankomst of vertrek
• Geen vooruitbetaling vereist

📱 **Revolut gegevens:**
• Naam: Péter Dénes
• Telefoon: +36 30 149 9009
• Code: LT703250043929932661

⚖️ **Wettelijke vereiste:**
• Lokale gemeentebelasting
• Verplicht voor alle gasten
• Niet onderdeel van accommodatieprijs
• Niet inbegrepen in Booking/Airbnb

💡 **Voorbeeldberekening:**
• 2 personen, 3 nachten = 2×3×450 = 2.700 HUF
• 4 personen (2 kinderen onder 16), 2 nachten = 2×2×450 = 1.800 HUF

Heeft u vragen over de toeristenbelasting?`,
    }
    return info[language] || info.hu
  }

  const getEquipmentInfo = () => {
    const info = {
      hu: `🏠 **Teljes felszereltség minden apartmanban:**

🍳 **Konyha:**
• Nagy hűtőszekrény fagyasztóval (180 cm)
• Villanytűzhely és villanysütő
• Mikrohullámú sütő
• Mosogatógép
• Vízforraló, kávéfőző
• Teljes konyhai felszerelés

🧺 **Háztartás:**
• Mosógép
• Vasaló és vasalódeszka
• Hajszárító
• Takarítószerek
• Törölközők, ágynemű

📺 **Szórakozás:**
• Smart TV ~300 csatornával
• Netflix előfizetés (reklám nélkül)
• YouTube Premium
• Showtime előfizetés
• Ingyenes WiFi (42+ Mbps)

❄️ **Komfort:**
• Légkondicionálás minden szobában
• Fűtés
• Hangszigetelés
• Sötétítő redőnyök

🔌 **Praktikus:**
• Több elektromos hosszabbító
• USB töltők
• Ébresztőóra
• 1 db babaágy (kérésre)

🌿 **Kültér:**
• Erkély/terasz
• Kerti bútorok
• Napozóágyak (C apartman)

Minden megvan a kényelmes tartózkodáshoz!`,
      en: `🏠 **Complete equipment in every apartment:**

🍳 **Kitchen:**
• Large refrigerator with freezer (180 cm)
• Electric stove and oven
• Microwave oven
• Dishwasher
• Kettle, coffee maker
• Complete kitchen equipment

🧺 **Household:**
• Washing machine
• Iron and ironing board
• Hair dryer
• Cleaning supplies
• Towels, bed linen

📺 **Entertainment:**
• Smart TV ~300 channels
• Netflix subscription (ad-free)
• YouTube Premium
• Showtime subscription
• Free WiFi (42+ Mbps)

❄️ **Comfort:**
• Air conditioning in every room
• Heating
• Soundproofing
• Blackout blinds

🔌 **Practical:**
• Multiple electrical extensions
• USB chargers
• Alarm clock
• 1 baby crib (on request)

🌿 **Outdoor:**
• Balcony/terrace
• Garden furniture
• Sun loungers (Apartment C)

Everything for a comfortable stay!`,
      de: `🏠 **Komplette Ausstattung in jedem Apartment:**

🍳 **Küche:**
• Großer Kühlschrank mit Gefrierfach (180 cm)
• Elektroherd und Backofen
• Mikrowelle
• Geschirrspüler
• Wasserkocher, Kaffeemaschine
• Komplette Küchenausstattung

🧺 **Haushalt:**
• Waschmaschine
• Bügeleisen und Bügelbrett
• Haartrockner
• Reinigungsmittel
• Bettwäsche, Handtücher

📺 **Unterhaltung:**
• Smart TV ~300 Kanäle
• Netflix-Abonnement (werbefrei)
• YouTube Premium
• Showtime-Abonnement
• Kostenloses WLAN (42+ Mbps)

❄️ **Komfort:**
• Klimaanlage in jedem Zimmer
• Heizung
• Schallisolierung
• Verdunkelungsrollos

🔌 **Praktisch:**
• Mehrere Verlängerungskabel
• USB-Ladegeräte
• Wecker
• 1 Babybett (auf Anfrage)

🌿 **Außenbereich:**
• Balkon/Terrasse
• Gartenmöbel
• Sonnenliegen (Apartment C)

Alles für einen komfortablen Aufenthalt!`,
      nl: `🏠 **Volledige uitrusting in elk appartement:**

🍳 **Keuken:**
• Grote koelkast met vriezer (180 cm)
• Elektrisch fornuis en oven
• Magnetron
• Vaatwasser
• Waterkoker, koffiezetapparaat
• Volledige keukenuitrusting

🧺 **Huishouden:**
• Wasmachine
• Strijkijzer en strijkplank
• Haardroger
• Schoonmaakmiddelen
• Handdoeken, beddengoed

📺 **Entertainment:**
• Smart TV ~300 kanalen
• Netflix abonnement (reclamevrij)
• YouTube Premium
• Showtime abonnement
• Gratis WiFi (42+ Mbps)

❄️ **Comfort:**
• Airconditioning in elke kamer
• Verwarming
• Geluidsisolatie
• Verduisterende rolluiken

🔌 **Praktisch:**
• Meerdere verlengkabels
• USB laders
• Wekker
• 1 babybedje (op verzoek)

🌿 **Buitenruimte:**
• Balkon/terras
• Tuinmeubilair
• Ligstoelen (Appartement C)

Alles voor een comfortabel verblijf!`,
    }
    return info[language] || info.hu
  }

  const getReviewInfo = () => {
    const info = {
      hu: `⭐ **Vendégértékelések:**

🏆 **Kiváló értékelések:**
• A Apartman: 9.3/10 (234 értékelés)
• B Apartman: 9.5/10 (229 értékelés)
• C Apartman: 9.1/10 (149 értékelés)

📊 **Kategóriák (átlag):**
• Tisztaság: 9.2-9.7/10
• Felszereltség: 9.2-9.5/10
• Személyzet: 9.2-9.6/10
• Ár-érték arány: 9.6/10
• Elhelyezkedés: 8.9-9.2/10
• WiFi: 10/10

💬 **Mit mondanak vendégeink:**

🇭🇺 **Magyar vendégek:**
"Tágas, tiszta, jól felszerelt apartman. A tulajdonos kedves, segítőkész."

🇦🇺 **Ausztrál vendégek:**
"Super comfortable and spacious. The host was great, friendly and very accommodating."

🇩🇪 **Német vendégek:**
"Sehr gute Kommunikation mit dem Vermieter. Ansprechende Ausgestaltung der Unterkunft."

🇷🇴 **Román vendégek:**
"Frumos si foarte usor check-inul, ceea ce prezinta un avantaj."

🎯 **Leggyakoribb pozitívumok:**
• Tisztaság és rend
• Teljes felszereltség
• Csendes környék
• Könnyű bejelentkezés
• Kedves tulajdonos
• Ingyenes parkolás

Szeretne értékelést írni tartózkodása után?`,
      en: `⭐ **Guest Reviews:**

🏆 **Excellent ratings:**
• Apartment A: 9.3/10 (234 reviews)
• Apartment B: 9.5/10 (229 reviews)
• Apartment C: 9.1/10 (149 reviews)

📊 **Categories (average):**
• Cleanliness: 9.2-9.7/10
• Equipment: 9.2-9.5/10
• Staff: 9.2-9.6/10
• Value for money: 9.6/10
• Location: 8.9-9.2/10
• WiFi: 10/10

💬 **What our guests say:**

🇭🇺 **Hungarian guests:**
"Spacious, clean, well-equipped apartment. The owner is kind and helpful."

🇦🇺 **Australian guests:**
"Super comfortable and spacious. The host was great, friendly and very accommodating."

🇩🇪 **German guests:**
"Very good communication with the landlord. Appealing design of the accommodation."

🇷🇴 **Romanian guests:**
"Beautiful and very easy check-in, which is an advantage."

🎯 **Most common positives:**
• Cleanliness and order
• Complete equipment
• Quiet neighborhood
• Easy check-in
• Kind owner
• Free parking

Would you like to write a review after your stay?`,
      de: `⭐ **Gästebewertungen:**

🏆 **Ausgezeichnete Bewertungen:**
• Apartment A: 9.3/10 (234 Bewertungen)
• Apartment B: 9.5/10 (229 Bewertungen)
• Apartment C: 9.1/10 (149 Bewertungen)

📊 **Kategorien (Durchschnitt):**
• Sauberkeit: 9.2-9.7/10
• Ausstattung: 9.2-9.5/10
• Personal: 9.2-9.6/10
• Preis-Leistungs-Verhältnis: 9.6/10
• Lage: 8.9-9.2/10
• WLAN: 10/10

💬 **Was unsere Gäste sagen:**

🇭🇺 **Ungarische Gäste:**
"Geräumiges, sauberes, gut ausgestattetes Apartment. Der Eigentümer ist freundlich und hilfsbereit."

🇦🇺 **Australische Gäste:**
"Super comfortable and spacious. The host was great, friendly and very accommodating."

🇩🇪 **Deutsche Gäste:**
"Sehr gute Kommunikation mit dem Vermieter. Ansprechende Ausgestaltung der Unterkunft."

🇷🇴 **Rumänische Gäste:**
"Schön und sehr einfacher Check-in, was ein Vorteil ist."

🎯 **Häufigste Positive:**
• Sauberkeit und Ordnung
• Komplette Ausstattung
• Ruhige Nachbarschaft
• Einfacher Check-in
• Freundlicher Eigentümer
• Kostenloser Parkplatz

Möchten Sie nach Ihrem Aufenthalt eine Bewertung schreiben?`,
      nl: `⭐ **Gastbeoordelingen:**

🏆 **Uitstekende beoordelingen:**
• Appartement A: 9.3/10 (234 beoordelingen)
• Appartement B: 9.5/10 (229 beoordelingen)
• Appartement C: 9.1/10 (149 beoordelingen)

📊 **Categorieën (gemiddeld):**
• Netheid: 9.2-9.7/10
• Uitrusting: 9.2-9.5/10
• Personeel: 9.2-9.6/10
• Prijs-kwaliteitverhouding: 9.6/10
• Locatie: 8.9-9.2/10
• WiFi: 10/10

💬 **Wat onze gasten zeggen:**

🇭🇺 **Hongaarse gasten:**
"Ruim, schoon, goed uitgerust appartement. De eigenaar is vriendelijk en behulpzaam."

🇦🇺 **Australische gasten:**
"Super comfortable and spacious. The host was great, friendly and very accommodating."

🇩🇪 **Duitse gasten:**
"Zeer goede communicatie met de verhuurder. Aantrekkelijke inrichting van de accommodatie."

🇷🇴 **Roemeense gasten:**
"Mooi en zeer gemakkelijk inchecken, wat een voordeel is."

🎯 **Meest voorkomende positieven:**
• Netheid en orde
• Volledige uitrusting
• Rustige buurt
• Gemakkelijk inchecken
• Vriendelijke eigenaar
• Gratis parkeren

Wilt u na uw verblijf een beoordeling schrijven?`,
    }
    return info[language] || info.hu
  }

  const getDefaultResponse = () => {
    const responses = {
      hu: `Köszönöm a kérdését! 😊 

Segíthetek információkkal:
🏠 **Apartmanjainkról** (A, B, C apartman részletek)
📅 **Foglalásról** és árakról
🚗 **Parkolásról** és megközelítésről
📶 **WiFi-ről** és felszereltségről
🔑 **Bejelentkezésről** és kulcsszéfről
📍 **Címről** és helyszínről
📞 **Kapcsolatról** és elérhetőségről
💰 **IFA-ról** (idegenforgalmi adó)
⭐ **Értékelésekről** és véleményekről

Kérem, tegyen fel konkrét kérdést, és szívesen segítek! 

Például: "Mennyibe kerül a B apartman?" vagy "Hol van a parkoló?"`,
      en: `Thank you for your question! 😊 

I can help with information about:
🏠 **Our apartments** (A, B, C apartment details)
📅 **Booking** and prices
🚗 **Parking** and directions
📶 **WiFi** and equipment
🔑 **Check-in** and key safe
📍 **Address** and location
📞 **Contact** and availability
💰 **Tourist tax** (IFA)
⭐ **Reviews** and ratings

Please ask a specific question and I'll be happy to help! 

For example: "How much does apartment B cost?" or "Where is the parking?"`,
      de: `Vielen Dank für Ihre Frage! 😊 

Ich kann mit Informationen helfen über:
🏠 **Unsere Apartments** (A, B, C Apartment-Details)
📅 **Buchung** und Preise
🚗 **Parken** und Anfahrt
📶 **WLAN** und Ausstattung
🔑 **Check-in** und Schlüsselsafe
📍 **Adresse** und Standort
📞 **Kontakt** und Erreichbarkeit
💰 **Kurtaxe** (IFA)
⭐ **Bewertungen** und Ratings

Bitte stellen Sie eine konkrete Frage und ich helfe gerne! 

Zum Beispiel: "Was kostet Apartment B?" oder "Wo ist der Parkplatz?"`,
      nl: `Dank u voor uw vraag! 😊 

Ik kan helpen met informatie over:
🏠 **Onze appartementen** (A, B, C appartement details)
📅 **Boeken** en prijzen
🚗 **Parkeren** en routebeschrijving
📶 **WiFi** en uitrusting
🔑 **Inchecken** en sleutelkluis
📍 **Adres** en locatie
📞 **Contact** en bereikbaarheid
💰 **Toeristenbelasting** (IFA)
⭐ **Beoordelingen** en ratings

Stel een specifieke vraag en ik help graag! 

Bijvoorbeeld: "Wat kost appartement B?" of "Waar is de parkeerplaats?"`,
    }
    return responses[language] || responses.hu
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return
    if (isTyping) return

    const messageText = inputValue.trim()

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    // Simulate typing delay
    setTimeout(
      () => {
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: getResponse(messageText),
          sender: "bot",
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, botResponse])
        setIsTyping(false)
      },
      1000 + Math.random() * 1000,
    )
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg z-50"
        size="icon"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    )
  }

  return (
    // Mobilon a képernyő szélességéhez igazodik (korábban 384px volt, ami kilógott),
    // asztali gépen marad a kényelmes 384px. A magasság sem lóghat ki kis kijelzőn.
    <Card className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 sm:w-96 h-[min(500px,70vh)] shadow-xl z-50 flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-blue-600 text-white rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Déli Terasz Apartmanok</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(false)}
          className="h-8 w-8 text-white hover:bg-blue-700"
        >
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Added max-height to ensure scrollable area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[450px] min-h-0">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`flex items-start space-x-2 max-w-[80%] ${
                  message.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === "user" ? "bg-blue-600" : "bg-gray-200"
                  }`}
                >
                  {message.sender === "user" ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-gray-600" />
                  )}
                </div>
                <div
                  className={`rounded-lg px-3 py-2 min-w-0 ${
                    message.sender === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
                  }`}
                >
                  {/* break-words: a hosszú szó/link se lógjon ki a buborékból.
                      A **csillagos** részeket félkövérré alakítjuk (nyers ** helyett). */}
                  <div className="text-sm whitespace-pre-wrap break-words">{renderMessageText(message.text)}</div>
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-2 max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-gray-600" />
                </div>
                <div className="bg-gray-100 rounded-lg px-3 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t p-3 sm:p-4">
          <div className="flex items-end gap-2">
            {/* Automatikusan növekvő szövegmező: a hosszú üzenet is teljesen látszik
                (korábban egysoros mező volt, amiben elveszett a szöveg eleje) */}
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Írjon üzenetet..."
              rows={1}
              disabled={isTyping}
              className="flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 max-h-32 overflow-y-auto"
            />
            <Button
              onClick={handleSendMessage}
              size="icon"
              className="bg-blue-600 hover:bg-blue-700 shrink-0"
              disabled={isTyping || !inputValue.trim()}
              aria-label="Üzenet küldése"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export { Chatbot }

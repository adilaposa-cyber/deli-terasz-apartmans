# Déli Terasz Apartmanok

Modern apartman foglalási rendszer Next.js-sel és TypeScript-tel.

## Funkciók

- 🏠 Apartman katalógus
- 📅 Valós idejű foglalási rendszer
- 💳 Stripe fizetési integráció
- 📧 Automatikus email értesítések
- 🌐 Többnyelvű támogatás (Magyar/Angol/Német/Holland)
- 📱 Reszponzív design
- 🤖 AI chatbot támogatás
- 🔄 Dual calendar szinkronizálás (Booking.com + Google Calendar)

## Technológiák

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Fizetés**: Stripe
- **Email**: Resend
- **Deployment**: Vercel

## Telepítés

1. Repository klónozása:
```bash
git clone <repository-url>
cd deli-terasz-apartmans
```

2. Függőségek telepítése:
```bash
npm install
# vagy
pnpm install
```

3. Environment változók beállítása:
```bash
cp .env.example .env.local
```

4. Fejlesztői szerver indítása:
```bash
npm run dev
# vagy
pnpm dev
```

## Environment Változók

A teljes lista mintaértékekkel: [.env.example](.env.example) — másold `.env.local` néven helyi fejlesztéshez, élesben pedig a Vercel Dashboard → Settings → Environment Variables alatt állítsd be.

| Változó | Kötelező | Leírás |
|---|---|---|
| `SUPABASE_URL` | ✅ élesben | Supabase projekt URL (Settings → API) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ élesben | Supabase service role kulcs — enélkül a foglalások csak memóriában tárolódnak! |
| `STRIPE_SECRET_KEY` | ✅ | Stripe titkos kulcs |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | ✅ | Stripe publikus kulcs |
| `RESEND_API_KEY` | ✅ | Resend email API kulcs |
| `COMPANY_EMAIL` | ajánlott | Feladó email cím (Resend-ben igazolt domainről!) |
| `NEXT_PUBLIC_BASE_URL` | ✅ | Az oldal éles URL-je (Stripe redirect ehhez kell) |
| `WEBHOOK_A/B/C_APARTMAN` | ajánlott | Make.com webhook URL apartmanonként (naptárba írás) |
| `APARTMENT_A/B/C_EMAIL` | opcionális | Tulajdonosi értesítési címek |
| `BOOKING_ICS_URL_A/B/C` | ajánlott | Booking.com naptár export URL-ek |
| `GOOGLE_CALENDAR_ICS_URL_A/B/C` | ajánlott | Google Calendar ICS URL-ek |
| `OUTLOOK_ICS_URL_A/B/C` | opcionális | Outlook ICS (Booking.com feed helyett) |

### Supabase adatbázis beállítása

1. Hozz létre projektet a [supabase.com](https://supabase.com)-on
2. SQL Editor → futtasd le a [supabase-schema.sql](supabase-schema.sql) tartalmát
3. Settings → API → másold ki a **Project URL**-t és a **service_role** kulcsot
4. Állítsd be a `SUPABASE_URL` és `SUPABASE_SERVICE_ROLE_KEY` változókat a Vercelen

## Naptár Szinkronizálás Beállítása

### Hogyan működik a dual calendar szinkronizálás?

A rendszer **két független ICS forrást** ellenőriz minden apartmanhoz:

1. **Booking.com ICS feed** → Booking.com-on leadott foglalások
2. **Google Calendar ICS feed** → Weboldalon leadott foglalások (Make.com írja)

**Ha bármelyikben van foglalás, a nap blokkolva lesz a weboldalon.**

### 1. Booking.com ICS URL megszerzése

1. Jelentkezz be a [Booking.com Extranet](https://admin.booking.com)-be
2. Menj a **"Naptár"** vagy **"Calendar"** részhez
3. Keresd meg a **"Naptár exportálása"** vagy **"Export calendar"** opciót
4. Másold ki az **ICS URL-t**
5. Add meg a `BOOKING_ICS_URL_A/B/C` környezeti változókban

### 2. Google Calendar Beállítása

**1. Google Calendar ICS URL megszerzése:**

1. Nyisd meg a [Google Calendar](https://calendar.google.com)-t
2. Hozz létre külön naptárakat minden apartmanhoz:
   - "A Apartman Foglalások"
   - "B Apartman Foglalások"
   - "C Apartman Foglalások"
3. Minden naptárhoz:
   - Bal oldali listában kattints a naptár mellett a három pontra (⋮)
   - Válaszd: **"Beállítások és megosztás"**
   - **"Hozzáférési engedélyek"** → **"Nyilvános elérhetővé tétel"**
   - Görgess le a **"Naptár integrálása"** részhez
   - Másold ki a **"Titkos cím iCal formátumban"** URL-t
   - Add meg ezt az URL-t a `GOOGLE_CALENDAR_ICS_URL_A/B/C` változókban

**2. Make.com Workflow Beállítása:**

1. Hozz létre új Scenario-t a [Make.com](https://make.com)-ban
2. **Add hozzá a modulokat:**
   - **Webhooks** (trigger) → Custom webhook
   - **Router** → Elosztja az információt apartmanonként
   - **Google Calendar - Create an Event** → Esemény létrehozása
   - **Email** modulok → Értesítések küldése

3. **Google Calendar modul beállítása:**
   - **Connection**: Kapcsolódj a Google fiókodhoz
   - **Calendar**: Válaszd ki a megfelelő apartman naptárt
   - **Summary**: `{{1.guestName}} - {{1.apartment}}`
   - **Start time**: `{{1.checkIn}}`
   - **End time**: `{{1.checkOut}}`
   - **Description**: `Vendég: {{1.guestName}}, Email: {{1.email}}, Telefon: {{1.phone}}, Ár: {{1.totalPrice}} Ft`

4. Másold ki a **webhook URL-t** és add meg a `MAKE_WEBHOOK_URL` változóban

**3. Booking.com ← Google Calendar Szinkronizálás (opcionális):**

Ha azt is szeretnéd, hogy a weboldal foglalások megjelenjenek a Booking.com-on:

1. Booking.com Extranet → **"Naptár"**
2. **"Naptár importálása"** vagy **"Import calendar"**
3. Válaszd: **"Import from URL"**
4. Illeszd be a **Google Calendar ICS URL-t** (GOOGLE_CALENDAR_ICS_URL_A/B/C)
5. Szinkronizálási gyakoriság: **óránként** (Booking.com beállítás)

**Figyelem:** A Booking.com általában óránként ellenőrzi az importált naptárakat, így lehet **1-2 óra késleltetés**.

### Outlook Calendar (Alternatíva)

**1. Outlook Calendar ICS URL megszerzése:**

1. Nyisd meg az [Outlook Calendar](https://outlook.live.com/calendar)-t
2. Hozz létre külön naptárakat minden apartmanhoz:
   - "A Apartman Foglalások"
   - "B Apartman Foglalások"
   - "C Apartman Foglalások"
3. Minden naptárhoz:
   - Kattints a naptár mellett a három pontra (⋮)
   - Válaszd: **"Beállítások és megosztás"**
   - **"Hozzáférési engedélyek"** → **"Nyilvános elérhetővé tétel"**
   - Görgess le a **"Naptár integrálása"** részhez
   - Másold ki a **"Titkos cím iCal formátumban"** URL-t
   - Add meg ezt az URL-t a `OUTLOOK_ICS_URL_A/B/C` változókban

**2. Outlook Calendar szinkronizálása:**

1. Ha az Outlook Calendarot szeretnéd használni alternatívájaként a Google Calendarnak:
2. Illeszd be a `OUTLOOK_ICS_URL_A/B/C` URL-t a rendszerbe
3. Ellenőrizd az elérhetőséget az Outlook Calendaron keresztül

## Deployment

A projekt automatikusan deployolódik Vercel-re minden push után.

1. Vercel-hez csatlakoztatás
2. Environment változók beállítása
3. Automatikus deployment

## API Endpoints

- `POST /api/booking` - Új foglalás létrehozása
- `GET /api/booking?bookingId=...` - Foglalás lekérdezése
- `POST /api/payment` - Fizetés feldolgozása
- `GET /api/availability?apartment=...&startDate=...&endDate=...` - Elérhetőség ellenőrzése (mindkét ICS forrást ellenőrzi)
- `GET /api/availability?action=all` - Minden apartman elérhetőségének lekérdezése

## Licenc

MIT License

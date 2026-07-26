export interface Apartment {
  id: string
  name: string
  description: string
  pricePerNight: number
  maxGuests: number
  bedrooms: number
  bathrooms: number
  area: number
  bookingUrl: string
  images: string[]
  amenities: string[]
  location: {
    address: string
    coordinates: {
      lat: number
      lng: number
    }
  }
  roomDetails?: {
    bedroom1?: string
    bedroom2?: string
    livingRoom?: string
  }
}

export const apartmentData: Apartment[] = [
  {
    id: "a-apartman",
    name: "A-Apartman",
    description:
      "Tágas, légkondicionált, erkélyes-teraszos apartman csendes utcára néző kilátással. 2 hálószoba, nappali, mosogatógéppel és sütővel felszerelt konyha, zuhanyzós fürdőszoba. Külön bejárat, hangszigetelés, akadálymentesített.",
    pricePerNight: 28000,
    maxGuests: 6,
    bedrooms: 2,
    bathrooms: 1,
    area: 61,
    bookingUrl: "https://www.booking.com/hotel/hu/zuiderterras-apartement-a.hu.html",
    images: ["/a-3.jpg", "/a-6.jpg", "/a-1.jpg", "/a-4.jpg"],
    amenities: [
      "Ingyenes WiFi",
      "Légkondicionáló",
      "Felszerelt konyha",
      "Mosogatógép",
      "Sütő",
      "Kávéfőző",
      "TV + streaming",
      "Ingyenes parkolás",
      "Erkély",
      "Terasz",
      "Akadálymentes",
      "Külön bejárat",
      "Hangszigetelés",
      "Önálló bejelentkezés",
    ],
    location: {
      address: "9012 Győr, Öreg Út 21/A",
      coordinates: {
        lat: 47.6875,
        lng: 17.6504,
      },
    },
    roomDetails: {
      bedroom1: "2 egyszemélyes ágy",
      bedroom2: "2 egyszemélyes ágy",
      livingRoom: "1 kanapéágy",
    },
  },
  {
    id: "b-apartman",
    name: "B-Apartman",
    description:
      "Tágas, világos apartman amerikai konyhával és konyhaszigettel, belső udvarra néző terasszal, amely kültéri étkezőként is használható. 2 hálószoba, 1 fürdőszoba, streaming szolgáltatásos TV. Allergiamentes és akadálymentesített.",
    pricePerNight: 27000,
    maxGuests: 5,
    bedrooms: 2,
    bathrooms: 1,
    area: 61,
    bookingUrl: "https://www.booking.com/hotel/hu/deli-terasz.hu.html",
    images: ["/b-1.jpg", "/b-6.jpg", "/b-4.jpg", "/b-8.jpg"],
    amenities: [
      "Ingyenes WiFi",
      "Légkondicionáló",
      "Amerikai konyha konyhaszigettel",
      "Kávéfőző",
      "Hűtőszekrény",
      "TV + streaming",
      "Ingyenes parkolás",
      "Erkély",
      "Terasz (kültéri étkező)",
      "Akadálymentes",
      "Allergiamentes",
      "Csomagmegőrző",
      "Önálló bejelentkezés",
    ],
    location: {
      address: "9012 Győr, Öreg Út 21/B",
      coordinates: {
        lat: 47.6875,
        lng: 17.6504,
      },
    },
    roomDetails: {
      bedroom1: "1 nagy franciaágy",
      bedroom2: "2 egyszemélyes ágy",
    },
  },
  {
    id: "c-apartman",
    name: "C-Apartman",
    description:
      "Légkondicionált, teraszos apartman belső udvarra néző kilátással. 2 hálószoba, 1 fürdőszoba, teljesen felszerelt konyha, streaming szolgáltatásos TV. Minden ablakon redőny — csendes, nyugodt pihenéshez.",
    pricePerNight: 26000,
    maxGuests: 5,
    bedrooms: 2,
    bathrooms: 1,
    area: 60,
    bookingUrl: "https://www.booking.com/hotel/hu/deli-terasz-c-apartman-free-parking-self-check-in-anytime.hu.html",
    images: ["/c-8.jpg", "/c-9.jpg", "/c-5.jpg", "/c-6.jpg"],
    amenities: [
      "Ingyenes WiFi",
      "Légkondicionáló",
      "Felszerelt konyha",
      "Kávéfőző",
      "Hűtőszekrény",
      "TV + streaming",
      "Ingyenes parkolás",
      "Erkély",
      "Terasz (kültéri étkező)",
      "Redőnyök",
      "Önálló bejelentkezés",
    ],
    location: {
      address: "9012 Győr, Öreg Út 21/C",
      coordinates: {
        lat: 47.6875,
        lng: 17.6504,
      },
    },
    roomDetails: {
      bedroom1: "2 egyszemélyes ágy",
      bedroom2: "1 egyszemélyes ágy",
      livingRoom: "1 kanapéágy",
    },
  },
]

// Backward compatibility export
export const apartments = apartmentData

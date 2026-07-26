import Link from "next/link"
import { Home, Search, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"

export const metadata = {
  title: "Az oldal nem található (404) | Déli Terasz Apartmanok",
  robots: { index: false, follow: true },
}

// Egyedi 404 oldal — a látogató ne kerüljön zsákutcába
export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center bg-white rounded-xl shadow-sm p-8 sm:p-10">
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <span className="text-white font-bold text-xl">DT</span>
        </div>

        <p className="text-5xl font-bold text-blue-600 mb-3">404</p>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Ez az oldal nem található</h1>
        <p className="text-gray-600 mb-8">
          Elképzelhető, hogy a keresett oldal megszűnt vagy a hivatkozás elavult. Az alábbi gombokkal
          visszatalál a foglaláshoz.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <Link href="/">
              <Home className="h-4 w-4 mr-2" />
              Főoldal
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/apartmanok">
              <Search className="h-4 w-4 mr-2" />
              Apartmanok
            </Link>
          </Button>
          <Button asChild variant="outline">
            <a href="tel:+36301499009">
              <Phone className="h-4 w-4 mr-2" />
              Hívás
            </a>
          </Button>
        </div>
      </div>
    </div>
  )
}

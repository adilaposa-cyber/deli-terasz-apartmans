"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { translations } from "@/lib/translations"
import { LanguageSelector } from "@/components/language-selector"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, X, ChevronLeft, ChevronRight } from "lucide-react"
import { ScrollReveal } from "@/components/scroll-reveal"

export default function GalleryPage() {
  const { language } = useLanguage()
  const t = translations[language]
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  const categories = [
    { id: "all", name: "Összes", nameEn: "All", nameGe: "Alle", nameDu: "Alle" },
    { id: "apartment-a", name: "A Apartman", nameEn: "Apartment A", nameGe: "Wohnung A", nameDu: "Appartement A" },
    { id: "apartment-b", name: "B Apartman", nameEn: "Apartment B", nameGe: "Wohnung B", nameDu: "Appartement B" },
    { id: "apartment-c", name: "C Apartman", nameEn: "Apartment C", nameGe: "Wohnung C", nameDu: "Appartement C" },
    { id: "exterior", name: "Épület külső", nameEn: "Exterior", nameGe: "Außenansicht", nameDu: "Buitenkant" },
    { id: "parking", name: "Parkoló", nameEn: "Parking", nameGe: "Parkplatz", nameDu: "Parkeren" },
  ]

  const apartmentImageCounts = { a: 19, b: 19, c: 19 } as const
  const apartmentNames = { a: "A Apartman", b: "B Apartman", c: "C Apartman" } as const

  const images = [
    ...(["a", "b", "c"] as const).flatMap((prefix, aptIndex) =>
      Array.from({ length: apartmentImageCounts[prefix] }, (_, i) => ({
        id: (aptIndex + 1) * 100 + i + 1,
        src: `/${prefix}-${i + 1}.jpg`,
        alt: `${apartmentNames[prefix]} - ${i + 1}. kép`,
        category: `apartment-${prefix}`,
        title: apartmentNames[prefix],
      })),
    ),
    {
      id: 901,
      src: "/epuletkulso.jpg",
      alt: "Épület külső",
      category: "exterior",
      title: "Épület külső nézet",
    },
    {
      id: 902,
      src: "/parkolo.jpg",
      alt: "Parkoló",
      category: "parking",
      title: "Parkoló terület",
    },
  ]

  const filteredImages = selectedCategory === "all" ? images : images.filter((img) => img.category === selectedCategory)

  const openLightbox = (index: number) => {
    setSelectedImage(index)
  }

  const closeLightbox = () => {
    setSelectedImage(null)
  }

  const nextImage = () => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage + 1) % filteredImages.length)
    }
  }

  const prevImage = () => {
    if (selectedImage !== null) {
      setSelectedImage(selectedImage === 0 ? filteredImages.length - 1 : selectedImage - 1)
    }
  }

  const getCategoryName = (category: (typeof categories)[0]) => {
    if (language === "en") return category.nameEn
    if (language === "de") return category.nameGe
    if (language === "nl") return category.nameDu
    return category.name
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
            >
              {getCategoryName(category)}
            </Button>
          ))}
        </div>

        {/* Image Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredImages.map((image, index) => (
            <ScrollReveal key={image.id} delay={(index % 3) * 100}>
              <Card className="overflow-hidden cursor-pointer hover-lift img-zoom h-full">
                <CardContent className="p-0">
                  <div className="relative aspect-video overflow-hidden">
                    <Image
                      src={image.src || "/placeholder.svg"}
                      alt={image.alt}
                      fill
                      className="object-cover"
                      onClick={() => openLightbox(index)}
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="text-xs">
                        {getCategoryName(categories.find((cat) => cat.id === image.category) || categories[0])}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900">{image.title}</h3>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>

        {/* Empty State */}
        {filteredImages.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {language === "hu"
                ? "Nincs kép ebben a kategóriában."
                : language === "en"
                  ? "No images in this category."
                  : language === "de"
                    ? "Keine Bilder in dieser Kategorie."
                    : "Geen afbeeldingen in deze categorie."}
            </p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedImage !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
          <div className="relative max-w-4xl max-h-full p-4">
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 text-white hover:bg-white/20 z-10"
              onClick={closeLightbox}
            >
              <X className="h-6 w-6" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20"
              onClick={prevImage}
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20"
              onClick={nextImage}
            >
              <ChevronRight className="h-8 w-8" />
            </Button>

            <div className="relative">
              <Image
                src={filteredImages[selectedImage].src || "/placeholder.svg"}
                alt={filteredImages[selectedImage].alt}
                width={800}
                height={600}
                className="max-w-full max-h-[80vh] object-contain"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <h3 className="text-white font-semibold text-lg">{filteredImages[selectedImage].title}</h3>
                <p className="text-white/80 text-sm">
                  {selectedImage + 1} / {filteredImages.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

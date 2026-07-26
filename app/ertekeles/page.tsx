"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/language-context"
import { translations } from "@/lib/translations"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { ArrowLeft, Star, User, Calendar, CheckCircle } from 'lucide-react'
import { LanguageSelector } from "@/components/language-selector"
import { ScrollReveal } from "@/components/scroll-reveal"

interface Review {
  id: string
  name: string
  rating: number
  comment: string
  date: string
  apartment: string
  verified: boolean
}

export default function ReviewsPage() {
  const { language } = useLanguage()
  const t = translations[language]
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    rating: 5,
    comment: "",
    apartment: "",
  })

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      const response = await fetch("/api/reviews")
      const data = await response.json()

      if (data.success) {
        setReviews(data.reviews)
        setAverageRating(data.averageRating)
        setTotalReviews(data.totalReviews)
      }
    } catch (error) {
      console.error("Error fetching reviews:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!formData.apartment) {
      setFeedback({ type: "error", message: "Kérjük válassza ki, melyik apartmanban szállt meg!" })
      return
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        setFormData({ name: "", email: "", rating: 5, comment: "", apartment: "" })
        setShowForm(false)
        setFeedback({ type: "success", message: "Köszönjük! Értékelését sikeresen rögzítettük." })
        fetchReviews()
      } else {
        setFeedback({ type: "error", message: data.message || "Hiba történt az értékelés elküldése során" })
      }
    } catch (error) {
      console.error("Error submitting review:", error)
      setFeedback({ type: "error", message: "Hiba történt az értékelés elküldése során" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStars = (rating: number, size: "sm" | "lg" = "sm") => {
    const sizeClass = size === "lg" ? "h-6 w-6" : "h-4 w-4"
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`${sizeClass} ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
          />
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Betöltés közben is legyen navigáció — ne ragadjon be a látogató */}
        <SiteHeader />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <div className="animate-spin rounded-full h-20 w-20 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-lg text-gray-600">{t.reviewsPage.basedOn ? "..." : ""}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Visszajelzés */}
        {feedback && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm ${
              feedback.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Statistics */}
        <div className="bg-white rounded-lg p-8 mb-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            {renderStars(Math.round(averageRating), "lg")}
            <span className="text-3xl font-bold text-gray-900">{averageRating}</span>
          </div>
          <p className="text-gray-600">{totalReviews} {t.reviewsPage.basedOn}</p>
        </div>

        {/* Review Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{t.reviewsPage.formTitle}</CardTitle>
              <CardDescription>{t.reviewsPage.formSub}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.reviewsPage.name}</label>
                    <Input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={t.reviewsPage.namePlaceholder}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.reviewsPage.emailLabel}</label>
                    <Input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.reviewsPage.apartmentLabel}</label>
                    <Select
                      value={formData.apartment}
                      onValueChange={(value) => setFormData({ ...formData, apartment: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t.reviewsPage.selectApartment} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A Apartman">A Apartman</SelectItem>
                        <SelectItem value="B Apartman">B Apartman</SelectItem>
                        <SelectItem value="C Apartman">C Apartman</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.reviewsPage.ratingLabel}</label>
                    <Select
                      value={formData.rating.toString()}
                      onValueChange={(value) => setFormData({ ...formData, rating: Number.parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 csillag - Kiváló</SelectItem>
                        <SelectItem value="4">4 csillag - Jó</SelectItem>
                        <SelectItem value="3">3 csillag - Átlagos</SelectItem>
                        <SelectItem value="2">2 csillag - Gyenge</SelectItem>
                        <SelectItem value="1">1 csillag - Rossz</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.reviewsPage.comment}</label>
                  <Textarea
                    required
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    placeholder={t.reviewsPage.commentPlaceholder}
                    rows={4}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? t.reviewsPage.submitting : t.reviewsPage.submit}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Reviews List */}
        <div className="space-y-6">
          {reviews.map((review, index) => (
            <ScrollReveal key={review.id} delay={Math.min(index, 3) * 80}>
            <Card className="hover-lift">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 rounded-full p-2">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-900">{review.name}</h3>
                        {review.verified && (
                          <Badge variant="secondary" className="text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {t.reviewsPage.verified}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        {renderStars(review.rating)}
                        <span className="text-sm text-gray-500">{review.apartment}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-1" />
                    {new Date(review.date).toLocaleDateString("hu-HU")}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{review.comment}</p>
              </CardContent>
            </Card>
            </ScrollReveal>
          ))}
        </div>

        {reviews.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">{t.reviewsPage.noReviews}</p>
            <Button className="mt-4" onClick={() => setShowForm(true)}>
              {t.reviewsPage.beFirst}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

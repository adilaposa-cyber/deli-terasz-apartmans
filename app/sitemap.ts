import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  const lastModified = new Date()

  return [
    { url: `${base}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/apartmanok`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/apartmanok/a-apartman`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/apartmanok/b-apartman`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/apartmanok/c-apartman`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/foglalas`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/galeria`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/szolgaltatasok`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/ertekeles`, lastModified, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/gyik`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/kapcsolat`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/aszf`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/impresszum`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/adatvedelmi-tajekoztato`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ]
}

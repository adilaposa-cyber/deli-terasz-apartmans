// Bemutatóvideó generálás: Ken Burns effekt + áttűnések, 1080p, ~37 mp
import { spawnSync } from "child_process"
import ffmpegPath from "ffmpeg-static"

const SLIDES = [
  "public/b-8.jpg",  // udvar-terasz nyitókép (felülről)
  "public/a-3.jpg",  // A nappali
  "public/a-6.jpg",  // A konyha-étkező
  "public/a-1.jpg",  // A hálószoba
  "public/a-16.jpg", // A másik háló
  "public/b-1.jpg",  // B franciaágyas háló
  "public/c-8.jpg",  // C nappali
  "public/c-9.jpg",  // C nappali 2
  "public/c-13.jpg", // C nappali 3
  "public/c-1.jpg",  // záró: udvar
]

const DUR = 4 // mp / kép
const FADE = 0.8 // áttűnés hossza
const FPS = 30

const args = []
for (const s of SLIDES) {
  // Egyetlen képkocka megy be — a zoompan d paramétere sokszorozza fel DUR*FPS kockára
  args.push("-i", s)
}

// Ken Burns: felskálázás (jitter ellen), majd lassú zoom, váltakozó irányban
const parts = []
for (let i = 0; i < SLIDES.length; i++) {
  const zoomIn = i % 2 === 0
  const z = zoomIn
    ? `min(1+0.0007*on,1.085)`
    : `max(1.085-0.0007*on,1.0)`
  parts.push(
    `[${i}:v]scale=3840:2160:force_original_aspect_ratio=increase,crop=3840:2160,` +
      `zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${DUR * FPS}:s=1280x720:fps=${FPS},` +
      `setsar=1[v${i}]`,
  )
}

// Áttűnés-lánc
let prev = `v0`
for (let i = 1; i < SLIDES.length; i++) {
  const out = i === SLIDES.length - 1 ? "vout" : `x${i}`
  const offset = (i * (DUR - FADE)).toFixed(2)
  parts.push(`[${prev}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${offset}[${out}]`)
  prev = out
}
parts.push(`[vout]format=yuv420p[final]`)

args.push(
  "-filter_complex", parts.join(";"),
  "-map", "[final]",
  "-c:v", "libx264",
  "-crf", "26",
  "-preset", "medium",
  "-movflags", "+faststart",
  "-y", "public/bemutato.mp4",
)

console.log("🎬 Videó renderelése indul...")
const result = spawnSync(ffmpegPath, args, { stdio: ["ignore", "inherit", "pipe"] })
if (result.status !== 0) {
  console.error(result.stderr?.toString().slice(-3000))
  process.exit(1)
}
console.log("✅ public/bemutato.mp4 kész")

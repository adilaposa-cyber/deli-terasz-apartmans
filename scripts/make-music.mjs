// Saját generálású, jogdíjmentes háttérzene a bemutatóvideóhoz (v2 — recsegésmentes).
// Minden oszcillátor GLOBÁLIS időn fut (nincs fázisugrás), az akkordok
// emelt-koszinusz ablakkal úsznak át egymásba — kattanás kizárva.
import { writeFileSync } from "fs"

const SR = 44100
const DUR = 33
const N = SR * DUR

const freq = (semisFromA4) => 440 * Math.pow(2, semisFromA4 / 12)

// Akkordmenet: Cmaj9 – Am9 – Fmaj9 – G6/9
const chords = [
  { root: -21, intervals: [0, 4, 7, 11, 14] },
  { root: -24, intervals: [0, 3, 7, 10, 14] },
  { root: -16, intervals: [0, 4, 7, 11, 14] },
  { root: -14, intervals: [0, 4, 7, 9, 14] },
]
const SEG = DUR / chords.length // 8.25 s
const FADE = 3 // átúszás hossza (s)

// Lágy akkord-ablak: emelt-koszinusz fel/lefutás, szomszédokkal átfedésben
function chordWindow(t, c) {
  const start = c * SEG
  const end = start + SEG
  const a = start - FADE / 2
  const b = end + FADE / 2
  if (t <= a || t >= b) return 0
  if (t < a + FADE) return 0.5 * (1 - Math.cos((Math.PI * (t - a)) / FADE))
  if (t > b - FADE) return 0.5 * (1 - Math.cos((Math.PI * (b - t)) / FADE))
  return 1
}

const left = new Float64Array(N)
const right = new Float64Array(N)

// --- Pad + basszus: folyamatos fázisú oszcillátorok, akkord-ablakkal súlyozva ---
for (let c = 0; c < chords.length; c++) {
  const { root, intervals } = chords[c]
  const voices = []
  for (const semi of intervals) {
    voices.push({ f: freq(root + semi), amp: 0.042 })
  }
  voices.push({ f: freq(root - 12), amp: 0.06 }) // basszus

  // az ablak tartománya (mintákban)
  const i0 = Math.max(0, Math.floor((c * SEG - FADE / 2) * SR))
  const i1 = Math.min(N, Math.ceil(((c + 1) * SEG + FADE / 2) * SR))

  for (const { f, amp } of voices) {
    const wL = 2 * Math.PI * f * 1.0012 // enyhe elhangolás balra
    const wR = 2 * Math.PI * f * 0.9988 // és jobbra — széles, lágy hangzás
    for (let i = i0; i < i1; i++) {
      const t = i / SR
      const env = chordWindow(t, c)
      if (env === 0) continue
      const trem = 1 + 0.06 * Math.sin(2 * Math.PI * 0.13 * t)
      const e = env * trem * amp
      left[i] += (Math.sin(wL * t) * 0.6 + Math.sin(wL * 2 * t) * 0.07) * e
      right[i] += (Math.sin(wR * t + Math.PI / 4) * 0.6 + Math.sin(wR * 2 * t + Math.PI / 4) * 0.07) * e
    }
  }
}

// --- "Zongora" pötty-réteg: lágy, 25 ms felfutással (nincs kattanás) ---
const melodyPattern = [0, 2, 4, 1, 3, 2, 0, 4, 1, 2, 3, 0, 2, 1, 4, 0]
let noteCount = 0
for (let start = 1.2; start < DUR - 3; start += 2.0625) {
  const chordIdx = Math.min(chords.length - 1, Math.floor(start / SEG))
  const { root, intervals } = chords[chordIdx]
  const pick = melodyPattern[noteCount % melodyPattern.length] % intervals.length
  const f = freq(root + intervals[pick] + 24)
  const w = 2 * Math.PI * f
  const pan = 0.35 + 0.3 * Math.sin(noteCount * 1.7)
  const i0 = Math.floor(start * SR)
  const i1 = Math.min(N, i0 + Math.floor(2.4 * SR))
  for (let i = i0; i < i1; i++) {
    const t = i / SR
    const tl = t - start // lokális idő csak a burkolónak — az oszcillátor globális
    const env = Math.exp(-tl * 2.0) * (tl < 0.025 ? tl / 0.025 : 1)
    const s = (Math.sin(w * t) * 0.7 + Math.sin(w * 2 * t) * 0.15 + Math.sin(w * 3 * t) * 0.05) * env * 0.08
    left[i] += s * (1 - pan)
    right[i] += s * pan
  }
  noteCount++
}

// --- Tér: két tiszta echo-csap PILLANATFELVÉTELRŐL (nem rekurzív → nem torzul) ---
const snapL = Float64Array.from(left)
const snapR = Float64Array.from(right)
const d1 = Math.floor(0.27 * SR)
const d2 = Math.floor(0.54 * SR)
for (let i = 0; i < N; i++) {
  if (i >= d1) {
    left[i] += snapR[i - d1] * 0.18
    right[i] += snapL[i - d1] * 0.18
  }
  if (i >= d2) {
    left[i] += snapL[i - d2] * 0.07
    right[i] += snapR[i - d2] * 0.07
  }
}

// --- Normalizálás ---
let peak = 0
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]))
const gain = 0.55 / peak
for (let i = 0; i < N; i++) {
  left[i] *= gain
  right[i] *= gain
}

// --- Kattanás-detektor: a legnagyobb minta-ugrás mérése ---
let maxJump = 0
for (let i = 1; i < N; i++) {
  maxJump = Math.max(maxJump, Math.abs(left[i] - left[i - 1]), Math.abs(right[i] - right[i - 1]))
}
console.log(`🔎 Legnagyobb minta-ugrás: ${maxJump.toFixed(4)} (kattanás/recsegés kb. 0.2 felett hallható)`)
if (maxJump > 0.15) {
  console.error("❌ A hullám nem elég sima — nem írom ki!")
  process.exit(1)
}

// --- 16 bites sztereó WAV ---
const data = Buffer.alloc(N * 4)
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), i * 4)
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), i * 4 + 2)
}
const header = Buffer.alloc(44)
header.write("RIFF", 0)
header.writeUInt32LE(36 + data.length, 4)
header.write("WAVE", 8)
header.write("fmt ", 12)
header.writeUInt32LE(16, 16)
header.writeUInt16LE(1, 20)
header.writeUInt16LE(2, 22)
header.writeUInt32LE(SR, 24)
header.writeUInt32LE(SR * 4, 28)
header.writeUInt16LE(4, 32)
header.writeUInt16LE(16, 34)
header.write("data", 36)
header.writeUInt32LE(data.length, 40)
writeFileSync("zene.wav", Buffer.concat([header, data]))
console.log("✅ zene.wav kész (v2 — folyamatos fázis, recsegésmentes)")

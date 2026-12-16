#!/usr/bin/env node
/**
 * The fogón's bonfire, cut from the "Fogón serrano" engraving for the band's animated fire
 * (components/fogon/fire.tsx). Only the bonfire is kept, and it is split in layers so the
 * flames can move over an untouched hearth:
 *
 *   hogar.webp        the hearth with the flames painted out (the stone behind them is cloned
 *                     from the alcove wall beside the fire), alpha fading out at the edges
 *   llamas.webp       only the flames, same frame, soft alpha; the logs in front stay in the hearth
 *   fogon-noche.webp  a still: hearth + flames under night light, the first paint and the
 *                     fallback without WebGL (same light formula as the shader at full level)
 *
 * The flames are found by colour (saturated orange, bright yellow and white cores) inside the
 * hearth; specks on the stones are dropped. Crop and hearth box are in the source's pixels:
 * change them if the engraving is replaced.
 *
 * Usage: node scripts/fogon-art.mjs [source.png] [outDir] [--preview]
 */
import fs from "node:fs"
import sharp from "sharp"

const SRC = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "docs/design/hitos/Fogón serrano.png"
const OUT = process.argv[3] && !process.argv[3].startsWith("--") ? process.argv[3] : "public/fogon"
const PREVIEW = process.argv.includes("--preview")
const C = { left: 540, top: 300, width: 500, height: 400 }        // just the bonfire
const FL = { cx: 252, cy: 180, rx: 92, ry: 125 }                   // where flames can be, crop coords
const clamp = (x) => Math.max(0, Math.min(1, x))
function boxBlur(a, w, h, r) {
  const out = new Float32Array(a.length), tmp = new Float32Array(a.length)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < w) { s += a[y * w + xx]; n++ } } tmp[y * w + x] = s / n }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < h) { s += tmp[yy * w + x]; n++ } } out[y * w + x] = s / n }
  return out
}
async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  const { data: px, info } = await sharp(SRC).extract(C).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info, n = w * h
  // 1. how much each pixel looks like flame, inside the hearth only
  const raw = new Float32Array(n)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2]
    const d = Math.hypot((x - FL.cx) / FL.rx, (y - FL.cy) / FL.ry)
    // the front stones are light too: nothing below the logs' bed counts as flame
    const inside = clamp((1 - d) / 0.12) * clamp((288 - y) / 10)
    const sat = (r - b) / Math.max(1, r)
    const orange = clamp((r - 205) / 30) * clamp((sat - 0.5) / 0.15) * clamp((g - 70) / 40)
    const yellow = clamp((r - 226) / 14) * clamp((g - 182) / 30) * clamp((r - b - 18) / 20)
    const lum = 0.3 * r + 0.59 * g + 0.11 * b
    const white = clamp((lum - 216) / 14)
    raw[i] = inside * Math.max(orange, yellow, white)
  }
  // 2. clean: specks go, flame bodies stay; then a soft edge
  const grown = boxBlur(raw, w, h, 2)
  let m = new Float32Array(n)
  for (let i = 0; i < n; i++) m[i] = clamp((grown[i] - 0.22) / 0.3) * clamp(raw[i] * 1.6 + grown[i])
  m = boxBlur(m, w, h, 1)
  // 3. paint the flames out of the hearth. It loses a little more than the flames (their ink
  // outlines too), so nothing ghosts when they move or shrink, and fades back in over a few pixels.
  // The hole is filled with the alcove wall beside the fire (never with flame), a little darker.
  const dil = boxBlur(Float32Array.from(m, (v) => (v > 0.02 ? 1 : 0)), w, h, 5)
  const holeSoft = Float32Array.from(dil, (v) => clamp(v * 3))
  const cloneFrom = (x, y) => {
    for (const dx of [190, -150, 230, -110, 130]) {
      const sx = x + dx
      if (sx < 0 || sx >= w) continue
      if (holeSoft[y * w + sx] === 0) return y * w + sx
    }
    return y * w + Math.min(w - 1, x + 190)
  }
  const hearth = Buffer.alloc(n * 4), flames = Buffer.alloc(n * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = holeSoft[i], si = cloneFrom(x, y)
    for (let c = 0; c < 3; c++) {
      const painted = Math.min(255, px[si * 3 + c] * 0.78)
      hearth[i * 4 + c] = Math.round(px[i * 3 + c] * (1 - a) + painted * a)
      flames[i * 4 + c] = px[i * 3 + c]
    }
    // the bonfire fades into the night at the edges (centre a bit low: the hearth's floor)
    const d = Math.hypot((x - w / 2) / (w * 0.5), (y - h * 0.56) / (h * 0.52))
    hearth[i * 4 + 3] = Math.round(255 * clamp((1 - d) / 0.42))
    flames[i * 4 + 3] = Math.round(255 * m[i])
  }
  const save = (buf, name) => sharp(buf, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${OUT}/${name}`)
  await save(hearth, "hogar.webp")
  await save(flames, "llamas.webp")
  // 4. the still: night light around the fire, flames on top (same formula as the shader at full level)
  const still = Buffer.alloc(n * 4)
  const LX = 0.5, LY = 0.52, RAD = 0.55
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x
    const d = Math.hypot((x / w - LX) * (w / h), y / h - LY)
    const L = 1 - Math.min(1, Math.max(0, (d - RAD * 0.25) / (RAD * 0.75)))
    const lit = [1.08, 0.86, 0.64], night = [0.2, 0.14, 0.16]
    const glow = Math.exp((-d * d) / (RAD * RAD * 0.12)) * 0.35
    const fa = m[i]
    for (let c = 0; c < 3; c++) {
      const base = hearth[i * 4 + c] * (night[c] + (lit[c] - night[c]) * L) + 255 * [1, 0.55, 0.2][c] * glow
      still[i * 4 + c] = Math.round(Math.min(255, base * (1 - fa) + px[i * 3 + c] * fa))
    }
    still[i * 4 + 3] = Math.round(Math.min(255, hearth[i * 4 + 3] + 255 * fa * (1 - hearth[i * 4 + 3] / 255)))
  }
  await save(still, "fogon-noche.webp")
  // previews on the band's night colour
  if (PREVIEW) for (const name of ["hogar.webp", "llamas.webp", "fogon-noche.webp"]) {
    await sharp({ create: { width: w, height: h, channels: 4, background: "#160c10" } }).composite([{ input: `${OUT}/${name}` }]).png().toFile(`${OUT}/preview-${name.replace(".webp", ".png")}`)
  }
  for (const f of ["hogar.webp", "llamas.webp", "fogon-noche.webp"]) console.log(`${OUT}/${f}`, `${Math.round(fs.statSync(`${OUT}/${f}`).size / 1024)} KB`)
}

main()

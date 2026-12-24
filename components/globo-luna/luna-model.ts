/**
 * Pure helpers for the GloboLuna: where the Moon and the Sun stand straight overhead, the Moon's path
 * over the Earth around Christmas 2026, Córdoba's moonrises, the story the animation tells and how fast
 * it plays. No DOM and no canvas, so they're tested on their own.
 * Degrees everywhere; longitude positive east; times are epoch milliseconds. No d3 here either (jest
 * can't load it), so the two bits of sphere math it would give are written out below.
 */
import { CORDOBA, compass } from "@/lib/astro/chart"
import { gmst, moonAltAz, moonIllumination, moonRaDec, nextPhase } from "@/lib/astro/moon"
import { dayOfYear, equationOfTime, solarDeclination } from "@/lib/astro/sun"

export const MIN = 60_000
export const HOUR = 60 * MIN
/** Argentina's clock, UTC−3 all year */
const ART = -3

export type LonLat = [number, number]

/** What the animation shows: from the evening of Tuesday 22 (the night the Moon looked full) to the small hours of Christmas. */
export const WINDOW = { from: Date.UTC(2026, 11, 22, 21, 30), to: Date.UTC(2026, 11, 25, 6, 30) }

/** The view rests here: Argentina in the lower half, the Moon's northern path across the upper half. */
export const VIEW_CENTER: LonLat = [-62, -12]

export const PLACE = { name: "Córdoba", lon: CORDOBA.lon, lat: CORDOBA.lat }

const DEG = 180 / Math.PI
const RAD = Math.PI / 180
const norm180 = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180

/** Angle between two points on the sphere, in degrees (haversine). */
export function arcDegrees(a: LonLat, b: LonLat): number {
	const dLat = (b[1] - a[1]) * RAD
	const dLon = (b[0] - a[0]) * RAD
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2
	return 2 * Math.asin(Math.min(1, Math.sqrt(h))) * DEG
}

/** The spot where the Moon is straight overhead: latitude is its declination, longitude its right ascension minus sidereal time. */
export function subLunar(ms: number): LonLat {
	const { ra, dec } = moonRaDec(ms)
	return [norm180(ra - gmst(ms)), dec]
}

/** The spot where the Sun is straight overhead (NOAA declination and equation of time, ~0.1°). */
export function subSolar(ms: number): LonLat {
	const d = new Date(ms)
	const doy = dayOfYear(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
	const hour = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600
	return [norm180(-15 * (hour - 12 + equationOfTime(doy, hour) / 60)), solarDeclination(doy, hour)]
}

/** The Sun's altitude at a place, in degrees (geometric, no refraction). */
export function sunAltitude(place: { lon: number; lat: number }, ms: number): number {
	return 90 - arcDegrees([place.lon, place.lat], subSolar(ms))
}

export type TrackPoint = { t: number; p: LonLat }

/** The Moon's ground track: where it stands overhead, every `stepMin` minutes. */
export function moonTrack(from: number, to: number, stepMin = 10): TrackPoint[] {
	const pts: TrackPoint[] = []
	for (let t = from; t <= to; t += stepMin * MIN) pts.push({ t, p: subLunar(t) })
	return pts
}

/** Altitude of the Moon's centre at moonrise and moonset: refraction plus its semi-diameter, below the horizon. */
const RISE_ALT = -0.83
/** The Sun's centre at sunset, the same way. */
const SET_ALT = -0.833

/** First instant in [from, to] when f goes from below `level` to above (up) or the other way; to the second. */
function crossing(f: (t: number) => number, level: number, from: number, to: number, up: boolean, step = 5 * MIN): number | null {
	let prev = f(from) - level
	for (let t = from + step; t <= to; t += step) {
		const cur = f(t) - level
		if (up ? prev < 0 && cur >= 0 : prev >= 0 && cur < 0) {
			let a = t - step
			let b = t
			while (b - a > 1000) {
				const mid = (a + b) / 2
				const v = f(mid) - level
				if (up ? v < 0 : v >= 0) a = mid
				else b = mid
			}
			return Math.round((a + b) / 2)
		}
		prev = cur
	}
	return null
}

const moonAlt = (t: number) => moonAltAz(PLACE, t).alt
export const moonriseAfter = (t: number, within = 30 * HOUR) => crossing(moonAlt, RISE_ALT, t, t + within, true)
export const moonsetAfter = (t: number, within = 30 * HOUR) => crossing(moonAlt, RISE_ALT, t, t + within, false)
export const sunsetAfter = (t: number, within = 30 * HOUR) => crossing((s) => sunAltitude(PLACE, s), SET_ALT, t, t + within, false)

/** The highest the Moon gets over Córdoba after `t` (within a day), to the minute. */
export function moonCulmination(t: number): { t: number; alt: number; az: number } {
	let best = { t, ...moonAltAz(PLACE, t) }
	for (let s = t; s <= t + 26 * HOUR; s += 2 * MIN) {
		const here = moonAltAz(PLACE, s)
		if (here.alt > best.alt) best = { t: s, ...here }
		// past the top and already going down for an hour: done
		else if (best.alt > 0 && s - best.t > HOUR) break
	}
	return best
}

/* ---------- Argentina's clock ---------- */

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
const pad2 = (n: number) => String(n).padStart(2, "0")

/** An instant on Argentina's clock: weekday, day, month and "HH:MM". */
export function argClock(ms: number): { weekday: string; day: number; month: string; time: string } {
	const d = new Date(ms + ART * HOUR)
	return { weekday: WEEKDAYS[d.getUTCDay()], day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], time: `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}` }
}

/** Midnights on Argentina's clock inside [from, to]: where the day ticks go. */
export function argMidnights(from: number, to: number): number[] {
	const first = Math.ceil((from + ART * HOUR) / (24 * HOUR)) * 24 * HOUR - ART * HOUR
	const res: number[] = []
	for (let t = first; t <= to; t += 24 * HOUR) res.push(t)
	return res
}

const COMPASS_WORDS: Record<string, string> = { N: "norte", NE: "noreste", E: "este", SE: "sureste", S: "sur", SO: "suroeste", O: "oeste", NO: "noroeste" }
export const compassWord = (az: number) => COMPASS_WORDS[compass(az)]

/* ---------- the story ---------- */

export type Beat = { t: number; title: string; text: string }

/**
 * The moments the animation slows down for, with what to say there. Times are worked out, not typed:
 * the tests check that the story holds (the Moon rose before sunset on the 22nd and after it on the 24th).
 */
export function story(): Beat[] {
	const c = (t: number) => argClock(t).time
	const rise22 = moonriseAfter(WINDOW.from - 3 * HOUR)!
	const sunset22 = sunsetAfter(WINDOW.from - 3 * HOUR)!
	const full = nextPhase(WINDOW.from, 180)
	const sunset24 = sunsetAfter(Date.UTC(2026, 11, 24, 15))!
	const rise24 = moonriseAfter(sunset24 - 3 * HOUR)!
	const riseAz = moonAltAz(PLACE, rise24).az
	const midnight = Date.UTC(2026, 11, 25, 3)
	const atMidnight = moonAltAz(PLACE, midnight)
	const top = moonCulmination(midnight)
	const late = Math.round((rise24 - sunset24) / MIN)
	return [
		{
			t: rise22,
			title: `Martes 22, ${c(rise22)}`,
			text: `En ${PLACE.name} sale la Luna, casi llena, antes de que se ponga el Sol (${c(sunset22)}).`,
		},
		{ t: full, title: `Miércoles 23, ${c(full)}`, text: "Luna llena. Fijate qué lejos al norte pasa." },
		{
			t: sunset24,
			title: `Nochebuena, ${c(sunset24)}`,
			text: `Se pone el Sol en ${PLACE.name} y la Luna no está: todavía no llegó al horizonte.`,
		},
		{
			t: rise24,
			title: `${c(rise24)}`,
			text: `Recién ahora asoma, por el ${compassWord(riseAz)}, ${late} minutos después de que se fue el Sol.`,
		},
		{
			t: midnight,
			title: "Las doce: el brindis",
			text: `La Luna está bajita, a ${Math.round(atMidnight.alt)}° sobre el horizonte, al ${compassWord(atMidnight.az)}.`,
		},
		{
			t: top.t,
			title: `${c(top.t)}`,
			text: `Lo más alto que llega esta noche: ${Math.round(top.alt)}°. Justo debajo de ella está el Atlántico, entre Puerto Rico y las Bermudas.`,
		},
	]
}

/** The beat to show at `t`: from a little before it until a few hours later (until the next one starts). */
export function beatAt(beats: Beat[], t: number, lead = 20 * MIN, hold = 3 * HOUR): number {
	for (let i = beats.length - 1; i >= 0; i--) {
		if (t >= beats[i].t - lead) return t <= beats[i].t + hold ? i : -1
	}
	return -1
}

/* ---------- playback ---------- */

/** Simulated milliseconds per real millisecond, between beats: an hour of sky in 0,4 seconds. */
export const BASE_RATE = HOUR / 400
/** How much the clock slows down at a beat, and over how long a stretch around it. */
const SLOW = 0.86
const SLOW_SPAN = 45 * MIN

/** The playback speed at `t`: the base rate, slowed down near each beat so its caption can be read. */
export function playRate(t: number, beats: Beat[]): number {
	let slow = 0
	for (const b of beats) slow = Math.max(slow, Math.exp(-(((t - b.t) / SLOW_SPAN) ** 2)))
	return BASE_RATE * (1 - SLOW * slow)
}

/** The beat whose moment the clock passes going from `a` to `b` (a < its time ≤ b), or −1. */
export function beatCrossed(beats: Beat[], a: number, b: number): number {
	return beats.findIndex((beat) => a < beat.t && beat.t <= b)
}

/**
 * How long the clock nearly stops at a beat, in real milliseconds, so its card can be read without
 * rushing: about a quarter of a second a word, never under three seconds.
 */
export function readingTime(beat: Beat): number {
	const words = `${beat.title} ${beat.text}`.trim().split(/\s+/).length
	return Math.max(3000, 1200 + 240 * words)
}

/** The crawl during that stop: three minutes of sky a second, so the Moon and the clock still move. */
export const DWELL_RATE = (3 * MIN) / 1000
const DWELL_IN = 500
const DWELL_OUT = 900

/** The speed `into` real ms after a stop of `total` ms began: eases from `rate` down to the crawl and back up. */
export function dwellRate(rate: number, into: number, total: number): number {
	const e = Math.max(0, Math.min(1, into / DWELL_IN, (total - into) / DWELL_OUT))
	return rate + (DWELL_RATE - rate) * e * e * (3 - 2 * e)
}

/* ---------- the view ---------- */

/**
 * A point on the globe in the viewer's frame: x right (east of the centre), y up (north), z toward the
 * viewer (unit sphere). The same frame as d3's orthographic projection rotated to `center`, with no roll.
 */
export function toView(center: LonLat, p: LonLat): { x: number; y: number; z: number } {
	const [l0, f0] = [center[0] * RAD, center[1] * RAD]
	const [l, f] = [p[0] * RAD, p[1] * RAD]
	const v = [Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)]
	const east = [-Math.sin(l0), Math.cos(l0), 0]
	const north = [-Math.sin(f0) * Math.cos(l0), -Math.sin(f0) * Math.sin(l0), Math.cos(f0)]
	const out = [Math.cos(f0) * Math.cos(l0), Math.cos(f0) * Math.sin(l0), Math.sin(f0)]
	const dot = (a: number[]) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2]
	return { x: dot(east), y: dot(north), z: dot(out) }
}

/**
 * The Moon's phase as seen from the Earth, ready to draw: the lit share of its face and the terminator's
 * squash (the cosine of the phase angle: 1 full, 0 a quarter, −1 new).
 */
export function moonFace(ms: number): { illum: number; squash: number } {
	const illum = moonIllumination(ms)
	return { illum, squash: 2 * illum - 1 }
}

/** The Moon over a place: altitude and azimuth (topocentric), for the little horizon. */
export const moonFrom = (place: { lon: number; lat: number }, ms: number) => moonAltAz(place, ms)

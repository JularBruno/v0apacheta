/**
 * Pure helpers for the Globo: reading the compact map file, keeping the view over Argentina,
 * and laying out names. No d3 and no DOM, so they're tested on their own.
 */

/** A ring as stored: integers in hundredths of a degree, the first point absolute, the rest as differences. */
export type EncodedRing = number[]
export type EncodedPolygon = EncodedRing[]

/** components/globo/data/argentina.json, written by scripts/build-globe-data.mjs */
export type GloboData = {
	/** countries: name, 1 when shown as Argentine, polygons */
	c: Array<[string, 0 | 1, EncodedPolygon[]]>
	/** provinces: name, label spot [lon, lat], polygons, area of the main piece (square degrees) */
	v: Array<[string, [number, number], EncodedPolygon[], number]>
	/** relief: each layer covers what's at or above its level, in metres */
	r: { land: Array<[number, EncodedPolygon[]]>; sea: Array<[number, EncodedPolygon[]]> }
	/** water: lakes (name and label spot only for the ones that get a name) and rivers by Natural Earth rank, 1 the biggest */
	w: { lakes: Array<[string, [number, number] | 0, EncodedPolygon[]]>; rivers: Array<[number, EncodedRing[]]> }
}

export type GloboPin = {
	lat: number
	lng: number
	label: string
	color?: string
	/** "corzuela" draws a little deer standing on the spot instead of the drop */
	icon?: "corzuela"
	/** scale of the icon, 1 by default (the corzuela pins use it for each species' real size) */
	size?: number
	/** up to two characters (a number) written in the drop's head, so a list under the map can point to each pin */
	mark?: string
}

/**
 * A rough corzuela seen from the side, facing right: arched back, short neck, big ears, about 24 × 19 units,
 * with its hooves on (0, 0) so the spot on the map is where it stands. The last two subpaths are the far legs.
 */
export const CORZUELA_PATH =
	"M-9 -11C-8 -15.5 0 -15 4 -12.5L6.5 -14.5L5.6 -18.6L7.6 -16.2L8.4 -19L9.4 -15.8L10.4 -15.6L13 -13.4L12.4 -12.4L9.6 -12.4L7.6 -10.4L6.8 -8.4L6.4 -0.2L5.3 -0.2L5.2 -7.4C1 -6.6 -3 -6.6 -5.6 -7.2L-6 -0.2L-7.1 -0.2L-7.6 -4.6L-8.8 -7.6L-9.6 -9.4L-10.8 -10.8L-9.9 -11.6Z" +
	"M3 -7.2L3.9 -7.2L3.6 -0.2L2.7 -0.2Z" +
	"M-3.6 -7L-2.7 -7L-3 -0.2L-3.9 -0.2Z"

/** The box a pin covers around its spot, so names keep clear of it. */
export function pinBox(p: Pick<GloboPin, "icon" | "size">, x: number, y: number): Box {
	if (p.icon === "corzuela") {
		const s = p.size ?? 1
		return [x - 12 * s, y - 21 * s, x + 14 * s, y + 3]
	}
	return [x - 10, y - 27, x + 10, y + 3]
}

export type LonLat = [number, number]
export type Center = { lon: number; lat: number }
export type Bounds = { lon: [number, number]; lat: [number, number] }

/** Decodes a ring to [lon, lat] points, closed (the last point repeats the first). */
export function decodeRing(ring: EncodedRing): LonLat[] {
	const pts: LonLat[] = []
	let x = 0
	let y = 0
	for (let i = 0; i + 1 < ring.length; i += 2) {
		x += ring[i]
		y += ring[i + 1]
		pts.push([x / 100, y / 100])
	}
	if (pts.length) pts.push([pts[0][0], pts[0][1]])
	return pts
}

/** Decodes a river line to [lon, lat] points; unlike a ring, it stays open. */
export function decodeLine(line: EncodedRing): LonLat[] {
	const pts = decodeRing(line)
	pts.pop()
	return pts
}

export const clampCenter = (c: Center, b: Bounds): Center => ({
	lon: Math.max(b.lon[0], Math.min(b.lon[1], c.lon)),
	lat: Math.max(b.lat[0], Math.min(b.lat[1], c.lat)),
})

/**
 * Province names of two or more words go on two lines, split where the halves are most even,
 * the way an atlas sets them ("Buenos / Aires", "Santiago / del Estero"). Short ones stay whole.
 */
export function twoLines(name: string): string[] {
	const w = name.split(" ")
	if (w.length < 2 || name.length <= 8) return [name]
	const diff = (i: number) => Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length)
	let best = 1
	for (let i = 2; i < w.length; i++) if (diff(i) < diff(best)) best = i
	return [w.slice(0, best).join(" "), w.slice(best).join(" ")]
}

export type Box = [number, number, number, number]

/**
 * Places a name centred at (x, y) if it fits the window and overlaps nothing already placed,
 * trying each vertical nudge in turn. Returns the y it went to, or null; a placed box is added to `taken`.
 */
export function placeLabel(lines: string[], x: number, y: number, charW: number, win: { w: number; h: number }, taken: Box[], nudges: number[] = [0]): number | null {
	const w = Math.max(...lines.map((l) => l.length)) * charW
	const h = lines.length * 12
	for (const dy of nudges) {
		const box: Box = [x - w / 2 - 2, y + dy - h / 2 - 7, x + w / 2 + 2, y + dy + h / 2 - 3]
		if (box[0] < 4 || box[2] > win.w - 4 || box[1] < 4 || box[3] > win.h - 4) continue
		if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue
		taken.push(box)
		return y + dy
	}
	return null
}

/** Cubic ease in and out, for the globe's glides. */
export const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)

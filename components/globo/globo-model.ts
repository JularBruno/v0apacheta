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
	/**
	 * "corzuela" draws a little deer standing on the spot instead of the drop, "cuis" a little cavy. A symbol
	 * (see SYMBOLS) sits centred on the spot; symbols that would touch move apart, with a line back to their spot.
	 * "dot" is a small round mark for maps with hundreds of places: it never moves, isn't a tab stop and
	 * leaves room for the names; the post keeps the same data in a table.
	 */
	icon?: "corzuela" | "cuis" | "dot" | GloboSymbol
	/** scale of the icon, 1 by default (the corzuela pins use it for each species' real size) */
	size?: number
	/** up to two characters (a number) written in the drop's head or inside the symbol, so a list under the map can point to each pin */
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

/** A symbol for the kind of place a pin marks, big enough to hold a two-digit mark. */
export type GloboSymbol = "oil" | "mine" | "battery" | "sun" | "gear" | "tree"

export type SymbolShape = {
	/** the outline, centred on (0, 0), about 28 units across */
	d: string
	/** a light detail drawn over the outline (the mountain's snow) */
	detail?: string
	/** where the mark's baseline starts (the text is centred on x) */
	mark: [number, number]
}

/** half the width every symbol fits in, so they're spaced and kept clear of names as circles */
export const SYMBOL_RADIUS = 14

// a point at radius r, deg degrees clockwise from straight up
const polar = (r: number, deg: number) => {
	const a = ((deg - 90) * Math.PI) / 180
	return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`
}
const range8 = Array.from({ length: 8 }, (_, k) => k * 45)

export const SYMBOLS: Record<GloboSymbol, SymbolShape> = {
	// a drop of oil, tip up
	oil: { d: "M0 -13.5C3.5 -8.5 9.5 -4.5 9.5 2.5A9.5 9.5 0 0 1 -9.5 2.5C-9.5 -4.5 -3.5 -8.5 0 -13.5Z", mark: [0, 6.3] },
	// a mountain with snow on top, for mines
	mine: {
		d: "M-13.8 9.4L-1.6 -10.6Q0 -13 1.6 -10.6L13.8 9.4Q14.8 11 13 11L-13 11Q-14.8 11 -13.8 9.4Z",
		detail: "M-4.3 -5.3L-1.2 -10.2Q0 -11.9 1.2 -10.2L4.3 -5.3L2.2 -6.5L0 -4.6L-2.2 -6.5Z",
		mark: [0, 8.6],
	},
	// a battery lying down, for lithium
	battery: {
		d: "M-10.5 -8L7.5 -8Q10 -8 10 -5.5L10 5.5Q10 8 7.5 8L-10.5 8Q-13 8 -13 5.5L-13 -5.5Q-13 -8 -10.5 -8Z" + "M10 -3.5L12 -3.5Q13.5 -3.5 13.5 -2L13.5 2Q13.5 3.5 12 3.5L10 3.5Z",
		mark: [-1.5, 3.8],
	},
	// a sun: a disc and eight rays, for wind and solar power
	sun: {
		d: "M8.6 0A8.6 8.6 0 1 1 -8.6 0A8.6 8.6 0 1 1 8.6 0Z" + range8.map((c) => `M${polar(11.2, c - 8)}L${polar(15, c)}L${polar(11.2, c + 8)}Z`).join(""),
		mark: [0, 3.8],
	},
	// a gear with eight teeth, for industry
	gear: { d: `M${range8.flatMap((c) => [polar(10.6, c - 14), polar(13.6, c - 8), polar(13.6, c + 8), polar(10.6, c + 14)]).join("L")}Z`, mark: [0, 3.8] },
	// a pine with two tiers on a short trunk, for a natural place
	tree: { d: "M0 -14L9.5 -2.5L5 -2.5L12.5 7.5L2.4 7.5L2.4 12L-2.4 12L-2.4 7.5L-12.5 7.5L-5 -2.5L-9.5 -2.5Z", mark: [0, 5.6] },
}

/** a "dot" pin's radius at size 1, in pixels */
export const DOT_RADIUS = 3.6

export const isSymbol = (icon: GloboPin["icon"]): icon is GloboSymbol => icon !== undefined && icon !== "corzuela" && icon !== "cuis" && icon !== "dot"

/**
 * Moves symbols apart until none touches another. Each pair closer than two radii plus the gap moves
 * away from each other along the line between them, half the overlap each, round after round. There is
 * no randomness, so the same spots always give the same layout, and a symbol with room keeps its spot.
 */
export function spreadMarks(spots: ReadonlyArray<readonly [number, number]>, radius: number, gap = 2, rounds = 150): Array<[number, number]> {
	const pos = spots.map(([x, y]): [number, number] => [x, y])
	const min = 2 * radius + gap
	for (let round = 0; round < rounds; round++) {
		let moved = false
		for (let i = 0; i < pos.length; i++) {
			for (let j = i + 1; j < pos.length; j++) {
				let dx = pos[j][0] - pos[i][0]
				let dy = pos[j][1] - pos[i][1]
				let d = Math.hypot(dx, dy)
				if (d >= min - 0.01) continue
				if (d < 0.01) {
					// on the same spot: split them along an angle of their own
					const a = (i * 7 + j) * 2.4
					dx = Math.cos(a)
					dy = Math.sin(a)
					d = 1
				}
				const push = (min - d) / 2 / d
				pos[i][0] -= dx * push
				pos[i][1] -= dy * push
				pos[j][0] += dx * push
				pos[j][1] += dy * push
				moved = true
			}
		}
		if (!moved) break
	}
	return pos
}

export type View = { center: Center; radius: number }

/**
 * On a narrow screen (a phone) the globe comes closer, so the pins don't crowd: the view centres on
 * the pins and the radius grows until they fill it, inside the padding, up to maxBoost times the base
 * radius. The bottom keeps more room, for the "Volver al centro" button. On a wide screen, or with
 * fewer than two pins, the base view stays.
 */
export function fitView(
	pins: ReadonlyArray<{ lat: number; lng: number }>,
	width: number,
	height: number,
	base: View,
	{ narrow = 480, pad = 32, padBottom = 72, maxBoost = 1.6 } = {},
): View {
	if (width >= narrow || pins.length < 2) return base
	const lons = pins.map((p) => p.lng)
	const lats = pins.map((p) => p.lat)
	const [lon0, lon1, lat0, lat1] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)]
	const midLat = (lat0 + lat1) / 2
	const rad = Math.PI / 180
	// the pins' extent in radians on the globe's face; a pin row or column of zero span doesn't limit
	const spanX = (lon1 - lon0) * Math.cos(midLat * rad) * rad
	const spanY = (lat1 - lat0) * rad
	const fit = Math.min(spanX > 0 ? (width - 2 * pad) / spanX : Infinity, spanY > 0 ? (height - pad - padBottom) / spanY : Infinity)
	if (fit <= base.radius) return base
	const radius = Math.min(fit, base.radius * maxBoost)
	// the pins sit in the middle of the room left between the paddings, a little above the window's middle
	const up = (padBottom - pad) / 2 / radius / rad
	return { center: { lon: (lon0 + lon1) / 2, lat: midLat - up }, radius }
}

/**
 * A rough cuis seen from the side, facing right: a round body with no tail, a small round ear and a
 * blunt snout, about 23 × 12 units, with its feet on (0, 0) so the spot on the map is where it stands.
 */
export const CUIS_PATH =
	"M-9.2 -1.4C-11.4 -3.4 -11.2 -8.6 -7 -10.6C-3 -12.4 3 -12 6 -9.8C6.4 -11.6 8.4 -12.2 9 -10.6C9.2 -10 9 -9.4 8.6 -9C10.4 -8.2 11.8 -6.6 12.2 -5C12.4 -4.2 11.8 -3.6 11 -3.6C10 -3.2 8.6 -2.4 7.8 -1.8L7.9 -0.2L6.2 -0.2L6 -1.4C2.5 -0.9 -2 -0.9 -5.2 -1.2L-5.5 -0.2L-7.6 -0.2L-7.8 -1.2Z"
/** the light ring around the cuis's eye, drawn over CUIS_PATH: the inner circle runs the other way, so the eye shows through */
export const CUIS_EYE = "M10.65 -6.3A1.15 1.15 0 1 1 8.35 -6.3A1.15 1.15 0 1 1 10.65 -6.3ZM10 -6.3A0.5 0.5 0 1 0 9 -6.3A0.5 0.5 0 1 0 10 -6.3Z"

/** The box a pin covers around its spot, so names keep clear of it. */
export function pinBox(p: Pick<GloboPin, "icon" | "size">, x: number, y: number): Box {
	if (isSymbol(p.icon)) return [x - SYMBOL_RADIUS, y - SYMBOL_RADIUS, x + SYMBOL_RADIUS, y + SYMBOL_RADIUS]
	if (p.icon === "dot") {
		const r = DOT_RADIUS * (p.size ?? 1)
		return [x - r, y - r, x + r, y + r]
	}
	if (p.icon === "cuis") {
		const s = p.size ?? 1
		return [x - 12 * s, y - 13 * s, x + 13 * s, y + 3]
	}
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

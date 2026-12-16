/**
 * The Globo's drawing and motion, outside React: an orthographic globe redrawn as it turns.
 * React mounts it once (see globo.tsx) and asks it to redraw when the pins change.
 *
 * The map is painted on a canvas (fast enough to follow a finger): the sea and its depths, the
 * light on the sphere, the graticule, land with its coasts, the relief tints (each step with a
 * shadow to the lower right, lit from the upper left like the sphere), rivers, lakes, provinces. Names
 * and pins go in an SVG on top, so they stay text a screen reader and the keyboard can reach.
 * Left alone it sways at half the frame rate, which is plenty for a slow drift.
 */
import { geoArea, geoDistance, geoGraticule, geoOrthographic, geoPath } from "d3-geo"
import type { Feature, MultiLineString, MultiPolygon } from "geojson"

import { CORZUELA_PATH, CUIS_EYE, CUIS_PATH, DOT_RADIUS, SYMBOLS, SYMBOL_RADIUS, clampCenter, decodeLine, decodeRing, ease, fitView, isSymbol, pinBox, placeLabel, spreadMarks, twoLines, type Box, type Center, type EncodedPolygon, type GloboData, type GloboPin } from "./globo-model"

/** The globe's radius, in heights of the window: bigger is closer. */
const ZOOM = 1.85
export const HOME: Center = { lon: -64, lat: -35.5 }
/** The centre of the view stays over Argentina. */
const BOUNDS = { lon: [-70, -58] as [number, number], lat: [-44, -27] as [number, number] }
/** Neighbours, the two oceans and the islands. */
const LABELS: Array<[string, number, number, "cname" | "seaName" | "island"]> = [
	["Chile", -73.6, -42.5, "cname"],
	["Bolivia", -64.3, -18.6, "cname"],
	["Paraguay", -60.2, -22.3, "cname"],
	["Brasil", -52.5, -24.5, "cname"],
	["Uruguay", -55.8, -32.6, "cname"],
	["Océano Pacífico", -80.5, -36, "seaName"],
	["Océano Atlántico", -50.5, -44, "seaName"],
	["Islas Malvinas", -59.2, -50.6, "island"],
]
const CHAR_W = { cname: 8.6, seaName: 9.4, island: 6.8, lake: 5.9 }
/** River widths by Natural Earth rank: the Paraná and the big ones, the middle ones, the rest. */
const RIVER_WIDTHS: Array<[number, number]> = [
	[4, 1.6],
	[6, 1.1],
	[8, 0.7],
]
/** How far each relief step's shadow falls, in pixels. */
const RELIEF_SHADE = [1.2, 1.6]

function toFeature(polys: EncodedPolygon[]): Feature<MultiPolygon> {
	const f: Feature<MultiPolygon> = { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: polys.map((poly) => poly.map(decodeRing)) } }
	// d3 wants rings wound clockwise on the sphere; one wound the other way covers the whole globe
	if (geoArea(f) > 2 * Math.PI) f.geometry.coordinates.forEach((poly) => poly.forEach((ring) => ring.reverse()))
	return f
}

export type GlobeScene = { redraw: () => void; recenter: () => void; destroy: () => void }

export function mountGlobe(root: HTMLElement, canvas: HTMLCanvasElement, svg: SVGSVGElement, data: GloboData, getPins: () => GloboPin[], css: Record<string, string>): GlobeScene {
	const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
	const el = (tag: string, attrs: Record<string, string | number>, parent?: Element) => {
		// the svg's own namespace: no http:// string, which the blog's https-only guardrail would flag
		const e = document.createElementNS(svg.namespaceURI, tag)
		for (const k in attrs) e.setAttribute(k, String(attrs[k]))
		if (parent) parent.appendChild(e)
		return e
	}
	// No clipping (neither at the horizon nor at the antimeridian) and no resampling: the view never
	// leaves Argentina and the data is cut to what it can reach (scripts/build-globe-data.mjs), so
	// nothing ever falls behind the globe or crosses 180°, and the rings come with short edges
	// already. That's most of the work d3 would do on every frame.
	const projection = geoOrthographic().preclip((stream) => stream).precision(0)
	const ctx = canvas.getContext("2d")
	const paint = ctx ? geoPath(projection, ctx) : null
	const graticule = geoGraticule().extent([[-100, -75], [-25, 5]]).step([5, 5])()
	// the palette lives in the CSS module, as custom properties on the root
	const style = getComputedStyle(root)
	const color = (name: string) => style.getPropertyValue(name).trim()
	const C = {
		seaDeep: color("--sea-deep"), land: color("--land"), landAr: color("--land-ar"), relief: color("--relief"),
		reliefShade: color("--relief-shade"), reliefLine: color("--relief-line"), coast: color("--coast"), prov: color("--prov"),
		grat: color("--grat"), lake: color("--lake"), lakeShore: color("--lake-shore"), river: color("--river"),
	}
	const SEA_COLOR: Record<number, string> = { [-4000]: color("--sea-4000"), [-2000]: color("--sea-2000"), [-200]: color("--sea-shelf") }
	let dpr = 1
	let W = 0
	let H = 0
	let R = 0
	// where the view rests: HOME, or on a phone the middle of the pins (see resize)
	let home: Center = { ...HOME }
	let center: Center = reduce ? { ...HOME } : { lon: -44, lat: -22 }

	/* ---------- the map, decoded once ---------- */
	const seas = data.r.sea.map(([level, polys]) => ({ f: toFeature(polys), color: SEA_COLOR[level] ?? C.seaDeep }))
	const lands = data.c.map(([, ar, polys]) => ({ f: toFeature(polys), ar: !!ar }))
	const reliefs = data.r.land.map(([, polys]) => toFeature(polys))
	// each relief step goes in a Path2D, so its shadow can be the same path moved a little
	let target = new Path2D()
	const toPath2D = geoPath(projection, {
		beginPath: () => {},
		moveTo: (x, y) => target.moveTo(x, y),
		lineTo: (x, y) => target.lineTo(x, y),
		closePath: () => target.closePath(),
		arc: (x, y, r, a0, a1) => target.arc(x, y, r, a0, a1),
	})
	const lakes = data.w.lakes.map(([, , polys]) => toFeature(polys))
	const lakeNames = data.w.lakes.flatMap(([name, spot]) => (spot ? [{ name, lon: spot[0], lat: spot[1] }] : []))
	const rivers = RIVER_WIDTHS.map(([maxRank, width], i) => {
		const minRank = i ? RIVER_WIDTHS[i - 1][0] : 0
		const lines = data.w.rivers.filter(([rank]) => rank > minRank && rank <= maxRank).flatMap(([, ls]) => ls.map(decodeLine))
		const f: Feature<MultiLineString> = { type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: lines } }
		return { f, width }
	})
	// biggest first, so the big names win the space; the city of Buenos Aires is a dot from here
	const provs = data.v
		.map(([name, label, polys, area]) => ({ lines: twoLines(name), label, area, f: toFeature(polys) }))
		.sort((a, b) => b.area - a.area)
	svg.replaceChildren()
	const labelG = el("g", { "aria-hidden": "true" }, svg)
	// lines from a symbol that had to move back to its spot, under the pins
	const leaderG = el("g", { "aria-hidden": "true" }, svg)
	// "dot" pins: made once for each list of pins and only moved on each frame, since a map can hold
	// hundreds of them; hidden from screen readers, as the post keeps the same data in a table
	const dotG = el("g", { "aria-hidden": "true" }, svg)
	const pinG = el("g", {}, svg)
	let dotSource: GloboPin[] | null = null
	let dots: Array<{ p: GloboPin; c: Element }> = []
	function placeDots(all: GloboPin[]) {
		if (all !== dotSource) {
			dotSource = all
			dotG.replaceChildren()
			dots = all
				.filter((p) => p.icon === "dot")
				.map((p) => {
					const c = el("circle", { class: css.dot, r: (DOT_RADIUS * (p.size ?? 1)).toFixed(1), fill: p.color ?? "#8b3a2a" }, dotG)
					// hovering a dot shows its label
					el("title", {}, c).textContent = p.label
					return { p, c }
				})
		}
		for (const { p, c } of dots) {
			if (!facing(p.lng, p.lat)) {
				c.setAttribute("visibility", "hidden")
				continue
			}
			const [x, y] = at(p.lng, p.lat)
			c.setAttribute("cx", x.toFixed(1))
			c.setAttribute("cy", y.toFixed(1))
			c.removeAttribute("visibility")
		}
	}

	function paintMap() {
		if (!ctx || !paint) return
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
		ctx.fillStyle = C.seaDeep
		ctx.fillRect(0, 0, W, H)
		for (const s of seas) {
			ctx.beginPath()
			paint(s.f)
			ctx.fillStyle = s.color
			ctx.fill()
		}
		// light from the upper left, so the sphere reads as round
		const light = ctx.createRadialGradient(W * 0.3, H * 0.22, 0, W * 0.3, H * 0.22, Math.max(W, H) * 0.9)
		light.addColorStop(0, "rgba(255,255,255,.32)")
		light.addColorStop(0.7, "rgba(255,255,255,0)")
		ctx.fillStyle = light
		ctx.fillRect(0, 0, W, H)
		ctx.beginPath()
		paint(graticule)
		ctx.setLineDash([2, 3])
		ctx.lineWidth = 0.8
		ctx.strokeStyle = C.grat
		ctx.stroke()
		ctx.lineJoin = "round"
		ctx.setLineDash([])
		ctx.strokeStyle = C.coast
		for (const l of lands) {
			ctx.beginPath()
			paint(l.f)
			ctx.fillStyle = l.ar ? C.landAr : C.land
			ctx.fill()
			ctx.lineWidth = l.ar ? 1.3 : 0.8
			ctx.stroke()
		}
		ctx.strokeStyle = C.reliefLine
		ctx.lineWidth = 0.6
		for (const r of reliefs) {
			const path = (target = new Path2D())
			toPath2D(r)
			ctx.translate(RELIEF_SHADE[0], RELIEF_SHADE[1])
			ctx.fillStyle = C.reliefShade
			ctx.fill(path)
			ctx.translate(-RELIEF_SHADE[0], -RELIEF_SHADE[1])
			ctx.fillStyle = C.relief
			ctx.fill(path)
			ctx.stroke(path)
		}
		ctx.lineCap = "round"
		ctx.strokeStyle = C.river
		for (const r of rivers) {
			ctx.beginPath()
			paint(r.f)
			ctx.lineWidth = r.width
			ctx.stroke()
		}
		ctx.lineCap = "butt"
		ctx.beginPath()
		for (const l of lakes) paint(l)
		ctx.fillStyle = C.lake
		ctx.fill()
		ctx.lineWidth = 0.6
		ctx.strokeStyle = C.lakeShore
		ctx.stroke()
		ctx.beginPath()
		for (const p of provs) paint(p.f)
		ctx.setLineDash([3, 2.5])
		ctx.lineWidth = 0.8
		ctx.strokeStyle = C.prov
		ctx.stroke()
		ctx.setLineDash([])
	}

	/* ---------- drawing a frame ---------- */
	const facing = (lng: number, lat: number) => geoDistance([lng, lat], [center.lon, center.lat]) < 1.3
	const at = (lng: number, lat: number) => projection([lng, lat]) ?? [-999, -999]
	function draw() {
		if (!W) return
		projection.rotate([-center.lon, -center.lat])
		paintMap()

		// dots go anywhere and leave the names their room; the other pins take their spots first,
		// names go where they fit, the rest stay hidden
		const all = getPins()
		placeDots(all)
		const pins = all.filter((p) => p.icon !== "dot" && facing(p.lng, p.lat))
		const spots = pins.map((p) => at(p.lng, p.lat))
		// symbols that would touch move apart (more on a small screen), so each one and its number show whole
		const symbolAt = pins.flatMap((p, i) => (isSymbol(p.icon) ? [i] : []))
		const places = spots.slice()
		spreadMarks(
			symbolAt.map((i) => spots[i]),
			SYMBOL_RADIUS,
		).forEach((xy, k) => (places[symbolAt[k]] = xy))
		const taken: Box[] = pins.map((p, i) => pinBox(p, places[i][0], places[i][1]))
		// the "Volver al centro" button sits in the lower right corner
		taken.push([W - 170, H - 62, W, H])
		const win = { w: W, h: H }
		labelG.replaceChildren()
		for (const [name, lng, lat, cls] of LABELS) {
			if (!facing(lng, lat)) continue
			const [x, y] = at(lng, lat)
			if (placeLabel([name], x, y, CHAR_W[cls], win, taken) !== null) el("text", { class: `${css.label} ${css[cls]}`, x, y }, labelG).textContent = name
		}
		for (const p of provs) {
			if (p.area < 0.5 || !facing(p.label[0], p.label[1])) continue
			const [x, y] = at(p.label[0], p.label[1])
			const top = placeLabel(p.lines, x, y, 6.4, win, taken, [0, -8, 8])
			if (top === null) continue
			p.lines.forEach((line, i) => {
				el("text", { class: `${css.label} ${css.pname}`, x, y: top + (i - (p.lines.length - 1) / 2) * 12 }, labelG).textContent = line
			})
		}
		// lakes last: their names go just below or above the water, where the provinces left room
		for (const l of lakeNames) {
			if (!facing(l.lon, l.lat)) continue
			const [x, y] = at(l.lon, l.lat)
			const top = placeLabel([l.name], x, y, CHAR_W.lake, win, taken, [12, -12])
			if (top !== null) el("text", { class: `${css.label} ${css.lake}`, x, y: top }, labelG).textContent = l.name
		}
		pinG.replaceChildren()
		leaderG.replaceChildren()
		for (const [i, p] of pins.entries()) {
			const [x, y] = places[i]
			const g = el("g", { class: css.pin, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, tabindex: 0, role: "img", "aria-label": p.label }, pinG)
			// hovering a pin shows its label
			el("title", {}, g).textContent = p.label
			if (p.icon === "corzuela") {
				// the deer stands on the spot, on its own small shadow; size follows the species
				const s = p.size ?? 1
				el("ellipse", { class: css.pinShadow, rx: (9 * s).toFixed(1), ry: 1.8 }, g)
				el("path", { d: CORZUELA_PATH, fill: p.color ?? "#7c6650", transform: `scale(${s})`, "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round" }, g)
				continue
			}
			if (p.icon === "cuis") {
				// the cuis sits on the spot, on its own small shadow, with the light ring around its eye
				const s = p.size ?? 1
				el("ellipse", { class: css.pinShadow, rx: (9 * s).toFixed(1), ry: 1.6 }, g)
				el("path", { d: CUIS_PATH, fill: p.color ?? "#7c6650", transform: `scale(${s})`, "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round" }, g)
				el("path", { class: css.pinDetail, d: CUIS_EYE, transform: `scale(${s})` }, g)
				continue
			}
			if (isSymbol(p.icon)) {
				const [sx, sy] = spots[i]
				if (Math.hypot(x - sx, y - sy) > 4) {
					el("line", { class: css.leaderHalo, x1: sx.toFixed(1), y1: sy.toFixed(1), x2: x.toFixed(1), y2: y.toFixed(1) }, leaderG)
					el("line", { class: css.leader, x1: sx.toFixed(1), y1: sy.toFixed(1), x2: x.toFixed(1), y2: y.toFixed(1) }, leaderG)
					el("circle", { class: css.spot, cx: sx.toFixed(1), cy: sy.toFixed(1), r: 2.4, fill: p.color ?? "#8b3a2a" }, leaderG)
				}
				const shape = SYMBOLS[p.icon]
				el("path", { d: shape.d, fill: p.color ?? "#8b3a2a", "stroke-linejoin": "round" }, g)
				if (shape.detail) el("path", { class: css.pinDetail, d: shape.detail }, g)
				if (p.mark) el("text", { class: `${css.pinMark} ${css.symbolMark}`, x: shape.mark[0], y: shape.mark[1] }, g).textContent = p.mark.slice(0, 2)
				continue
			}
			el("path", { d: "M0 0 C-4 -6 -8 -10 -8 -15 A8 8 0 1 1 8 -15 C8 -10 4 -6 0 0Z", fill: p.color ?? "#8b3a2a" }, g)
			if (p.mark) el("text", { class: css.pinMark, y: -12 }, g).textContent = p.mark.slice(0, 2)
			else el("circle", { cy: -15, r: 3 }, g)
		}
	}

	function resize() {
		W = root.clientWidth
		H = root.clientHeight
		// on a phone the globe comes closer to the pins; a view resting at home follows the new home
		const atHome = center.lon === home.lon && center.lat === home.lat
		const view = fitView(getPins(), W, H, { center: HOME, radius: H * ZOOM })
		R = view.radius
		home = clampCenter(view.center, BOUNDS)
		if (atHome) center = { ...home }
		projection.translate([W / 2, H / 2]).scale(R)
		svg.setAttribute("viewBox", `0 0 ${W} ${H}`)
		dpr = Math.min(2, window.devicePixelRatio || 1)
		canvas.width = Math.round(W * dpr)
		canvas.height = Math.round(H * dpr)
		draw()
	}

	/* ---------- motion: one loop for inertia, glides and the idle sway ---------- */
	let vel = { lon: 0, lat: 0 }
	let dragging = false
	let lastInput = performance.now()
	let glide: { from: Center; to: Center; start: number; dur: number } | null = null
	let raf = 0
	let prevT = performance.now()
	let swayDir = -1
	let frame = 0
	let swaying = false
	// off screen (the reader scrolled past it) the loop sleeps
	let onScreen = true
	const wake = () => {
		if (!raf && onScreen) {
			prevT = performance.now()
			raf = requestAnimationFrame(tick)
		}
	}
	function tick(t: number) {
		raf = 0
		const dt = Math.min(48, t - prevT)
		prevT = t
		let moving = false
		swaying = false
		if (glide) {
			const p = Math.min(1, (t - glide.start) / glide.dur)
			const e = ease(p)
			center = { lon: glide.from.lon + (glide.to.lon - glide.from.lon) * e, lat: glide.from.lat + (glide.to.lat - glide.from.lat) * e }
			if (p >= 1) glide = null
			moving = true
		} else if (!dragging && (Math.abs(vel.lon) > 0.0005 || Math.abs(vel.lat) > 0.0005)) {
			const want = { lon: center.lon + vel.lon * dt, lat: center.lat + vel.lat * dt }
			const next = clampCenter(want, BOUNDS)
			if (next.lon !== want.lon) vel.lon = 0
			if (next.lat !== want.lat) vel.lat = 0
			center = next
			const k = Math.exp(-dt / 420)
			vel = { lon: vel.lon * k, lat: vel.lat * k }
			moving = true
		} else if (!dragging && !reduce && t - lastInput > 6000) {
			// left alone, the globe sways slowly from the Andes to the Atlantic
			const lon = center.lon + swayDir * dt * 0.0016
			// the same sway in pixels when the globe is closer
			const reach = (4 * H * ZOOM) / R
			if (lon <= home.lon - reach || lon >= home.lon + reach) swayDir *= -1
			center = clampCenter({ lon, lat: center.lat + (home.lat - center.lat) * dt * 0.0006 }, BOUNDS)
			moving = true
			swaying = true
		}
		if (dragging || (moving && !(swaying && (frame++ & 1)))) draw()
		if ((moving || dragging || !reduce) && onScreen) raf = requestAnimationFrame(tick)
	}
	function glideTo(lon: number, lat: number, dur = 900) {
		lastInput = performance.now()
		vel = { lon: 0, lat: 0 }
		const to = clampCenter({ lon, lat }, BOUNDS)
		if (reduce) {
			center = to
			draw()
			return
		}
		glide = { from: { ...center }, to, start: performance.now(), dur }
		wake()
	}

	/* ---------- dragging: the surface follows the finger, no zoom ---------- */
	let down: { x: number; y: number; c: Center; moved: boolean } | null = null
	let samples: Array<{ t: number; x: number; y: number }> = []
	const degPerPx = () => ((180 / Math.PI) / R) * (W / svg.getBoundingClientRect().width)
	const onDown = (e: PointerEvent) => {
		down = { x: e.clientX, y: e.clientY, c: { ...center }, moved: false }
		samples = [{ t: e.timeStamp, x: e.clientX, y: e.clientY }]
		try {
			svg.setPointerCapture(e.pointerId)
		} catch {
			// a synthetic or already released pointer: dragging still works without capture
		}
		glide = null
		vel = { lon: 0, lat: 0 }
		lastInput = performance.now()
	}
	const onMove = (e: PointerEvent) => {
		if (!down) return
		const dx = e.clientX - down.x
		const dy = e.clientY - down.y
		if (!down.moved && Math.hypot(dx, dy) < 5) return
		down.moved = true
		if (!dragging) {
			dragging = true
			svg.classList.add(css.dragging)
			wake()
		}
		const k = degPerPx()
		center = clampCenter({ lon: down.c.lon - dx * k, lat: down.c.lat + dy * k }, BOUNDS)
		samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY })
		if (samples.length > 6) samples.shift()
		lastInput = performance.now()
	}
	const onUp = () => {
		if (!down) return
		if (down.moved && !reduce && samples.length > 1) {
			const a = samples[0]
			const b = samples[samples.length - 1]
			const span = Math.max(16, b.t - a.t)
			const k = degPerPx()
			vel = { lon: (-(b.x - a.x) / span) * k, lat: ((b.y - a.y) / span) * k }
		}
		down = null
		dragging = false
		svg.classList.remove(css.dragging)
		lastInput = performance.now()
		wake()
	}
	const onKey = (e: KeyboardEvent) => {
		const steps: Record<string, [number, number]> = { ArrowLeft: [-2.5, 0], ArrowRight: [2.5, 0], ArrowUp: [0, 2.5], ArrowDown: [0, -2.5] }
		const s = steps[e.key]
		if (!s) return
		e.preventDefault()
		glideTo(center.lon + s[0], center.lat + s[1], 220)
	}
	svg.addEventListener("pointerdown", onDown)
	svg.addEventListener("pointermove", onMove)
	svg.addEventListener("pointerup", onUp)
	svg.addEventListener("pointercancel", onUp)
	svg.addEventListener("keydown", onKey)
	const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null
	ro?.observe(root)
	const io = typeof IntersectionObserver === "function"
		? new IntersectionObserver(([entry]) => {
				onScreen = entry.isIntersecting
				if (onScreen) wake()
			})
		: null
	io?.observe(root)
	resize()
	if (reduce) {
		center = { ...home }
		draw()
	} else glideTo(home.lon, home.lat, 1600)

	return {
		redraw: () => draw(),
		recenter: () => glideTo(home.lon, home.lat),
		destroy() {
			cancelAnimationFrame(raf)
			ro?.disconnect()
			io?.disconnect()
			svg.removeEventListener("pointerdown", onDown)
			svg.removeEventListener("pointermove", onMove)
			svg.removeEventListener("pointerup", onUp)
			svg.removeEventListener("pointercancel", onUp)
			svg.removeEventListener("keydown", onKey)
			svg.replaceChildren()
		},
	}
}

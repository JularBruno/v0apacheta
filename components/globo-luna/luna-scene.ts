/**
 * The GloboLuna's drawing and motion, outside React: the whole Earth floating in a night sky, with the
 * Moon going round it over a few days of Christmas 2026. React mounts it once (see globo-luna.tsx).
 *
 * What's still (the sky with its stars, the globe with its land) is painted once per size into two
 * offscreen canvases; each frame copies them and draws what moves on top: the night, the moonlit part of
 * it, the Moon's ground track, the Moon itself (in front of the globe or behind it) and Córdoba.
 * The Moon floats at K globe radii, not at the ~60 it really is, or it'd be off the screen.
 * The words around it (the clock, the story) and Córdoba's little horizon are HTML the scene only updates.
 * At each moment of the story the clock nearly stops (three minutes of sky a second) while its card is read.
 */
import { geoCircle, geoGraticule10, geoOrthographic, geoPath, geoArea, type GeoPermissibleObjects } from "d3-geo"
import type { Feature, MultiPolygon } from "geojson"

import { decodeRing, type EncodedPolygon } from "@/components/globo/globo-model"

import { HOUR, MIN, PLACE, VIEW_CENTER, WINDOW, argClock, beatAt, beatCrossed, dwellRate, moonFace, moonFrom, moonTrack, playRate, readingTime, story, subLunar, subSolar, sunAltitude, toView, type LonLat } from "./luna-model"

/** components/globo-luna/data/mundo.json, written by scripts/build-globo-luna-data.mjs */
export type LunaData = {
	c: Array<[string, 0 | 1, EncodedPolygon[]]>
	v: Array<[string, [number, number], EncodedPolygon[], number]>
}

/** The HTML the scene keeps up to date. */
export type LunaHud = {
	day: HTMLElement
	time: HTMLElement
	phase: HTMLElement
	beat: HTMLElement
	beatTitle: HTMLElement
	beatText: HTMLElement
	progress: HTMLElement
	gaugeMoon: SVGElement
	gaugeSky: SVGElement
	/** the class that shows the story's card */
	beatOn: string
}

export type LunaScene = { play: () => void; pause: () => void; restart: () => void; destroy: () => void }

const PALETTE = {
	sea: "#5f8b99",
	land: "#efe3c4",
	landAr: "#e6c07e",
	coast: "rgba(45, 26, 14, 0.75)",
	prov: "rgba(45, 26, 14, 0.45)",
	grat: "rgba(45, 26, 14, 0.13)",
	night: "rgba(4, 9, 28, 0.06)",
	moonlight: "rgba(170, 196, 255, 0.17)",
	track: "255, 222, 150",
}
/** Night as a soft edge: each circle darkens a little more, from sunset (89.2° from the Sun) to deep night. */
const NIGHT_RINGS = Array.from({ length: 14 }, (_, i) => 89.2 - i * 1.5)
const LABELS: Array<[string, number, number, "land" | "sea"]> = [
	["Argentina", -65.5, -36.5, "land"],
	["Brasil", -50, -9, "land"],
	["México", -102.5, 24, "land"],
	["Estados Unidos", -98, 38.5, "land"],
	["África", 17, 7, "land"],
	["Océano Atlántico", -32, 3, "sea"],
	["Océano Pacífico", -108, -14, "sea"],
]
/** Dark seas on the Moon, as [x, y, r] in its radius, drawn fixed (they don't turn with the light). */
const MARIA: Array<[number, number, number]> = [
	[-0.28, -0.28, 0.3],
	[0.18, -0.2, 0.24],
	[0.02, 0.22, 0.22],
	[-0.4, 0.18, 0.15],
	[0.38, 0.34, 0.12],
]
const TRACK_STEP = 10
/** the track fades out over this many hours behind the Moon */
const TRACK_MEMORY = 36
/** at the end, the last frame stays this long before it starts again */
const END_HOLD = 3500

function toFeature(polys: EncodedPolygon[]): Feature<MultiPolygon> {
	const f: Feature<MultiPolygon> = { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: polys.map((poly) => poly.map(decodeRing)) } }
	// d3 wants rings wound clockwise on the sphere; one wound the other way covers the whole globe
	if (geoArea(f) > 2 * Math.PI) f.geometry.coordinates.forEach((poly) => poly.forEach((ring) => ring.reverse()))
	return f
}

const opposite = ([lon, lat]: LonLat): LonLat => [lon > 0 ? lon - 180 : lon + 180, -lat]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function mountLuna(root: HTMLElement, canvas: HTMLCanvasElement, data: LunaData, hud: LunaHud, onPlaying: (playing: boolean) => void): LunaScene {
	const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
	const ctx = canvas.getContext("2d")
	const skyLayer = document.createElement("canvas")
	const globeLayer = document.createElement("canvas")
	const projection = geoOrthographic().rotate([-VIEW_CENTER[0], -VIEW_CENTER[1]]).precision(0.4)
	const circle = geoCircle().precision(2)
	const sphere: GeoPermissibleObjects = { type: "Sphere" }

	const lands = data.c.map(([, ar, polys]) => ({ f: toFeature(polys), ar: !!ar }))
	const provs = data.v.map(([, , polys]) => toFeature(polys))
	const beats = story()
	// the track runs a day past the end, for the dotted stretch ahead of the Moon
	const track = moonTrack(WINDOW.from, WINDOW.to + 26 * HOUR, TRACK_STEP)

	let dpr = 1
	let W = 0
	let H = 0
	let R = 0
	let K = 1.5
	let cx = 0
	let cy = 0
	let mr = 10

	/* ---------- what stays still: painted once per size ---------- */
	function layout() {
		W = root.clientWidth
		H = root.clientHeight
		const narrow = W < 640
		K = narrow ? 1.22 : 1.48
		// the Moon's path is a wide flat ring over the globe's upper half, about 0.9 K radii each side;
		// on a phone the globe takes most of the width and the Moon may brush the edges
		R = Math.max(60, narrow ? Math.min(H * 0.36, W * 0.43) : Math.min(H * 0.4, (W / 2 - 12) / (0.9 * K + 0.1)))
		cx = W / 2
		cy = H * (narrow ? 0.5 : 0.53)
		mr = Math.max(9, R * 0.08)
		dpr = Math.min(2, window.devicePixelRatio || 1)
		for (const c of [canvas, skyLayer, globeLayer]) {
			c.width = Math.round(W * dpr)
			c.height = Math.round(H * dpr)
		}
		projection.translate([cx, cy]).scale(R)
		paintSky()
		paintGlobe()
	}

	function paintSky() {
		const s = skyLayer.getContext("2d")
		if (!s) return
		s.setTransform(dpr, 0, 0, dpr, 0, 0)
		const bg = s.createRadialGradient(cx, cy, R * 0.4, cx, cy, Math.hypot(W, H) * 0.75)
		bg.addColorStop(0, "#16234a")
		bg.addColorStop(0.55, "#0a1128")
		bg.addColorStop(1, "#03050c")
		s.fillStyle = bg
		s.fillRect(0, 0, W, H)
		// the same stars every time: a small seeded generator
		let seed = 20261224
		const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
		const n = Math.round((W * H) / 1500)
		for (let i = 0; i < n; i++) {
			const x = rnd() * W
			const y = rnd() * H
			const r = 0.3 + rnd() ** 4 * 1.4
			s.globalAlpha = 0.2 + rnd() * 0.7
			s.fillStyle = rnd() < 0.15 ? "#ffe9c4" : "#f2f5ff"
			s.beginPath()
			s.arc(x, y, r, 0, 2 * Math.PI)
			s.fill()
		}
		s.globalAlpha = 1
		// the air around the Earth
		const halo = s.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.13)
		halo.addColorStop(0, "rgba(130, 180, 255, 0.5)")
		halo.addColorStop(1, "rgba(130, 180, 255, 0)")
		s.fillStyle = halo
		s.beginPath()
		s.arc(cx, cy, R * 1.13, 0, 2 * Math.PI)
		s.fill()
	}

	function paintGlobe() {
		const g = globeLayer.getContext("2d")
		if (!g) return
		g.setTransform(dpr, 0, 0, dpr, 0, 0)
		g.clearRect(0, 0, W, H)
		const path = geoPath(projection, g)
		g.beginPath()
		path(sphere)
		g.fillStyle = PALETTE.sea
		g.fill()
		g.beginPath()
		path(geoGraticule10())
		g.lineWidth = 0.6
		g.strokeStyle = PALETTE.grat
		g.stroke()
		g.lineJoin = "round"
		for (const l of lands) {
			g.beginPath()
			path(l.f)
			g.fillStyle = l.ar ? PALETTE.landAr : PALETTE.land
			g.fill()
			g.lineWidth = l.ar ? 1 : 0.55
			g.strokeStyle = PALETTE.coast
			g.stroke()
		}
		g.beginPath()
		for (const p of provs) path(p)
		g.setLineDash([2.5, 2])
		g.lineWidth = 0.6
		g.strokeStyle = PALETTE.prov
		g.stroke()
		g.setLineDash([])
		// names, only where they face the viewer
		g.textAlign = "center"
		g.textBaseline = "middle"
		g.lineJoin = "round"
		const small = R < 200
		for (const [name, lon, lat, kind] of LABELS) {
			if (toView(VIEW_CENTER, [lon, lat]).z < 0.35) continue
			const xy = projection([lon, lat])
			if (!xy) continue
			g.font = kind === "sea" ? `italic 700 ${small ? 9 : 11}px system-ui, sans-serif` : `800 ${small ? 9.5 : 12}px system-ui, sans-serif`
			g.lineWidth = 3
			g.strokeStyle = kind === "sea" ? "rgba(123, 162, 174, 0.9)" : "rgba(239, 227, 196, 0.9)"
			g.strokeText(name, xy[0], xy[1])
			g.fillStyle = kind === "sea" ? "#2f5a68" : "#2d1a0e"
			g.fillText(name, xy[0], xy[1])
		}
		// a round body: darker toward the rim, and a thin rim
		g.save()
		g.beginPath()
		path(sphere)
		g.clip()
		const shade = g.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.2, cx, cy, R)
		shade.addColorStop(0, "rgba(255, 255, 255, 0.12)")
		shade.addColorStop(0.7, "rgba(10, 20, 40, 0)")
		shade.addColorStop(1, "rgba(10, 20, 40, 0.35)")
		g.fillStyle = shade
		g.fillRect(0, 0, W, H)
		g.restore()
		g.beginPath()
		path(sphere)
		g.lineWidth = 1.2
		g.strokeStyle = "rgba(10, 14, 30, 0.8)"
		g.stroke()
	}

	/* ---------- what moves: drawn every frame ---------- */
	const screen = (v: { x: number; y: number }, k = 1): [number, number] => [cx + k * R * v.x, cy - k * R * v.y]

	function drawMoon(c: CanvasRenderingContext2D, x: number, y: number, t: number) {
		const { illum, squash } = moonFace(t)
		const glow = c.createRadialGradient(x, y, mr * 0.9, x, y, mr * 3.4)
		glow.addColorStop(0, `rgba(255, 246, 220, ${(0.38 * illum).toFixed(3)})`)
		glow.addColorStop(1, "rgba(255, 246, 220, 0)")
		c.fillStyle = glow
		c.beginPath()
		c.arc(x, y, mr * 3.4, 0, 2 * Math.PI)
		c.fill()
		c.beginPath()
		c.arc(x, y, mr, 0, 2 * Math.PI)
		c.fillStyle = "#363c4e"
		c.fill()
		// the lit part faces the Sun: half the rim on its side, closed by the terminator's half ellipse
		const sun = toView(VIEW_CENTER, subSolar(t))
		const ang = Math.atan2(-sun.y, sun.x)
		c.save()
		c.translate(x, y)
		c.rotate(ang)
		c.beginPath()
		c.arc(0, 0, mr, -Math.PI / 2, Math.PI / 2)
		const a = Math.max(0.001, mr * Math.abs(squash))
		if (squash >= 0) c.ellipse(0, 0, a, mr, 0, Math.PI / 2, (3 * Math.PI) / 2)
		else c.ellipse(0, 0, a, mr, 0, Math.PI / 2, -Math.PI / 2, true)
		c.closePath()
		const lit = c.createRadialGradient(-mr * 0.3, -mr * 0.3, mr * 0.1, 0, 0, mr)
		lit.addColorStop(0, "#fffbef")
		lit.addColorStop(1, "#d9d3c3")
		c.fillStyle = lit
		c.fill()
		c.clip()
		c.rotate(-ang)
		c.fillStyle = "rgba(120, 118, 128, 0.3)"
		for (const [mx, my, r] of MARIA) {
			c.beginPath()
			c.arc(mx * mr, my * mr, r * mr, 0, 2 * Math.PI)
			c.fill()
		}
		c.restore()
	}

	/**
	 * The Moon's last hours in space, as one tapered ribbon that fades toward its tail: only the stretch on
	 * the asked side of the globe (in front of it, or behind it, where the globe then covers what it should).
	 */
	function drawStreak(c: CanvasRenderingContext2D, t: number, front: boolean) {
		const pts: Array<[number, number]> = []
		for (let s = 0; s <= 90; s += 6) {
			const v = toView(VIEW_CENTER, subLunar(t - s * MIN))
			if (v.z >= 0 !== front) break
			pts.push(screen(v, K))
		}
		if (pts.length < 2) return
		const n = pts.length
		const left: Array<[number, number]> = []
		const right: Array<[number, number]> = []
		pts.forEach(([x, y], i) => {
			const [ax, ay] = pts[Math.max(0, i - 1)]
			const [bx, by] = pts[Math.min(n - 1, i + 1)]
			const len = Math.hypot(bx - ax, by - ay) || 1
			// a little narrower than the Moon at its head, a point at the tail
			const w = mr * 0.5 * (1 - i / (n - 1))
			left.push([x - ((by - ay) / len) * w, y + ((bx - ax) / len) * w])
			right.push([x + ((by - ay) / len) * w, y - ((bx - ax) / len) * w])
		})
		c.beginPath()
		left.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
		for (let i = n - 1; i >= 0; i--) c.lineTo(right[i][0], right[i][1])
		c.closePath()
		const fade = c.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1])
		fade.addColorStop(0, "rgba(255, 246, 220, 0.22)")
		fade.addColorStop(1, "rgba(255, 246, 220, 0)")
		c.fillStyle = fade
		c.fill()
	}

	function draw(t: number) {
		if (!ctx || !W) return
		const path = geoPath(projection, ctx)
		const moon = subLunar(t)
		const mv = toView(VIEW_CENTER, moon)
		const [mx, my] = screen(mv, K)
		ctx.setTransform(1, 0, 0, 1, 0, 0)
		ctx.drawImage(skyLayer, 0, 0)
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
		// behind the Earth: drawn first, so the globe hides what it covers
		if (mv.z < 0) {
			drawStreak(ctx, t, false)
			drawMoon(ctx, mx, my, t)
		}
		ctx.setTransform(1, 0, 0, 1, 0, 0)
		ctx.drawImage(globeLayer, 0, 0)
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

		// night, with a soft edge, and the part of it the Moon lights
		const night = opposite(subSolar(t))
		ctx.fillStyle = PALETTE.night
		for (const r of NIGHT_RINGS) {
			ctx.beginPath()
			path(circle.center(night).radius(r)())
			ctx.fill()
		}
		ctx.save()
		ctx.beginPath()
		path(circle.center(night).radius(NIGHT_RINGS[0])())
		ctx.clip()
		ctx.beginPath()
		path(circle.center(moon).radius(90)())
		ctx.fillStyle = PALETTE.moonlight
		ctx.fill()
		ctx.restore()
		// where the Moon sits on the horizon: inside this line it's up. Drawn as a line, not as the
		// clipped polygon, or the stroke would also run along the globe's rim
		ctx.beginPath()
		path({ type: "LineString", coordinates: circle.center(moon).radius(90)().coordinates[0] })
		ctx.lineWidth = 2.6
		ctx.strokeStyle = "rgba(12, 18, 44, 0.35)"
		ctx.stroke()
		ctx.setLineDash([4, 4])
		ctx.lineWidth = 1.2
		ctx.strokeStyle = "rgba(232, 238, 255, 0.85)"
		ctx.stroke()
		ctx.setLineDash([])

		// the ground track: what's left behind fades, what's ahead is dotted
		const i = Math.max(0, Math.min(track.length - 1, Math.floor((t - track[0].t) / (TRACK_STEP * MIN))))
		ctx.lineCap = "round"
		ctx.lineJoin = "round"
		for (let a = 0; a < i; a += 6) {
			const b = Math.min(i, a + 6)
			const coordinates = track.slice(a, b + 1).map((p) => p.p)
			if (b === i) coordinates.push(moon)
			const fade = Math.max(0.1, 1 - (t - track[b].t) / (TRACK_MEMORY * HOUR))
			const line = { type: "LineString" as const, coordinates }
			ctx.beginPath()
			path(line)
			ctx.lineWidth = 5
			ctx.strokeStyle = `rgba(${PALETTE.track}, ${(0.16 * fade).toFixed(3)})`
			ctx.stroke()
			ctx.lineWidth = 1.8
			ctx.strokeStyle = `rgba(${PALETTE.track}, ${(0.95 * fade).toFixed(3)})`
			ctx.stroke()
		}
		ctx.beginPath()
		path({ type: "LineString", coordinates: [moon, ...track.slice(i + 1, i + 1 + 150).map((p) => p.p)] })
		ctx.setLineDash([1.5, 5])
		ctx.lineWidth = 1.4
		ctx.strokeStyle = `rgba(${PALETTE.track}, 0.45)`
		ctx.stroke()
		ctx.setLineDash([])

		// Córdoba: brighter while the Moon is up there
		const up = moonFrom(PLACE, t).alt > -0.83
		const cba = toView(VIEW_CENTER, [PLACE.lon, PLACE.lat])
		const [px, py] = screen(cba)
		if (up) {
			ctx.beginPath()
			ctx.arc(px, py, 9, 0, 2 * Math.PI)
			ctx.fillStyle = "rgba(220, 230, 255, 0.28)"
			ctx.fill()
		}
		ctx.beginPath()
		ctx.arc(px, py, 3.4, 0, 2 * Math.PI)
		ctx.fillStyle = up ? "#f4f6ff" : "#8b3a2a"
		ctx.fill()
		ctx.lineWidth = 1.2
		ctx.strokeStyle = "#1b0e0a"
		ctx.stroke()
		ctx.font = "700 12px system-ui, sans-serif"
		ctx.textAlign = "left"
		ctx.textBaseline = "middle"
		ctx.lineWidth = 3
		ctx.strokeStyle = "rgba(10, 12, 24, 0.75)"
		ctx.strokeText(PLACE.name, px + 8, py)
		ctx.fillStyle = "#fbf6ea"
		ctx.fillText(PLACE.name, px + 8, py)

		// in front of the Earth: the spot it stands over, a thread up to it, the Moon
		if (mv.z >= 0) {
			const [gx, gy] = screen(mv)
			const spot = ctx.createRadialGradient(gx, gy, 0, gx, gy, 14)
			spot.addColorStop(0, "rgba(255, 240, 190, 0.7)")
			spot.addColorStop(1, "rgba(255, 240, 190, 0)")
			ctx.fillStyle = spot
			ctx.beginPath()
			ctx.arc(gx, gy, 14, 0, 2 * Math.PI)
			ctx.fill()
			ctx.beginPath()
			ctx.moveTo(gx, gy)
			ctx.lineTo(mx, my)
			ctx.setLineDash([2, 3])
			ctx.lineWidth = 1
			ctx.strokeStyle = "rgba(255, 244, 210, 0.6)"
			ctx.stroke()
			ctx.setLineDash([])
			ctx.beginPath()
			ctx.arc(gx, gy, 2.6, 0, 2 * Math.PI)
			ctx.fillStyle = "#fff6d6"
			ctx.fill()
			drawStreak(ctx, t, true)
			drawMoon(ctx, mx, my, t)
		}
		updateHud(t)
	}

	/* ---------- the words around it ---------- */
	const shown = new Map<HTMLElement, string>()
	const write = (el: HTMLElement, text: string) => {
		if (shown.get(el) === text) return
		shown.set(el, text)
		el.textContent = text
	}
	let beatShown = -2
	function updateHud(t: number) {
		const c = argClock(t)
		write(hud.day, `${cap(c.weekday)} ${c.day} de ${c.month}`)
		write(hud.time, c.time)
		write(hud.phase, `Luna ${Math.round(moonFace(t).illum * 100)} % iluminada`)
		const m = moonFrom(PLACE, t)
		// the little horizon, looking north: east on the right, the zenith on top; below the horizon the
		// Moon slips behind the ground (it's drawn under it)
		const a = ((((m.az + 180) % 360) + 360) % 360) - 180
		const alt = Math.max(-25, m.alt)
		const gx = 80 + 60 * Math.cos((alt * Math.PI) / 180) * Math.sin((a * Math.PI) / 180)
		const gy = 70 - 60 * Math.sin((alt * Math.PI) / 180)
		hud.gaugeMoon.setAttribute("cx", gx.toFixed(1))
		hud.gaugeMoon.setAttribute("cy", Math.min(94, gy).toFixed(1))
		const sunAlt = sunAltitude(PLACE, t)
		hud.gaugeSky.setAttribute("fill", sunAlt > 0 ? "#6b9fd1" : sunAlt > -6 ? "#b77a63" : sunAlt > -12 ? "#2b2f5c" : "#0d1533")
		const b = beatAt(beats, t)
		if (b !== beatShown) {
			beatShown = b
			if (b >= 0) {
				hud.beatTitle.textContent = beats[b].title
				hud.beatText.textContent = beats[b].text
				hud.beat.classList.add(hud.beatOn)
			} else hud.beat.classList.remove(hud.beatOn)
		}
		hud.progress.style.transform = `scaleX(${((t - WINDOW.from) / (WINDOW.to - WINDOW.from)).toFixed(4)})`
	}

	/* ---------- playing ---------- */
	// with reduced motion it waits on Christmas Eve's sunset, the moment the post is about
	let t = reduce ? beats[2].t : WINDOW.from
	let playing = false
	let raf = 0
	let prev = 0
	let holdUntil = 0
	// the stop at the beat just passed: how long it lasts and how far into it we are (real ms, playing only)
	let stopTotal = 0
	let stopInto = 0
	let onScreen = true
	function tick(now: number) {
		raf = 0
		const dt = prev ? Math.min(50, now - prev) : 16
		prev = now
		if (playing) {
			if (holdUntil) {
				if (now >= holdUntil) {
					holdUntil = 0
					t = WINDOW.from
					stopTotal = stopInto = 0
				}
			} else {
				let rate = playRate(t, beats)
				if (stopInto < stopTotal) {
					rate = dwellRate(rate, stopInto, stopTotal)
					stopInto += dt
				}
				const next = t + dt * rate
				const crossed = beatCrossed(beats, t, next)
				if (crossed >= 0) {
					stopTotal = readingTime(beats[crossed])
					stopInto = 0
				}
				t = next
				if (t >= WINDOW.to) {
					t = WINDOW.to
					holdUntil = now + END_HOLD
				}
			}
		}
		draw(t)
		if (playing && onScreen) raf = requestAnimationFrame(tick)
	}
	const wake = () => {
		if (!raf && playing && onScreen) {
			prev = 0
			raf = requestAnimationFrame(tick)
		}
	}
	function setPlaying(p: boolean) {
		playing = p
		onPlaying(p)
		if (p) wake()
		else {
			cancelAnimationFrame(raf)
			raf = 0
		}
	}

	const ro = typeof ResizeObserver === "function"
		? new ResizeObserver(() => {
				layout()
				draw(t)
			})
		: null
	ro?.observe(root)
	const io = typeof IntersectionObserver === "function"
		? new IntersectionObserver(([entry]) => {
				onScreen = entry.isIntersecting
				wake()
			})
		: null
	io?.observe(root)
	layout()
	draw(t)
	if (!reduce) setPlaying(true)
	else onPlaying(false)

	return {
		play: () => setPlaying(true),
		pause: () => setPlaying(false),
		restart() {
			t = WINDOW.from
			holdUntil = 0
			stopTotal = stopInto = 0
			draw(t)
			setPlaying(true)
		},
		destroy() {
			cancelAnimationFrame(raf)
			ro?.disconnect()
			io?.disconnect()
		},
	}
}

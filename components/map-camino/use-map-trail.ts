"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import type { TrailGeometry } from "@/components/camino/use-trail"
import type { MapRoute } from "@/lib/trail/map-route"

interface Point {
	x: number
	y: number
}

const at = (p: Point) => `${p.x} ${p.y}`

/** Where an element sits inside `root`, from layout alone: unlike getBoundingClientRect it ignores
 * transforms, so a cairn growing as it becomes the current one (a CSS scale, mid-transition when
 * the trail rebuilds) still reads at the same spot. */
function layoutCentre(el: HTMLElement, root: HTMLElement): Point {
	let x = el.offsetWidth / 2
	let y = el.offsetHeight / 2
	let node: HTMLElement | null = el
	while (node && node !== root) {
		x += node.offsetLeft
		y += node.offsetTop
		node = node.offsetParent as HTMLElement | null
		if (node && node !== root && !root.contains(node)) {
			// root isn't an offsetParent on the way up: measure against it directly
			const a = node.getBoundingClientRect()
			const b = root.getBoundingClientRect()
			x += a.left - b.left
			y += a.top - b.top
			break
		}
	}
	return { x, y }
}

/** Catmull-Rom segments i → i+1 for i in [from, to), as cubic-bezier commands. */
function segments(pts: Point[], from: number, to: number): string {
	let d = ""
	for (let i = from; i < to; i++) {
		const p0 = pts[i - 1] || pts[i]
		const p1 = pts[i]
		const p2 = pts[i + 1]
		const p3 = pts[i + 2] || p2
		const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
		const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
		d += ` C ${at(c1)}, ${at(c2)}, ${at(p2)}`
	}
	return d
}

/** A smooth curve through all the points. */
const smoothPath = (pts: Point[]) => `M ${at(pts[0])}${segments(pts, 0, pts.length - 1)}`

/** The side of the fork not taken, over the trail's points without the picked side: it leaves the
 * trail at `pts[from]`, runs through `lane` and rejoins it at `pts[from + 1]`. */
function branchPath(pts: Point[], from: number, lane: Point[]): string {
	const via = [pts[from - 1] || pts[from], pts[from], ...lane, pts[from + 1], pts[from + 2] || pts[from + 1]]
	return `M ${at(pts[from])}${segments(via, 1, via.length - 2)}`
}

/**
 * The points the trail curve passes through: from the start landmark (the village, so the walk
 * begins there) or else the top edge, through every cairn, and into the end landmark (the summit)
 * or else off the bottom edge.
 */
export function trailPoints(cairns: Point[], height: number, start?: Point, end?: Point): Point[] {
	const first = cairns[0]
	const last = cairns[cairns.length - 1]
	return [start ?? { x: first.x, y: 0 }, ...cairns, end ?? { x: last.x, y: height }]
}

interface Args {
	trailRef: RefObject<HTMLDivElement | null>
	fullRef: RefObject<SVGPathElement | null>
	walkedRef: RefObject<SVGPathElement | null>
	/** the side of the fork not taken */
	branchFullRef: RefObject<SVGPathElement | null>
	/** the node the user is on (its cairn carries `data-step-id`) */
	currentId: string
	/** the side of the fork the main trail runs through (A until one is picked) */
	route: MapRoute | null
}

/**
 * Curve from the village through the cairns into the summit, solid up to the current node (dotted
 * after), and scroll to the current node once. At the fork (`[data-fork]` with two `[data-lane]`s)
 * the main trail runs through the picked side and `branchFullRef` through the other. SSR / jsdom
 * safe. Returns geometry for `<Scenery>`.
 */
export function useMapTrail({ trailRef, fullRef, walkedRef, branchFullRef, currentId, route }: Args) {
	const [geometry, setGeometry] = useState<TrailGeometry | null>(null)
	const scrolledTo = useRef<string | null>(null)
	// the cairns' layout the scenery was last drawn for: picking a side or moving on a step
	// redraws the trail but keeps the scenery where it is
	const sceneryFor = useRef("")

	useEffect(() => {
		const trail = trailRef.current
		const full = fullRef.current
		const walked = walkedRef.current
		if (!trail || !full || !walked) return
		if (typeof walked.getTotalLength !== "function" || typeof walked.getPointAtLength !== "function") return

		let cancelled = false
		const svg = walked.ownerSVGElement
		const branch = branchFullRef.current

		function build() {
			if (cancelled) return
			const box = trail!.getBoundingClientRect()
			const w = trail!.clientWidth
			const h = trail!.clientHeight
			svg?.setAttribute("viewBox", `0 0 ${w} ${h}`)

			const centre = (el: Element, fy = 0.5): Point => {
				const r = el.getBoundingClientRect()
				return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height * fy }
			}
			const fork = trail!.querySelector<HTMLElement>("[data-fork]")
			const cairnEls = Array.from(trail!.querySelectorAll<HTMLElement>("[data-cairn]"))
			const outside = cairnEls.filter((el) => !fork?.contains(el))
			const afterFork = (el: Element) => !!fork && !!(fork.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)
			const pre = outside.filter((el) => !afterFork(el)).map((el) => centre(el))
			const post = outside.filter(afterFork).map((el) => centre(el))
			const lanes = fork
				? (["A", "B"] as const).map((r) =>
						Array.from(fork.querySelectorAll(`[data-lane="${r}"] [data-cairn]`)).map((el) => centre(el)),
					)
				: []
			const pick = route === "B" ? 1 : 0
			const nodes = lanes.length === 2 ? [...pre, ...lanes[pick], ...post] : [...pre, ...post]
			if (nodes.length < 2) return

			const startEl = trail!.querySelector("[data-trail-start]")
			const endEl = trail!.querySelector("[data-trail-end]")
			const pts = trailPoints(nodes, h, startEl ? centre(startEl) : undefined, endEl ? centre(endEl, 0.6) : undefined)
			const d = smoothPath(pts)
			full!.setAttribute("d", d)
			walked!.setAttribute("d", d)

			const len = walked!.getTotalLength()
			walked!.style.strokeDasharray = String(len)

			const N = 900
			const sample: Point[] = []
			for (let i = 0; i <= N; i++) {
				const p = walked!.getPointAtLength((len * i) / N)
				sample.push({ x: p.x, y: p.y })
			}
			const lenNear = (n: Point) => {
				let best = 0
				let bd = Infinity
				for (let i = 0; i <= N; i++) {
					const dx = sample[i].x - n.x
					const dy = sample[i].y - n.y
					const dd = dx * dx + dy * dy
					if (dd < bd) {
						bd = dd
						best = i
					}
				}
				return (len * best) / N
			}

			const points: Point[] = []
			for (let i = 0; i <= N; i += 20) points.push(sample[i])

			// the side not taken: it leaves after the last cairn before the fork (pts[pre.length], as
			// pts[0] is the start) and rejoins at the first one after it
			if (branch) {
				if (lanes.length === 2 && lanes[1 - pick].length && pre.length && post.length) {
					const split = pre.length
					const join = split + lanes[pick].length + 1
					const bd = branchPath([...pts.slice(0, split + 1), ...pts.slice(join)], split, lanes[1 - pick])
					branch.setAttribute("d", bd)
					const blen = branch.getTotalLength()
					for (let i = 0; i <= 30; i++) {
						const p = branch.getPointAtLength((blen * i) / 30)
						points.push({ x: p.x, y: p.y })
					}
				} else branch.removeAttribute("d")
			}

			const currentEl = trail!.querySelector<HTMLElement>(`[data-step-id="${CSS.escape(currentId)}"]`)
			walked!.style.strokeDashoffset = String(currentEl ? len - lenNear(centre(currentEl)) : len)

			const cairns = cairnEls.map((el) => centre(el))
			const key = `${w}x${h}:${cairnEls.map((el) => at(layoutCentre(el, trail!))).join(";")}`
			if (key !== sceneryFor.current) {
				sceneryFor.current = key
				setGeometry({
					pathD: d,
					width: w,
					height: h,
					trailPoints: points,
					cairns: cairns.map((n) => ({ x: n.x, y: n.y, side: n.x < w / 2 ? "left" : "right" })),
				})
			}

			if (scrolledTo.current !== currentId && currentEl) {
				scrolledTo.current = currentId
				requestAnimationFrame(() => currentEl.scrollIntoView({ block: "center", behavior: "auto" }))
			}
		}

		build()
		let resizeTimer: number | undefined
		let fadeTimer: number | undefined
		let lastWidth = trail.clientWidth
		const rebuild = () => {
			build()
			// let <Scenery> re-measure and regenerate before fading back in
			fadeTimer = window.setTimeout(() => delete trail.dataset.resizing, 120)
		}
		const onResize = () => {
			// A width change (sidebar opening/closing, window resize) moves every cairn
			// sideways: fade the trail and scenery out while it settles (CSS keys off
			// data-resizing), redraw, then fade back in. Height-only changes (drawings
			// loading) just redraw.
			if (trail.clientWidth !== lastWidth) {
				lastWidth = trail.clientWidth
				window.clearTimeout(fadeTimer)
				trail.dataset.resizing = ""
			}
			window.clearTimeout(resizeTimer)
			resizeTimer = window.setTimeout(rebuild, 150)
		}
		// Watch the trail box itself, not the window: drawings load late and push the cairns
		// down, and the dashboard sidebar changes the width without a window resize — either
		// one leaves the path off the cairns until rebuilt.
		const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null
		if (ro) ro.observe(trail)
		else window.addEventListener("resize", onResize)
		if (document.fonts?.ready) document.fonts.ready.then(() => build())

		return () => {
			cancelled = true
			ro?.disconnect()
			window.removeEventListener("resize", onResize)
			window.clearTimeout(resizeTimer)
			window.clearTimeout(fadeTimer)
			delete trail.dataset.resizing
		}
	}, [trailRef, fullRef, walkedRef, branchFullRef, currentId, route])

	return { geometry }
}

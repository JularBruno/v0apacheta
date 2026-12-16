"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

interface Point {
	x: number
	y: number
}

export interface TrailGeometry {
	/** the trail path `d`, in a `0 0 width height` coordinate space */
	pathD: string
	width: number
	height: number
	/** points sampled along the trail, for placing scenery near the path */
	trailPoints: Point[]
	/** cairn centres + which side of the trail they sit on */
	cairns: Array<Point & { side: "left" | "right" }>
}

interface Args {
	trailRef: RefObject<HTMLDivElement | null>
	fullRef: RefObject<SVGPathElement | null>
	walkedRef: RefObject<SVGPathElement | null>
	/** the second side of a fork, only for trails that have one */
	branchFullRef?: RefObject<SVGPathElement | null>
	branchWalkedRef?: RefObject<SVGPathElement | null>
	/** the side of the fork that was picked (0 or 1): the main path runs through it, the branch through the other */
	forkSide?: 0 | 1 | null
	count: number
}

const at = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`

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

/** The other side of a fork, over the trail's points without the picked lane: it leaves the
 * trail at `pts[from]`, runs through `lane` and rejoins it at `pts[from + 1]`. */
function branchPath(pts: Point[], from: number, lane: Point[]): string {
	const via = [pts[from - 1] || pts[from], pts[from], ...lane, pts[from + 1], pts[from + 2] || pts[from + 1]]
	return `M ${at(pts[from])}${segments(via, 1, via.length - 2)}`
}

/**
 * Draws a curve through the cairns and links how much of it is "walked" to the
 * scroll position — solid behind the reader, dotted ahead, both directions.
 * Also reports which chapter is active and which have been reached.
 *
 * SSR / jsdom safe: bails out where SVG geometry APIs are missing.
 */
export function useTrail({ trailRef, fullRef, walkedRef, branchFullRef, branchWalkedRef, forkSide, count }: Args) {
	const [activeIndex, setActiveIndex] = useState(0)
	const [reachedCount, setReachedCount] = useState(0)
	const [inView, setInView] = useState<boolean[]>(() => Array(count).fill(false))
	const [geometry, setGeometry] = useState<TrailGeometry | null>(null)

	const geo = useRef({
		len: 0,
		anchorsY: [] as number[],
		anchorsL: [] as number[],
		/** how much of the main trail the fork takes up, and the other side's length */
		fork: null as { from: number; to: number; len: number } | null,
	})
	// the picked side is read inside build(); changing it redraws the trail without restarting the
	// observers, and keeps the scenery where it is (the page's layout doesn't change with it)
	const side = useRef<0 | 1>(forkSide ?? 0)
	const rebuild = useRef<((keepScenery: boolean) => void) | null>(null)
	useEffect(() => {
		side.current = forkSide ?? 0
		rebuild.current?.(true)
	}, [forkSide])

	useEffect(() => {
		const trail = trailRef.current
		const full = fullRef.current
		const walked = walkedRef.current
		if (!trail || !full || !walked) return
		if (typeof walked.getTotalLength !== "function" || typeof walked.getPointAtLength !== "function") return

		let cancelled = false
		const svg = walked.ownerSVGElement
		const stations = () => Array.from(trail.querySelectorAll<HTMLElement>("[data-station]"))
		// the point that says where a stop is: the fork's sign, else its (first) cairn
		const marker = (el: HTMLElement) => el.querySelector<HTMLElement>("[data-waypoint], [data-cairn]") ?? el

		/** Lays the trail out again. `keepScenery` skips the new geometry, so the scenery isn't redrawn. */
		function build(keepScenery = false) {
			if (cancelled) return
			const box = trail!.getBoundingClientRect()
			const w = trail!.clientWidth
			const h = trail!.clientHeight
			svg?.setAttribute("viewBox", `0 0 ${w} ${h}`)

			const centre = (el: HTMLElement): Point => {
				const r = el.getBoundingClientRect()
				return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }
			}
			// a fork lane: its cairn, then straight down to the lane's foot when the lane is tall
			// (the picked place sits between the lanes, so the trail runs beside it, not under it)
			const lanePoints = (el: HTMLElement): Point[] => {
				const cairn = el.querySelector<HTMLElement>("[data-cairn]")
				if (!cairn) return [centre(el)]
				const c = centre(cairn)
				const foot = el.getBoundingClientRect().bottom - box.top
				return foot - c.y > 90 ? [c, { x: c.x, y: foot }] : [c]
			}

			// each stop: the waypoints the trail passes first (the fork's sign), then its lanes
			// (one; two at a fork, the trail splitting at the point just before them). A stop that is
			// itself a lane (the opening one) runs the trail down from its cairn to its foot.
			const stops = stations().map((el) => {
				const way = Array.from(el.querySelectorAll<HTMLElement>("[data-waypoint]")).map(centre)
				const laneEls = el.hasAttribute("data-lane") ? [el] : Array.from(el.querySelectorAll<HTMLElement>("[data-lane]"))
				const lanes = laneEls.map(lanePoints)
				return { way, lanes: lanes.length ? lanes : [[centre(el.querySelector<HTMLElement>("[data-cairn]") ?? el)]] }
			})
			if (stops.length < 2) return

			const pick = side.current
			const nodes: Point[] = []
			// at a fork: where the trail splits (an index into pts[] below), how many points the picked
			// lane adds, and the other lane
			let fork: { split: number; lane: number; other: Point[] } | null = null
			for (const stop of stops) {
				nodes.push(...stop.way)
				if (stop.lanes.length > 1) {
					// pts[] starts with the top of the trail, so the last node so far is pts[nodes.length]
					fork = { split: nodes.length, lane: stop.lanes[pick].length, other: stop.lanes[1 - pick] }
					nodes.push(...stop.lanes[pick])
				} else nodes.push(...stop.lanes[0])
			}

			// the trail ends inside a `[data-trail-end]` drawing (the summit) when there is one, else at the bottom
			const endEl = trail!.querySelector<HTMLElement>("[data-trail-end]")
			const tail: Point = endEl
				? (() => {
						const r = endEl.getBoundingClientRect()
						return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height * 0.6 }
					})()
				: { x: nodes[nodes.length - 1].x, y: h }
			const pts: Point[] = [{ x: nodes[0].x, y: 0 }, ...nodes, tail]
			const d = smoothPath(pts)
			full!.setAttribute("d", d)
			walked!.setAttribute("d", d)

			const len = walked!.getTotalLength()
			walked!.style.strokeDasharray = String(len)

			const N = 700
			const sample: Point[] = []
			for (let i = 0; i <= N; i++) {
				const p = walked!.getPointAtLength((len * i) / N)
				sample.push({ x: p.x, y: p.y })
			}
			const lenNear = (n: Point) => {
				let best = 0
				let bd = Infinity
				for (let j = 0; j <= N; j++) {
					const dx = sample[j].x - n.x
					const dy = sample[j].y - n.y
					const dd = dx * dx + dy * dy
					if (dd < bd) {
						bd = dd
						best = j
					}
				}
				return (len * best) / N
			}

			let forked: { from: number; to: number; len: number } | null = null
			const branchFull = branchFullRef?.current
			const branchWalked = branchWalkedRef?.current
			if (fork && branchFull && branchWalked) {
				// the picked lane is pts[split + 1 .. split + lane]; both lanes rejoin at the point after it
				const { split, lane, other } = fork
				const join = split + lane + 1
				const branch = branchPath([...pts.slice(0, split + 1), ...pts.slice(join)], split, other)
				branchFull.setAttribute("d", branch)
				branchWalked.setAttribute("d", branch)
				const branchLen = branchWalked.getTotalLength()
				branchWalked.style.strokeDasharray = String(branchLen)
				forked = { from: lenNear(pts[split]), to: lenNear(pts[join]), len: branchLen }
			}

			geo.current = {
				len,
				anchorsY: [0, ...nodes.map((n) => n.y), tail.y],
				anchorsL: [0, ...nodes.map(lenNear), len],
				fork: forked,
			}

			update()
			if (keepScenery) return

			const trailPoints: Point[] = []
			for (let i = 0; i <= N; i += 16) trailPoints.push(sample[i])
			const cairnPts = stops.flatMap((s) => s.lanes.map((lane) => lane[0]))
			setGeometry({
				pathD: d,
				width: w,
				height: h,
				trailPoints,
				cairns: cairnPts.map((n) => ({ x: n.x, y: n.y, side: n.x < w / 2 ? "left" : "right" })),
			})
		}

		function update() {
			const { len, anchorsY, anchorsL } = geo.current
			if (!len) return

			const box = trail!.getBoundingClientRect()
			let mid = window.innerHeight / 2 - box.top
			mid = Math.max(anchorsY[0], Math.min(anchorsY[anchorsY.length - 1], mid))

			let reach = 0
			for (let i = 0; i < anchorsY.length - 1; i++) {
				if (mid >= anchorsY[i] && mid <= anchorsY[i + 1]) {
					const span = anchorsY[i + 1] - anchorsY[i] || 1
					const t = (mid - anchorsY[i]) / span
					reach = anchorsL[i] + t * (anchorsL[i + 1] - anchorsL[i])
					break
				}
			}
			walked!.style.strokeDashoffset = String(len - reach)
			const { fork } = geo.current
			const branchWalked = branchWalkedRef?.current
			if (fork && branchWalked) {
				const t = Math.max(0, Math.min(1, (reach - fork.from) / (fork.to - fork.from || 1)))
				branchWalked.style.strokeDashoffset = String(fork.len * (1 - t))
			}

			const vmid = window.innerHeight / 2
			let here = 0
			let hd = Infinity
			let reached = 0
			stations().forEach((station, i) => {
				const r = marker(station).getBoundingClientRect()
				const centre = r.top + r.height / 2
				const dist = Math.abs(centre - vmid)
				if (dist < hd) {
					hd = dist
					here = i
				}
				if (r.top < window.innerHeight * 0.62) reached = i + 1
			})
			setActiveIndex((prev) => (prev === here ? prev : here))
			setReachedCount((prev) => (prev === reached ? prev : reached))
		}

		let ticking = false
		const onScroll = () => {
			if (ticking) return
			ticking = true
			requestAnimationFrame(() => {
				update()
				ticking = false
			})
		}

		const io = new IntersectionObserver(
			(entries) => {
				setInView((prev) => {
					let changed = false
					const next = prev.slice()
					entries.forEach((e) => {
						const idx = Number((e.target as HTMLElement).dataset.station)
						if (e.isIntersecting && !next[idx]) {
							next[idx] = true
							changed = true
						}
					})
					return changed ? next : prev
				})
			},
			{ rootMargin: "0px 0px -35% 0px" },
		)
		trail.querySelectorAll<HTMLElement>("[data-station]").forEach((el) => io.observe(el))

		let resizeTimer: number | undefined
		const onResize = () => {
			window.clearTimeout(resizeTimer)
			resizeTimer = window.setTimeout(() => build(), 150)
		}

		window.addEventListener("scroll", onScroll, { passive: true })
		// Watch the trail box itself, not the window: milestone images load late and
		// push the cairns down without a window resize.
		const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null
		if (ro) ro.observe(trail)
		else window.addEventListener("resize", onResize)
		if (document.fonts?.ready) document.fonts.ready.then(() => build())
		rebuild.current = build
		build()

		return () => {
			cancelled = true
			rebuild.current = null
			window.removeEventListener("scroll", onScroll)
			window.removeEventListener("resize", onResize)
			ro?.disconnect()
			io.disconnect()
			window.clearTimeout(resizeTimer)
		}
	}, [trailRef, fullRef, walkedRef, branchFullRef, branchWalkedRef, count])

	return { activeIndex, reachedCount, inView, geometry }
}

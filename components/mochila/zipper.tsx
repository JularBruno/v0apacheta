"use client"

import { useLayoutEffect, useRef } from "react"

import styles from "./mochila.module.css"

/** Outer corner radius of a pack half, inside its border (46px radius minus the 2.5px border). */
const RADIUS = 43.5

/**
 * One side of the zipper around a pack half's rim, with its stitching. The back half's runs up
 * the left, across the top and down the right, open toward the fold; the front half's is the
 * mirror image. Drawn in real pixels and redrawn whenever the half changes size, so the teeth
 * keep their spacing at every height.
 */
function zipPath(w: number, h: number, i: number, openAt: "top" | "bottom") {
	const r = Math.max(0, RADIUS - i)
	if (openAt === "bottom") {
		return `M${i} ${h} V${r + i} A${r} ${r} 0 0 1 ${r + i} ${i} H${w - r - i} A${r} ${r} 0 0 1 ${w - i} ${r + i} V${h}`
	}
	return `M${i} 0 V${h - r - i} A${r} ${r} 0 0 0 ${r + i} ${h - i} H${w - r - i} A${r} ${r} 0 0 0 ${w - i} ${h - r - i} V0`
}

const LAYERS = [
	{ className: styles.zStitch, inset: 14.5 },
	{ className: styles.zTape, inset: 8 },
	{ className: styles.zTeeth, inset: 8 },
]

export function Zipper({ openAt }: { openAt: "top" | "bottom" }) {
	const ref = useRef<SVGSVGElement>(null)

	useLayoutEffect(() => {
		const svg = ref.current
		const half = svg?.parentElement
		if (!svg || !half) return
		const draw = () => {
			const w = half.clientWidth
			const h = half.clientHeight
			if (!w || !h) return
			svg.setAttribute("viewBox", `0 0 ${w} ${h}`)
			svg.querySelectorAll("path").forEach((p, n) => p.setAttribute("d", zipPath(w, h, LAYERS[n].inset, openAt)))
		}
		draw()
		if (typeof ResizeObserver === "undefined") return
		const ro = new ResizeObserver(draw)
		ro.observe(half)
		return () => ro.disconnect()
	}, [openAt])

	return (
		<svg ref={ref} className={openAt === "top" ? `${styles.zip} ${styles.zipFront}` : styles.zip} aria-hidden="true">
			{LAYERS.map((l) => (
				<path key={l.className} className={l.className} />
			))}
		</svg>
	)
}

"use client"

import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

import { heapWidth, slot, tone } from "./piedras-model"
import styles from "./piedras.module.css"
import type { Flight } from "./use-flights"

/** How a stone looks: whole, the reserve's, spent (only its outline), asked for, an outline to fill… */
export type StoneKind = "whole" | "reserve" | "spent" | "owe" | "mold" | "drop" | "hidden"
export type StoneSpec = { kind: StoneKind; crumble?: number; drop?: number }

const KIND: Record<StoneKind, string> = {
	whole: "",
	reserve: styles.res,
	spent: styles.spent,
	owe: styles.owe,
	mold: styles.mold,
	drop: styles.drop,
	hidden: "",
}

export function stoneClass(i: number, ci: number, kind: StoneKind = "whole", crumble = false) {
	const t = tone(i, ci)
	return cn(styles.st, styles[`s${t.shape}`], styles[`t${t.shade}`], styles[`r${t.tilt}`], KIND[kind], crumble && styles.crumble)
}

/** The tint custom properties for a category's colour (none for plain stones and the reserve). */
export const tintStyle = (tint: string | null | undefined): CSSProperties => (tint ? ({ "--tint": tint } as CSSProperties) : {})

/**
 * A heap of stones standing on its shadow. `anchor` names it for flights; `stones` says how
 * each one looks, bottom row first. Stones in the air towards it are drawn "hidden" until they land.
 */
export function Heap({
	anchor,
	stones,
	maxR,
	ci = 0,
	tint,
	register,
	className,
	style,
}: {
	anchor: string
	stones: StoneSpec[]
	maxR: number
	/** the pile's index, so every pile's stones vary differently */
	ci?: number
	tint?: string | null
	register?: (id: string, el: HTMLElement | null) => void
	className?: string
	style?: CSSProperties
}) {
	const n = stones.length
	const w = heapWidth(n, maxR)
	return (
		<span
			className={cn(styles.heap, className)}
			data-anchor={anchor}
			ref={register ? (el) => register(anchor, el) : undefined}
			style={{ ...tintStyle(tint), ...style }}
			aria-hidden="true"
		>
			<span className={cn(styles.base, n === 0 && styles.spot)} style={{ left: -w / 2, width: w }} />
			{stones.map((s, i) => {
				const p = slot(i, n, maxR)
				const css: CSSProperties & Record<string, string | number> = { left: p.x, top: p.y }
				if (s.crumble != null) css["--cd"] = `${s.crumble}ms`
				if (s.drop != null) css["--d"] = `${s.drop}ms`
				if (s.kind === "hidden") css.visibility = "hidden"
				return <span key={i} className={stoneClass(i, ci, s.kind, s.crumble != null)} style={css} />
			})}
		</span>
	)
}

/** The stones in the air: x runs straight, y rises then falls, so each one draws an arc. */
export function FlightLayer({ flights }: { flights: Flight[] }) {
	return (
		<>
			{flights.map((f) => (
				<div
					key={f.id}
					className={styles.fx}
					style={{
						"--fx": `${f.from.x}px`, "--fy": `${f.from.y}px`, "--tx": `${f.to.x}px`, "--ty": `${f.to.y}px`,
						"--peak": `${f.peak}px`, "--d": `${f.delay}ms`, "--dur": `${f.duration}ms`, ...tintStyle(f.tint),
					} as CSSProperties}
				>
					<div className={styles.fy}>
						<span className={stoneClass(f.look.i, f.look.ci, f.look.reserve ? "reserve" : "whole")} />
					</div>
				</div>
			))}
		</>
	)
}

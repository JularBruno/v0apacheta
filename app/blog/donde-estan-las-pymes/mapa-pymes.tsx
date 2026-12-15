"use client"

import { useMemo, useState } from "react"

import Globo from "@/components/globo/globo"
import { DOT_RADIUS, type GloboPin } from "@/components/globo/globo-model"

import { PLACES, count, miles, type Measure } from "./lugares"

/** the biggest circle's radius, in pixels; the others keep their area in proportion */
const MAX_RADIUS = 32
const FILL = "rgba(139, 58, 42, 0.62)"
const SHOWN = 30

const MEASURES: Array<{ key: Measure; name: string; what: string; legend: number[] }> = [
	{ key: "all", name: "Todos los rubros", what: "locales de pymes", legend: [100000, 20000, 5000] },
	{ key: "industry", name: "Solo industria", what: "locales de pymes industriales", legend: [10000, 2000, 500] },
]

/**
 * The map of the post: a circle on each of the 30 partidos or departamentos with the most premises
 * of pymes, its area in proportion to how many, with a switch to industry alone. The same list is
 * in the page's table, server-rendered.
 */
export default function MapaPymes() {
	const [m, setM] = useState(0)
	const measure = MEASURES[m]

	const { pins, max } = useMemo(() => {
		const top = [...PLACES].sort((a, b) => count(b, measure.key) - count(a, measure.key)).slice(0, SHOWN)
		const max = count(top[0], measure.key)
		// the biggest first, so the small ones stay on top and can be hovered
		const pins: GloboPin[] = top.map((p) => ({
			lat: p.lat,
			lng: p.lng,
			icon: "dot",
			size: (MAX_RADIUS / DOT_RADIUS) * Math.sqrt(count(p, measure.key) / max),
			color: FILL,
			label: `${p.name}, ${p.province}: ${miles(p.premises)} locales de pymes, ${miles(p.industry)} de industria`,
		}))
		return { pins, max }
	}, [measure])

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap gap-2" role="group" aria-label="Qué muestra el mapa">
				{MEASURES.map((x, i) => (
					<button
						key={x.key}
						type="button"
						aria-pressed={m === i}
						onClick={() => setM(i)}
						className={
							m === i
								? "rounded-full border border-foreground bg-foreground px-3 py-1 text-sm font-semibold text-background"
								: "rounded-full border border-border px-3 py-1 text-sm hover:border-foreground"
						}
					>
						{x.name}
					</button>
				))}
			</div>
			<Globo
				pins={pins}
				label={`Globo centrado en Argentina con un círculo en cada uno de los ${SHOWN} partidos o departamentos con más ${measure.what}, más grande cuantos más tiene. Las flechas del teclado lo giran; la lista está también en la tabla de abajo.`}
				caption={`Los ${SHOWN} lugares con más ${measure.what} en 2022. Locales: CEP XXI`}
			/>
			<ul className="flex flex-wrap items-end gap-x-5 gap-y-2 text-sm" aria-label={`Referencias del mapa: tamaño del círculo según ${measure.what}`}>
				{measure.legend.map((n) => {
					const r = MAX_RADIUS * Math.sqrt(n / max)
					return (
						<li key={n} className="flex items-center gap-2">
							<svg width={2 * r + 2} height={2 * r + 2} viewBox={`0 0 ${2 * r + 2} ${2 * r + 2}`} aria-hidden="true">
								<circle cx={r + 1} cy={r + 1} r={r} fill={FILL} stroke="#fbf6ea" />
							</svg>
							<span>{miles(n)} locales</span>
						</li>
					)
				})}
			</ul>
		</div>
	)
}

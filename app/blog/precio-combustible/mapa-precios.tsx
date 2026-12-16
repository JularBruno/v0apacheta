"use client"

import { useMemo, useState } from "react"

import Globo from "@/components/globo/globo"
import type { GloboPin } from "@/components/globo/globo-model"

import { PRICES, PRODUCTS, QUARTER_COLORS, fecha, pesos, priceOf, quarterCuts, quarterOf, type ProductIndex } from "./precios"

/**
 * The map of the post: one dot per station that reported a price, coloured by which quarter of the
 * country's prices it falls in, with a switch between the four fuels. The same numbers are in the
 * page's tables, server-rendered, so nothing lives only here.
 */
export default function MapaPrecios() {
	const [product, setProduct] = useState<ProductIndex>(0)

	const { pins, cuts, count } = useMemo(() => {
		const withPrice = PRICES.stations.filter((s) => priceOf(s, product) !== null)
		const cuts = quarterCuts(withPrice.map((s) => priceOf(s, product) as number))
		const pins: GloboPin[] = withPrice.map((s) => {
			const price = priceOf(s, product) as number
			return {
				lat: s[0],
				lng: s[1],
				icon: "dot",
				color: QUARTER_COLORS[quarterOf(price, cuts)],
				label: `${PRICES.brands[s[2]]} · ${s[3]}, ${s[4]} · ${PRODUCTS[product].name} ${pesos(price)} · informado hasta el ${fecha(s[9])}`,
			}
		})
		return { pins, cuts, count: withPrice.length }
	}, [product])

	const ranges = [`hasta ${pesos(cuts[0] - 1)}`, `${pesos(cuts[0])} a ${pesos(cuts[1] - 1)}`, `${pesos(cuts[1])} a ${pesos(cuts[2] - 1)}`, `${pesos(cuts[2])} o más`]

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap gap-2" role="group" aria-label="Combustible que muestra el mapa">
				{PRODUCTS.map((p, i) => (
					<button
						key={p.key}
						type="button"
						aria-pressed={product === i}
						onClick={() => setProduct(i as ProductIndex)}
						className={
							product === i
								? "rounded-full border border-foreground bg-foreground px-3 py-1 text-sm font-semibold text-background"
								: "rounded-full border border-border px-3 py-1 text-sm hover:border-foreground"
						}
					>
						{p.name}
					</button>
				))}
			</div>
			<Globo
				pins={pins}
				label={`Globo centrado en Argentina con un punto por estación de servicio que informó el precio de ${PRODUCTS[product].name.toLowerCase()}, más oscuro cuanto más caro. Las flechas del teclado lo giran; los precios están también en las tablas por provincia y por bandera.`}
				caption={`${count} estaciones con precio de ${PRODUCTS[product].name.toLowerCase()}. Precios: Secretaría de Energía`}
			/>
			<ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label={`Referencias del mapa: precio de ${PRODUCTS[product].name.toLowerCase()} por litro`}>
				{ranges.map((range, i) => (
					<li key={range} className="flex items-center gap-2">
						<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
							<circle cx="6" cy="6" r="5" fill={QUARTER_COLORS[i]} stroke="#fbf6ea" />
						</svg>
						<span>{range}</span>
					</li>
				))}
			</ul>
		</div>
	)
}

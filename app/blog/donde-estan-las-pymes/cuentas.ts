import { FISCAL } from "./fiscal"
import { PROVINCES, type ProvinceRow } from "./provincias"

/** micro + small + medium */
export const pymesOf = (p: ProvinceRow) => p.micro + p.small + p.medium

/** one row per province (Buenos Aires whole), joining the pymes, the people and the 2025 fiscal figures */
export type ProvinceFiscal = {
	name: string
	pymes: number
	population: number
	/** pymes every thousand inhabitants */
	perThousand: number
	/** pesos per inhabitant, 2025 (null: no data) */
	iibbPerHead: number | null
	ownPerHead: number | null
	nationalPerHead: number
	/** of every 100 pesos between own taxes and what the Nation sends, how many are its own (null: no data) */
	ownShare: number | null
}

const partsOf = (name: string) =>
	name === "Buenos Aires" ? PROVINCES.filter((p) => p.name === "Conurbano (24 partidos)" || p.name === "Resto de Buenos Aires") : PROVINCES.filter((p) => p.name === name)

export const BY_PROVINCE: ProvinceFiscal[] = FISCAL.map((f) => {
	const parts = partsOf(f.name)
	if (parts.length === 0) throw new Error(`no pymes row for ${f.name}`)
	const pymes = parts.reduce((s, p) => s + pymesOf(p), 0)
	const population = parts.reduce((s, p) => s + p.population, 0)
	const perHead = (millions: number | null) => (millions === null ? null : (millions * 1e6) / population)
	return {
		name: f.name,
		pymes,
		population,
		perThousand: (pymes / population) * 1000,
		iibbPerHead: perHead(f.iibb),
		ownPerHead: perHead(f.own),
		nationalPerHead: (f.national * 1e6) / population,
		ownShare: f.own === null ? null : (f.own / (f.own + f.national)) * 100,
	}
}).sort((a, b) => b.perThousand - a.perThousand)

export const provinceNamed = (name: string) => BY_PROVINCE.find((p) => p.name === name) as ProvinceFiscal

/** Ingresos Brutos as a share of all own taxes, over the provinces with data */
export const IIBB_SHARE = (() => {
	const withData = FISCAL.filter((f) => f.own !== null && f.iibb !== null)
	return (withData.reduce((s, f) => s + (f.iibb as number), 0) / withData.reduce((s, f) => s + (f.own as number), 0)) * 100
})()

const ar = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 })
const ar1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const ar2 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** pesos per inhabitant, rounded: "$420.000", "$3,8 millones" */
export function pesosPerHead(x: number) {
	return x >= 1e6 ? `$${ar1.format(x / 1e6)} millones` : `$${ar.format(Math.round(x / 1000) * 1000)}`
}

/** an amount given in millions of pesos: "$1,80 billones", "$901.934 millones" */
export function pesosFromMillions(millions: number) {
	return millions >= 1e6 ? `$${ar2.format(millions / 1e6)} billones` : `$${ar.format(Math.round(millions))} millones`
}

export const comma = (x: number) => ar1.format(x)
export const whole = (x: number) => ar.format(Math.round(x))

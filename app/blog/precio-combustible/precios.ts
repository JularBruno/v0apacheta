/**
 * The pump prices behind /blog/precio-combustible, and the helpers the page and its map share.
 * estaciones.json is written by scripts/build-fuel-prices.mjs from the Secretaría de Energía's file;
 * run it again to bring the prices up to date (and change the post's updatedAt).
 */
import data from "./estaciones.json"

/** lat, lng, brand (index into brands), localidad, provincia, súper, premium, gasoil, gasoil premium, newest report */
export type Station = [number, number, number, string, string, number | null, number | null, number | null, number | null, string]

export type PriceData = {
	source: { file: string | null; url: string }
	/** prices reported before this day are left out */
	since: string
	/** the newest report in the file */
	latest: string
	brands: string[]
	stations: Station[]
	/** prices left out as errors (too far from the country's median) */
	dropped: number
}

export const PRICES = data as unknown as PriceData

export const PRODUCTS = [
	{ key: "super", name: "Nafta súper", column: 5 },
	{ key: "premium", name: "Nafta premium", column: 6 },
	{ key: "gasoil", name: "Gasoil", column: 7 },
	{ key: "gasoil3", name: "Gasoil premium", column: 8 },
] as const

export type ProductIndex = 0 | 1 | 2 | 3

export const priceOf = (s: Station, product: ProductIndex): number | null => s[PRODUCTS[product].column] as number | null

/**
 * One blue, light to dark, cheapest quarter to dearest: an ordinal ramp checked against the globe's
 * land colour (#e6c07e) with the dataviz validator (each step apart, the lightest at 2.4:1).
 */
export const QUARTER_COLORS = ["#257de0", "#1b64be", "#13519f", "#0b3570"] as const

export function median(xs: number[]): number {
	const s = [...xs].sort((a, b) => a - b)
	const m = s.length >> 1
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/** The three cuts that split the prices in four groups of about the same size. */
export function quarterCuts(xs: number[]): [number, number, number] {
	const s = [...xs].sort((a, b) => a - b)
	const at = (q: number) => s[Math.min(s.length - 1, Math.floor(q * s.length))]
	return [at(0.25), at(0.5), at(0.75)]
}

export const quarterOf = (price: number, cuts: readonly number[]): number => cuts.filter((c) => price >= c).length

/** 2239 -> "$2.239" */
export const pesos = (n: number): string => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")

/** "2026-11-24" -> "24/11/2026" */
export const fecha = (iso: string): string => iso.split("-").reverse().join("/")

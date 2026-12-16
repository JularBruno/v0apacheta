/**
 * The places on the map of /blog/donde-estan-las-pymes, and helpers the page and the map share.
 * lugares.json is written by scripts/build-pymes-map.mjs from CEP XXI's premises file (year 2022).
 */
import data from "./lugares.json"

export type Measure = "all" | "industry"

export type Place = { name: string; province: string; lat: number; lng: number; premises: number; industry: number }

const raw = data as unknown as { year: number; total: number; industry: number; places: Array<[string, string, number, number, number, number]> }

export const MAP_YEAR = raw.year
/** premises of pymes in the whole country, and those in industry */
export const MAP_TOTAL = { all: raw.total, industry: raw.industry }

export const PLACES: Place[] = raw.places.map(([name, province, lat, lng, premises, industry]) => ({ name, province, lat, lng, premises, industry }))

export const count = (p: Place, m: Measure) => (m === "all" ? p.premises : p.industry)

/** 144951 -> "144.951" */
export const miles = (n: number): string => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")

/** 74.35 -> "74,3 %" */
export const pct = (x: number, digits = 1): string => `${x.toFixed(digits).replace(".", ",")} %`

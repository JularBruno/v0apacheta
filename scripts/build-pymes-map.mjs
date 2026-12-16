#!/usr/bin/env node
/**
 * Build the map data for the Cuadernito post /blog/donde-estan-las-pymes: where the premises of
 * small and medium companies cluster, by partido or departamento.
 *
 * Source: CEP XXI (Ministerio de Economía), "Distribución geográfica de los establecimientos
 * productivos": every premise of a private employer, from AFIP and SIPA records, with a rounded spot,
 * its activity (CLAE) and a range of employees. The company's CUIT comes masked but the same for
 * all its premises, so premises can be added up per company. Year 2022, the newest in the file.
 *
 * A company counts as a pyme here when its premises add up to fewer than 200 employees, taking the
 * middle of each range (1-9 → 5, 10-49 → 30, 50-199 → 125, 200-499 → 350, 500+ → 750). It's an
 * estimate: the official size uses sales, which this file doesn't have. Industry = CLAE 10 to 33.
 * The city of Buenos Aires' fifteen comunas count as one place.
 *
 * Output: app/blog/donde-estan-las-pymes/lugares.json
 *   { year, total, industry, places: [[name, provincia, lat, lng, premises, industrial premises]] }
 *   places = the top TOP by premises plus the top TOP by industrial premises; lat/lng = the middle of
 *   their premises. total/industry = the whole country's counts, for the shares.
 *
 * Downloads are cached in node_modules/.cache/pymes. Usage: node scripts/build-pymes-map.mjs
 */
import { createReadStream } from "node:fs"
import { access, mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { createInterface } from "node:readline"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const cache = path.join(root, "node_modules/.cache/pymes")
const out = path.join(root, "app/blog/donde-estan-las-pymes/lugares.json")
const BASE = "https://cdn.produccion.gob.ar/cdn-cep/establecimientos-productivos/"
const FILES = { premises: "distribucion_establecimientos_productivos_sexo.csv", departments: "codigo_departamento_provincia.csv" }
const YEAR = "2022"
const TOP = 30

const PROVINCES = {
	2: "Ciudad de Buenos Aires", 6: "Buenos Aires", 10: "Catamarca", 14: "Córdoba", 18: "Corrientes", 22: "Chaco", 26: "Chubut",
	30: "Entre Ríos", 34: "Formosa", 38: "Jujuy", 42: "La Pampa", 46: "La Rioja", 50: "Mendoza", 54: "Misiones", 58: "Neuquén",
	62: "Río Negro", 66: "Salta", 70: "San Juan", 74: "San Luis", 78: "Santa Cruz", 82: "Santa Fe", 86: "Santiago del Estero",
	90: "Tucumán", 94: "Tierra del Fuego",
}
/** departments whose name alone doesn't say which city they hold, by "provincia|departamento" */
const RENAME = {
	"Buenos Aires|General Pueyrredón": "General Pueyrredon (Mar del Plata)",
	"Santa Fe|La Capital": "La Capital (Santa Fe)",
	"Santa Fe|General López": "General López (Venado Tuerto)",
	"Santa Fe|Castellanos": "Castellanos (Rafaela)",
	"Neuquén|Confluencia": "Confluencia (Neuquén)",
	"Chaco|San Fernando": "San Fernando (Resistencia)",
	"Córdoba|San Justo": "San Justo (San Francisco)",
	"Tucumán|Capital": "San Miguel de Tucumán",
	"Salta|Capital": "Salta capital",
}
const MID = { a: 5, b: 30, c: 125, d: 350, e: 750 }

async function cached(name) {
	await mkdir(cache, { recursive: true })
	const file = path.join(cache, name)
	try {
		await access(file)
	} catch {
		const res = await fetch(BASE + name)
		if (!res.ok) throw new Error(`download failed: ${name} ${res.status}`)
		await writeFile(file, Buffer.from(await res.arrayBuffer()))
	}
	return file
}

async function* rows(file) {
	let head = null
	for await (const line of createInterface({ input: createReadStream(file, "utf8"), crlfDelay: Infinity })) {
		// no field in these files has quotes or commas inside
		const f = line.replace(/^﻿/, "").split(",")
		if (!head) head = f
		else if (line) yield Object.fromEntries(head.map((h, i) => [h, f[i]]))
	}
}

const departments = new Map()
for await (const r of rows(await cached(FILES.departments))) departments.set(r.in_departamentos, r)

// first pass: each company's estimated employees, adding all its premises
const premisesFile = await cached(FILES.premises)
const staff = new Map()
for await (const r of rows(premisesFile)) {
	if (r.anio !== YEAR) continue
	staff.set(r.cuit, (staff.get(r.cuit) ?? 0) + (MID[r.empleo[0]] ?? 0))
}

// second pass: the pymes' premises, by place
const places = new Map()
let total = 0
let industry = 0
for await (const r of rows(premisesFile)) {
	if (r.anio !== YEAR || (staff.get(r.cuit) ?? 0) >= 200) continue
	const province = Number(r.provincia_id)
	const key = province === 2 ? "2" : r.in_departamentos
	let p = places.get(key)
	if (!p) {
		const d = departments.get(r.in_departamentos)
		const dept = d?.departamento ?? key
		const name = province === 2 ? "Ciudad de Buenos Aires" : RENAME[`${PROVINCES[province]}|${dept}`] ?? (dept === "Capital" ? `${PROVINCES[province]} capital` : dept)
		p = { name, province: PROVINCES[province] ?? "", lat: 0, lng: 0, n: 0, ind: 0 }
		places.set(key, p)
	}
	const isIndustry = (() => {
		const c2 = Number(r.clae6.padStart(6, "0").slice(0, 2))
		return c2 >= 10 && c2 <= 33
	})()
	p.lat += Number(r.lat)
	p.lng += Number(r.lon)
	p.n++
	total++
	if (isIndustry) {
		p.ind++
		industry++
	}
}

const all = [...places.values()]
const pick = new Set([...[...all].sort((a, b) => b.n - a.n).slice(0, TOP), ...[...all].sort((a, b) => b.ind - a.ind).slice(0, TOP)])
const list = [...pick]
	.sort((a, b) => b.n - a.n)
	.map((p) => [p.name, p.province, Math.round((p.lat / p.n) * 1000) / 1000, Math.round((p.lng / p.n) * 1000) / 1000, p.n, p.ind])

await writeFile(out, JSON.stringify({ year: Number(YEAR), total, industry, places: list }) + "\n")
const share = (xs, i, of) => ((xs.slice(0, TOP).reduce((s, p) => s + p[i], 0) / of) * 100).toFixed(1)
console.log(`${total} pyme premises in ${YEAR} (${industry} industrial), in ${places.size} places; kept ${list.length}`)
console.log(`top ${TOP} by premises hold ${share(list, 4, total)} %; top ${TOP} by industry hold ${share([...list].sort((a, b) => b[5] - a[5]), 5, industry)} % of industry`)
for (const p of list) console.log(`  ${p[0]} (${p[1]}): ${p[4]} · industria ${p[5]}`)
console.log(`wrote ${path.relative(root, out)}`)

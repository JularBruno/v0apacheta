#!/usr/bin/env node
/**
 * Build the pump prices for the Cuadernito post /blog/precio-combustible.
 *
 * Source: Secretaría de Energía, "Precios en Surtidor - Resolución 314/2016" (datos.energia.gob.ar).
 * Each row is one station, one product and one time band (day or night), with the price it last
 * reported and when. Resolución 717/2025 (June 2025) ended the duty to report, so many stations
 * (almost every YPF) stopped: a price older than the cutoff is left out, not shown as today's.
 *
 * Kept: the day band; nafta súper, nafta premium, gasoil and gasoil premium; prices reported on or
 * after the cutoff (default: the 1st of the month two months before the newest report); a spot inside
 * Argentina; a price within 0.75–1.35 times the country's median for that product (the rest are
 * typing errors or a different product, and are listed when the script runs).
 *
 * Output: app/blog/precio-combustible/estaciones.json
 *   { source: { file, url }, since, latest, brands: [name],
 *     stations: [[lat, lng, brand, localidad, provincia, super, premium, gasoil, gasoil3, date]],
 *     dropped }  — a missing price is null; date is the newest of the station's kept prices.
 *
 * Usage: node scripts/build-fuel-prices.mjs [path/to/precios.csv] [--since YYYY-MM-DD]
 * Without a path it downloads the current file (about 9 MB).
 */
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const out = path.join(root, "app/blog/precio-combustible/estaciones.json")
const URL_CSV =
	"https://datos.energia.gob.ar/dataset/ae44cdea-0226-4a9d-8821-b32e719de6af/resource/3805dd67-4b26-456f-8d9f-261ccd37bb4a/download/precios_en_surtidor_resolucion_3142016_237.csv"

/** the dataset's product ids, in the order the post shows them */
const PRODUCTS = { 2: 0, 3: 1, 19: 2, 21: 3 } // súper, premium, gasoil grado 2, gasoil grado 3
const PROVINCES = {
	"BUENOS AIRES": "Buenos Aires", "CAPITAL FEDERAL": "Ciudad de Buenos Aires", CATAMARCA: "Catamarca", CHACO: "Chaco",
	CHUBUT: "Chubut", CORDOBA: "Córdoba", CORRIENTES: "Corrientes", "ENTRE RIOS": "Entre Ríos", FORMOSA: "Formosa",
	JUJUY: "Jujuy", "LA PAMPA": "La Pampa", "LA RIOJA": "La Rioja", MENDOZA: "Mendoza", MISIONES: "Misiones",
	NEUQUEN: "Neuquén", "RIO NEGRO": "Río Negro", SALTA: "Salta", "SAN JUAN": "San Juan", "SAN LUIS": "San Luis",
	"SANTA CRUZ": "Santa Cruz", "SANTA FE": "Santa Fe", "SANTIAGO DEL ESTERO": "Santiago del Estero",
	"TIERRA DEL FUEGO": "Tierra del Fuego", TUCUMAN: "Tucumán",
}
const BRANDS = { "SHELL C.A.P.S.A.": "Shell", "DAPSA S.A.": "Dapsa", BLANCA: "Sin bandera", YPF: "YPF" }
const brandName = (b) => BRANDS[b] ?? b[0] + b.slice(1).toLowerCase()

/** "LOMAS DEL MIRADOR" -> "Lomas del Mirador" */
const SMALL = new Set(["de", "del", "la", "las", "los", "y", "el"])
const titleCase = (s) =>
	s
		.toLowerCase()
		.split(/\s+/)
		.filter(Boolean)
		.map((w, i) => (i > 0 && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1)))
		.join(" ")

/** A CSV line into fields: commas split, double quotes wrap, "" is a quote. */
function parseLine(line) {
	const fields = []
	let cur = ""
	let quoted = false
	for (let i = 0; i < line.length; i++) {
		const ch = line[i]
		if (quoted) {
			if (ch === '"' && line[i + 1] === '"') {
				cur += '"'
				i++
			} else if (ch === '"') quoted = false
			else cur += ch
		} else if (ch === '"') quoted = true
		else if (ch === ",") {
			fields.push(cur)
			cur = ""
		} else cur += ch
	}
	fields.push(cur)
	return fields
}

const median = (xs) => {
	const s = [...xs].sort((a, b) => a - b)
	const m = s.length >> 1
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

const args = process.argv.slice(2)
const sinceArg = args.includes("--since") ? args[args.indexOf("--since") + 1] : null
const file = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--since")

let text
let fileDate
if (file) {
	text = await readFile(file, "utf8")
	fileDate = null
} else {
	const res = await fetch(URL_CSV)
	if (!res.ok) throw new Error(`download failed: ${res.status}`)
	text = await res.text()
	const lm = res.headers.get("last-modified")
	fileDate = lm ? new Date(lm).toISOString().slice(0, 10) : null
}

const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter(Boolean)
const head = parseLine(lines[0])
const col = Object.fromEntries(head.map((h, i) => [h, i]))
for (const need of ["idempresa", "localidad", "provincia", "idproducto", "tipohorario", "precio", "fecha_vigencia", "empresabandera", "latitud", "longitud"]) {
	if (!(need in col)) throw new Error(`the file has no "${need}" column`)
}

const rows = []
for (const line of lines.slice(1)) {
	const f = parseLine(line)
	const product = PRODUCTS[f[col.idproducto]]
	if (product === undefined || f[col.tipohorario] !== "Diurno") continue
	rows.push({
		id: f[col.idempresa],
		product,
		price: Number(f[col.precio]),
		date: f[col.fecha_vigencia].slice(0, 10),
		brand: f[col.empresabandera],
		localidad: f[col.localidad],
		provincia: f[col.provincia],
		lat: Number(f[col.latitud]),
		lng: Number(f[col.longitud]),
	})
}

const latest = rows.reduce((m, r) => (r.date > m ? r.date : m), "")
const since =
	sinceArg ??
	(() => {
		const [y, m] = latest.split("-").map(Number)
		const d = new Date(Date.UTC(y, m - 1 - 2, 1))
		return d.toISOString().slice(0, 10)
	})()

const recent = rows.filter((r) => r.date >= since && r.price > 0)
const medians = [0, 1, 2, 3].map((p) => median(recent.filter((r) => r.product === p).map((r) => r.price)))
const dropped = []
const byStation = new Map()
for (const r of recent) {
	const m = medians[r.product]
	const inside = r.lat < -21 && r.lat > -56 && r.lng < -53 && r.lng > -74
	if (!inside || !PROVINCES[r.provincia]) {
		dropped.push(`${r.id} ${r.localidad} (${r.provincia}): no spot in Argentina`)
		continue
	}
	if (r.price < 0.75 * m || r.price > 1.35 * m) {
		dropped.push(`${r.id} ${r.localidad} (${r.provincia}) product ${r.product}: $${r.price} vs median $${m}`)
		continue
	}
	let s = byStation.get(r.id)
	if (!s) {
		s = { ...r, prices: [null, null, null, null], date: "" }
		byStation.set(r.id, s)
	}
	s.prices[r.product] = Math.round(r.price)
	if (r.date > s.date) s.date = r.date
}

const brandList = []
const brandIndex = (b) => {
	const name = brandName(b)
	let i = brandList.indexOf(name)
	if (i < 0) i = brandList.push(name) - 1
	return i
}
const stations = [...byStation.values()]
	.sort((a, b) => a.lat - b.lat || a.lng - b.lng)
	.map((s) => [
		Math.round(s.lat * 1000) / 1000,
		Math.round(s.lng * 1000) / 1000,
		brandIndex(s.brand),
		titleCase(s.localidad),
		PROVINCES[s.provincia],
		...s.prices,
		s.date,
	])

const data = { source: { file: fileDate, url: URL_CSV }, since, latest, brands: brandList, stations, dropped: dropped.length }
await writeFile(out, JSON.stringify(data) + "\n")
console.log(`${stations.length} stations with a price on or after ${since} (newest ${latest}); ${dropped.length} prices left out:`)
for (const d of dropped) console.log("  " + d)
console.log(`medians: súper $${medians[0]}, premium $${medians[1]}, gasoil $${medians[2]}, gasoil premium $${medians[3]}`)
console.log(`wrote ${path.relative(root, out)}`)

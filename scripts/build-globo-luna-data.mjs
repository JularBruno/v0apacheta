#!/usr/bin/env node
/**
 * Build the data for the GloboLuna (components/globo-luna): the whole world, seen from far enough to
 * follow the Moon's path, with Argentina and its provinces.
 *
 *  - countries: world-atlas (Natural Earth 1:50m, public domain), every one of them; South America
 *    keeps more detail, the rest of the world is simplified harder (it's seen small)
 *  - provinces: copied from the Globo's own file (components/globo/data/argentina.json), so both
 *    globes draw the same Argentina; run scripts/build-globe-data.mjs first if that file changes
 *
 * Output: components/globo-luna/data/mundo.json, the same compact encoding as the Globo's file:
 *   { c: [[name, argentine 0|1, polygons]], v: [[name, [labelLon, labelLat], polygons, area]] }
 *   polygon = [ring, ...]; ring = integers in hundredths of a degree, the first point absolute
 *   and the rest as differences from the previous one.
 *
 * Needs no network: world-atlas is a dev dependency.
 * Usage: node scripts/build-globo-luna-data.mjs
 */
import { readFile, mkdir, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const out = path.join(root, "components/globo-luna/data/mundo.json")
const require = createRequire(import.meta.url)

// South America and its seas: kept close to the Globo's detail
const NEAR = { lon: [-95, -25], lat: [-62, 15] }
const NEAR_TOLERANCE = 0.06
const FAR_TOLERANCE = 0.3
// far from South America, islands smaller than this (in degrees across) are left out
const FAR_MIN_SPAN = 0.8

function simplify(pts, tol) {
	const keep = [pts[0]]
	for (let i = 1; i < pts.length - 1; i++) {
		const last = keep[keep.length - 1]
		if (Math.hypot(pts[i][0] - last[0], pts[i][1] - last[1]) >= tol) keep.push(pts[i])
	}
	keep.push(pts[pts.length - 1])
	return keep
}

function encode(ring) {
	const res = []
	let px = 0
	let py = 0
	ring.forEach(([x, y], i) => {
		const ix = Math.round(x * 100)
		const iy = Math.round(y * 100)
		if (i && ix === px && iy === py) return
		res.push(i ? ix - px : ix, i ? iy - py : iy)
		px = ix
		py = iy
	})
	return res
}

const span = (ring) => {
	const xs = ring.map((p) => p[0])
	const ys = ring.map((p) => p[1])
	return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
}
const near = (ring) => ring.some(([x, y]) => x >= NEAR.lon[0] && x <= NEAR.lon[1] && y >= NEAR.lat[0] && y <= NEAR.lat[1])

function buildCountries() {
	const topo = require("world-atlas/countries-50m.json")
	const { scale, translate } = topo.transform
	const arcs = topo.arcs.map((arc) => {
		let x = 0
		let y = 0
		return arc.map(([dx, dy]) => {
			x += dx
			y += dy
			return [x * scale[0] + translate[0], y * scale[1] + translate[1]]
		})
	})
	const arcPoints = (i) => (i >= 0 ? arcs[i] : [...arcs[~i]].reverse())
	const ringOf = (ids) => {
		const pts = []
		ids.forEach((id, k) => {
			const a = arcPoints(id)
			pts.push(...(k ? a.slice(1) : a))
		})
		return pts
	}
	const NAMES = { "Falkland Is.": "Islas Malvinas", "S. Geo. and the Is.": "Islas Georgias del Sur y Sandwich del Sur", Brazil: "Brasil", Peru: "Perú" }
	// shown as Argentine, as in Argentina's official maps (and as the Globo shows them)
	const ARGENTINE = new Set(["Argentina", "Falkland Is.", "S. Geo. and the Is."])
	const res = []
	for (const g of topo.objects.countries.geometries) {
		const name = g.properties?.name ?? ""
		const polys = g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []
		const kept = polys
			.map((poly) => poly.map(ringOf))
			.map((rings) => {
				if (near(rings[0])) return rings.map((r) => simplify(r, NEAR_TOLERANCE)).filter((r) => r.length >= 4)
				if (span(rings[0]) < FAR_MIN_SPAN) return []
				return rings.map((r) => simplify(r, FAR_TOLERANCE)).filter((r) => r.length >= 4 && span(r) >= FAR_MIN_SPAN / 2)
			})
			.filter((rings) => rings.length)
			.map((rings) => rings.map(encode))
		if (kept.length) res.push([NAMES[name] ?? name, ARGENTINE.has(name) ? 1 : 0, kept])
	}
	return res
}

const globo = JSON.parse(await readFile(path.join(root, "components/globo/data/argentina.json"), "utf8"))
const countries = buildCountries()
await mkdir(path.dirname(out), { recursive: true })
await writeFile(out, JSON.stringify({ c: countries, v: globo.v }))
const size = (x) => JSON.stringify(x).length
console.log(`${countries.length} countries (${size(countries)} bytes), ${globo.v.length} provinces (${size(globo.v)} bytes)`)
console.log(`wrote ${path.relative(root, out)}: ${size({ c: countries, v: globo.v })} bytes`)

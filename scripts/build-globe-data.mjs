#!/usr/bin/env node
/**
 * Build the data for the Globo (components/globo): Argentina and its neighbours on a globe.
 *
 *  - countries: world-atlas (Natural Earth 1:50m, public domain), only what the globe's view
 *    can reach (it stays over Argentina)
 *  - provinces: IGN's Georef (datos.gob.ar), each with a label spot on its main piece
 *  - relief: hypsometric layers on land and bathymetric layers at sea, contoured from AWS
 *    Terrain Tiles (terrarium encoding, zoom 5; sources SRTM, GMTED2010, ETOPO1)
 *  - water: lakes, reservoirs and the main rivers from Natural Earth 1:10m (public domain)
 *
 * Output: components/globo/data/argentina.json, compact on purpose (it ships with the page):
 *   { c: [[name, argentine 0|1, polygons]], v: [[name, [labelLon, labelLat], polygons, area]],
 *     r: { land: [[metres, polygons]], sea: [[metres, polygons]] },
 *     w: { lakes: [[name, [labelLon, labelLat] | 0, polygons]], rivers: [[rank, lines]] } }
 *   polygon = [ring, ...]; ring = integers in hundredths of a degree, the first point absolute
 *   and the rest as differences from the previous one. Rings are left as they come: the
 *   component fixes their winding for d3. A river line is encoded the same way, but open.
 *
 * Downloads are cached in node_modules/.cache/globo, so rebuilding doesn't fetch again.
 * Usage: node scripts/build-globe-data.mjs
 */
import { contours } from "d3-contour"
import sharp from "sharp"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const cache = path.join(root, "node_modules/.cache/globo")
const out = path.join(root, "components/globo/data/argentina.json")
const require = createRequire(import.meta.url)

const PROVINCES_URL = "https://infra.datos.gob.ar/georef/provincias.geojson"
const TILE_URL = (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`
const NE_URL = (name) => `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/${name}.geojson`

// what the globe's window can ever show, with its view kept over Argentina
const VIEW = { lon: [-95, -30], lat: [-72, 0] }
// the elevation grid: everything the window can show, so its edge never comes into view
const GRID = { lon: [-96, -30], lat: [-66, -8], step: 0.05, zoom: 5 }
const LAND_LEVELS = [300, 800, 1500, 2500, 3500]
const SEA_LEVELS = [-4000, -2000, -200]

async function cached(name, url) {
	const file = path.join(cache, name)
	try {
		return await readFile(file)
	} catch {
		const res = await fetch(url)
		if (!res.ok) throw new Error(`${url}: ${res.status}`)
		const buf = Buffer.from(await res.arrayBuffer())
		await mkdir(cache, { recursive: true })
		await writeFile(file, buf)
		return buf
	}
}

/* ---------- geometry helpers ---------- */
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
// planar area and centroid of a ring: enough to pick a province's main piece and its label spot
function areaCentroid(ring) {
	let a = 0
	let cx = 0
	let cy = 0
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
		a += f
		cx += (ring[j][0] + ring[i][0]) * f
		cy += (ring[j][1] + ring[i][1]) * f
	}
	return { area: Math.abs(a / 2), c: [cx / (3 * a), cy / (3 * a)] }
}
const touchesView = (ring) => ring.some(([x, y]) => x >= VIEW.lon[0] && x <= VIEW.lon[1] && y >= VIEW.lat[0] && y <= VIEW.lat[1])

/* ---------- countries ---------- */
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
	// shown as Argentine, as in Argentina's official maps
	const ARGENTINE = new Set(["Argentina", "Falkland Is.", "S. Geo. and the Is."])
	const SKIP = new Set(["Antarctica", "France", "Fiji"])
	const res = []
	for (const g of topo.objects.countries.geometries) {
		const name = g.properties?.name ?? ""
		if (SKIP.has(name)) continue
		const polys = g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []
		const kept = polys
			.map((poly) => poly.map(ringOf))
			.filter((rings) => touchesView(rings[0]))
			.map((rings) => rings.map((r) => simplify(r, 0.06)).filter((r) => r.length >= 4))
			.filter((rings) => rings.length)
			.map((rings) => rings.map(encode))
		if (kept.length) res.push([NAMES[name] ?? name, ARGENTINE.has(name) ? 1 : 0, kept])
	}
	return res
}

/* ---------- provinces ---------- */
async function buildProvinces() {
	const geo = JSON.parse((await cached("provincias.geojson", PROVINCES_URL)).toString("utf8"))
	return geo.features.map((f) => {
		const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
			.filter((poly) => poly[0].reduce((a, p) => a + p[1], 0) / poly[0].length > -60) // no Antarctic sector
		// the label goes on the main piece (Tierra del Fuego's island, not the South Atlantic islands)
		const main = polys.map((poly) => areaCentroid(poly[0])).sort((a, b) => b.area - a.area)[0]
		const label = main.c.map((v) => Math.round(v * 100) / 100)
		const encoded = polys.map((poly) => poly.map((r) => simplify(r, 0.04)).filter((r) => r.length >= 4).map(encode)).filter((p) => p.length)
		const name = String(f.properties.nombre)
			.replace("Tierra del Fuego, Antártida e Islas del Atlántico Sur", "Tierra del Fuego")
			.replace("Ciudad Autónoma de Buenos Aires", "CABA")
		return [name, label, encoded, Math.round(main.area * 100) / 100]
	})
}

/* ---------- water ---------- */
// Natural Earth's names, as they're said in Argentina
const LAKE_NAMES = {
	"Lago Buenos Aires": "Lago Buenos Aires",
	"Lagoa Mirim": "Laguna Merín",
	"Represa Itaipu": "Represa de Itaipú",
	"Lago Nahuel Huapí": "Lago Nahuel Huapi",
	"Lago Colhué Huapí": "Lago Colhué Huapi",
	"Embalse Ezequiel Ramos Mexia": "Embalse El Chocón",
	"Lago Rincón del Bonete": "Lago Rincón del Bonete",
}
// the lakes that get a name: Argentina's best known and the big ones on its borders (more crowd the cordillera)
const NAMED_LAKES = new Set(["Lago Argentino", "Lago Viedma", "Lago Buenos Aires", "Lago Nahuel Huapi", "Mar Chiquita", "Laguna Iberá", "Laguna Merín", "Represa de Itaipú"])
// rivers down to rank 8 (Bermejo, Dulce, Limay); smaller ones are noise at this distance
const RIVER_RANK = 8
// water is small, so it only needs to cover what the window shows (with the view at its bounds)
const WATER_VIEW = { lon: [-82, -40], lat: [-58, -14] }
const inWaterView = ([x, y]) => x >= WATER_VIEW.lon[0] && x <= WATER_VIEW.lon[1] && y >= WATER_VIEW.lat[0] && y <= WATER_VIEW.lat[1]
// the stretches of a line inside the water view, each with one point beyond so it runs off the edge
function inside(line) {
	const runs = []
	let run = null
	line.forEach((pt, i) => {
		if (inWaterView(pt)) {
			if (!run) run = i ? [line[i - 1]] : []
			run.push(pt)
		} else if (run) {
			run.push(pt)
			runs.push(run)
			run = null
		}
	})
	if (run) runs.push(run)
	return runs
}

async function buildWater() {
	const lakesGeo = JSON.parse((await cached("ne_10m_lakes.geojson", NE_URL("ne_10m_lakes"))).toString("utf8"))
	const riversGeo = JSON.parse((await cached("ne_10m_rivers_lake_centerlines.geojson", NE_URL("ne_10m_rivers_lake_centerlines"))).toString("utf8"))
	const lakes = []
	const labelled = new Set()
	for (const f of lakesGeo.features) {
		if (!f.geometry) continue
		const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).filter((poly) => poly[0].some(inWaterView) && areaCentroid(poly[0]).area >= 0.008)
		if (!polys.length) continue
		const name = LAKE_NAMES[f.properties.name] ?? f.properties.name ?? ""
		const main = polys.map((poly) => areaCentroid(poly[0])).sort((a, b) => b.area - a.area)[0]
		// Iberá comes in two pieces: one name is enough
		const label = NAMED_LAKES.has(name) && !labelled.has(name) ? main.c.map((v) => Math.round(v * 100) / 100) : 0
		if (label) labelled.add(name)
		const encoded = polys.map((poly) => poly.map((r) => simplify(r, 0.02)).filter((r) => r.length >= 4).map(encode)).filter((p) => p.length)
		if (encoded.length) lakes.push([label ? name : "", label, encoded])
	}
	const rivers = new Map()
	for (const f of riversGeo.features) {
		const rank = f.properties.scalerank
		if (!f.geometry || rank > RIVER_RANK) continue
		const lines = (f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates).flatMap(inside)
		for (const line of lines) {
			const pts = simplify(line, 0.05)
			if (pts.length >= 2) rivers.set(rank, [...(rivers.get(rank) ?? []), encode(pts)])
		}
	}
	return { lakes, rivers: [...rivers].sort((a, b) => a[0] - b[0]) }
}

/* ---------- relief ---------- */
const lonToX = (lon, n) => ((lon + 180) / 360) * n
const latToY = (lat, n) => {
	const r = (lat * Math.PI) / 180
	return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n
}

async function elevationGrid() {
	const { zoom: z, step } = GRID
	const size = 256 * 2 ** z
	const tx = [Math.floor(lonToX(GRID.lon[0], size) / 256), Math.floor(lonToX(GRID.lon[1], size) / 256)]
	const ty = [Math.floor(latToY(GRID.lat[1], size) / 256), Math.floor(latToY(GRID.lat[0], size) / 256)]
	const tiles = new Map()
	for (let x = tx[0]; x <= tx[1]; x++) {
		for (let y = ty[0]; y <= ty[1]; y++) {
			const png = await cached(`terrarium-${z}-${x}-${y}.png`, TILE_URL(z, x, y))
			const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true })
			tiles.set(`${x}/${y}`, { data, channels: info.channels })
		}
	}
	// terrarium: metres = R * 256 + G + B / 256 - 32768
	const at = (gx, gy) => {
		const t = tiles.get(`${Math.floor(gx / 256)}/${Math.floor(gy / 256)}`)
		const i = ((Math.floor(gy) % 256) * 256 + (Math.floor(gx) % 256)) * t.channels
		return t.data[i] * 256 + t.data[i + 1] + t.data[i + 2] / 256 - 32768
	}
	const nx = Math.round((GRID.lon[1] - GRID.lon[0]) / step) + 1
	const ny = Math.round((GRID.lat[1] - GRID.lat[0]) / step) + 1
	const values = new Float64Array(nx * ny)
	for (let j = 0; j < ny; j++) {
		const lat = GRID.lat[1] - j * step // row 0 is the north edge
		const gy = latToY(lat, size)
		for (let i = 0; i < nx; i++) values[j * nx + i] = at(lonToX(GRID.lon[0] + i * step, size), gy)
	}
	return { values, nx, ny, tiles: tiles.size }
}

function contourLayers({ values, nx, ny }, levels, tol, minArea) {
	const gen = contours().size([nx, ny]).thresholds(levels)
	return gen(values).map((mp) => {
		const toLonLat = ([x, y]) => [GRID.lon[0] + (x - 0.5) * GRID.step, GRID.lat[1] - (y - 0.5) * GRID.step]
		const polys = mp.coordinates
			.map((poly) => poly.map((ring) => ring.map(toLonLat)))
			.filter((poly) => areaCentroid(poly[0]).area >= minArea)
			.map((poly) => poly.map((r) => simplify(r, tol)).filter((r) => r.length >= 4 && areaCentroid(r).area >= minArea / 4).map(encode))
			.filter((poly) => poly.length)
		return [mp.value, polys]
	})
}

const countries = buildCountries()
const provinces = await buildProvinces()
const water = await buildWater()
const grid = await elevationGrid()
// detail where it shows: fine in the high Andes, coarser in the lowlands and the abyss
const relief = {
	land: [...contourLayers(grid, LAND_LEVELS.slice(0, 2), 0.08, 0.04), ...contourLayers(grid, LAND_LEVELS.slice(2), 0.05, 0.02)],
	sea: [...contourLayers(grid, SEA_LEVELS.slice(0, 1), 0.2, 0.5), ...contourLayers(grid, SEA_LEVELS.slice(1), 0.1, 0.08)],
}
await mkdir(path.dirname(out), { recursive: true })
await writeFile(out, JSON.stringify({ c: countries, v: provinces, r: relief, w: water }))
const size = (o) => JSON.stringify(o).length
console.log(`${countries.length} countries, ${provinces.length} provinces, ${grid.tiles} elevation tiles (${grid.nx}×${grid.ny} grid)`)
console.log(`${water.lakes.length} lakes (${water.lakes.filter((l) => l[1]).length} named), rivers by rank ${water.rivers.map(([r, l]) => `${r}:${l.length}`).join(" ")}`)
console.log(`sizes: countries ${size(countries)}, provinces ${size(provinces)}, lakes ${size(water.lakes)}, rivers ${size(water.rivers)}, land ${relief.land.map(([v, p]) => `${v}m:${size(p)}`).join(" ")}, sea ${relief.sea.map(([v, p]) => `${v}m:${size(p)}`).join(" ")}`)
console.log(`wrote ${path.relative(root, out)}: ${size({ c: countries, v: provinces, r: relief, w: water })} bytes`)

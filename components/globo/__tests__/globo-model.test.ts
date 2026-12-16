import { DOT_RADIUS, SYMBOLS, SYMBOL_RADIUS, clampCenter, decodeLine, decodeRing, ease, fitView, isSymbol, pinBox, placeLabel, spreadMarks, twoLines, type Box } from "../globo-model"

describe("decodeRing", () => {
	it("reads the first point as absolute and the rest as differences, and closes the ring", () => {
		// (-64.5, -35.25) → (-64, -35.25) → (-64, -35)
		expect(decodeRing([-6450, -3525, 50, 0, 0, 25])).toEqual([
			[-64.5, -35.25],
			[-64, -35.25],
			[-64, -35],
			[-64.5, -35.25],
		])
	})

	it("returns nothing for an empty ring", () => {
		expect(decodeRing([])).toEqual([])
	})
})

describe("decodeLine", () => {
	it("decodes like a ring but leaves the line open", () => {
		expect(decodeLine([-6000, -3000, 100, -50])).toEqual([
			[-60, -30],
			[-59, -30.5],
		])
		expect(decodeLine([])).toEqual([])
	})
})

describe("clampCenter", () => {
	const bounds = { lon: [-70, -58] as [number, number], lat: [-46, -27] as [number, number] }

	it("keeps a centre that's inside the bounds", () => {
		expect(clampCenter({ lon: -64, lat: -35.5 }, bounds)).toEqual({ lon: -64, lat: -35.5 })
	})

	it("pulls a centre back to the nearest edge", () => {
		expect(clampCenter({ lon: -90, lat: -60 }, bounds)).toEqual({ lon: -70, lat: -46 })
		expect(clampCenter({ lon: -40, lat: 0 }, bounds)).toEqual({ lon: -58, lat: -27 })
	})
})

describe("twoLines", () => {
	it("leaves one-word and short names whole", () => {
		expect(twoLines("Mendoza")).toEqual(["Mendoza"])
		expect(twoLines("San Luis")).toEqual(["San Luis"])
	})

	it("splits longer names where the halves are most even", () => {
		expect(twoLines("Buenos Aires")).toEqual(["Buenos", "Aires"])
		expect(twoLines("Santiago del Estero")).toEqual(["Santiago", "del Estero"])
		expect(twoLines("Tierra del Fuego")).toEqual(["Tierra", "del Fuego"])
	})
})

describe("placeLabel", () => {
	const win = { w: 600, h: 720 }

	it("places a name where it fits and reserves its box", () => {
		const taken: Box[] = []
		expect(placeLabel(["Córdoba"], 300, 300, 6, win, taken)).toBe(300)
		expect(taken).toHaveLength(1)
	})

	it("nudges a name past one already placed", () => {
		const taken: Box[] = []
		placeLabel(["Córdoba"], 300, 300, 6, win, taken)
		expect(placeLabel(["San Luis"], 300, 302, 6, win, taken, [0, -8, 8, 16])).toBe(318)
		expect(taken).toHaveLength(2)
	})

	it("gives up when every spot overlaps or leaves the window", () => {
		const taken: Box[] = [[0, 0, 600, 720]]
		expect(placeLabel(["Chaco"], 300, 300, 6, win, taken, [0, -8, 8])).toBeNull()
		expect(placeLabel(["Chaco"], 2, 300, 6, win, [])).toBeNull()
		expect(taken).toHaveLength(1)
	})
})

describe("ease", () => {
	it("starts at 0, passes the middle at 0.5 and ends at 1", () => {
		expect(ease(0)).toBe(0)
		expect(ease(0.5)).toBe(0.5)
		expect(ease(1)).toBe(1)
	})
})

describe("pinBox", () => {
	it("covers the drop above its spot", () => {
		expect(pinBox({}, 100, 50)).toEqual([90, 23, 110, 53])
	})

	it("covers a corzuela standing on its spot, and grows with its size", () => {
		expect(pinBox({ icon: "corzuela" }, 100, 50)).toEqual([88, 29, 114, 53])
		const big = pinBox({ icon: "corzuela", size: 2 }, 100, 50)
		expect(big[2] - big[0]).toBe(52)
		expect(big[3]).toBe(53)
	})

	it("covers a cuis standing on its spot, and grows with its size", () => {
		expect(pinBox({ icon: "cuis" }, 100, 50)).toEqual([88, 37, 113, 53])
		const big = pinBox({ icon: "cuis", size: 2 }, 100, 50)
		expect(big[2] - big[0]).toBe(50)
		expect(big[3]).toBe(53)
	})

	it("covers a dot centred on its spot, and grows with its size", () => {
		expect(pinBox({ icon: "dot" }, 100, 50)).toEqual([100 - DOT_RADIUS, 50 - DOT_RADIUS, 100 + DOT_RADIUS, 50 + DOT_RADIUS])
		const big = pinBox({ icon: "dot", size: 2 }, 100, 50)
		expect(big[2] - big[0]).toBeCloseTo(4 * DOT_RADIUS)
	})

	it("covers a symbol centred on its spot", () => {
		expect(pinBox({ icon: "gear" }, 100, 50)).toEqual([100 - SYMBOL_RADIUS, 50 - SYMBOL_RADIUS, 100 + SYMBOL_RADIUS, 50 + SYMBOL_RADIUS])
	})
})

describe("symbols", () => {
	it("tells a symbol from the drop and the corzuela", () => {
		expect(isSymbol("oil")).toBe(true)
		expect(isSymbol("corzuela")).toBe(false)
		expect(isSymbol("cuis")).toBe(false)
		expect(isSymbol("dot")).toBe(false)
		expect(isSymbol(undefined)).toBe(false)
	})

	it("gives every symbol a closed outline with only numbers in it and a mark inside its radius", () => {
		for (const shape of Object.values(SYMBOLS)) {
			expect(shape.d).toMatch(/^M[-\d. MLCQAZ]+Z$/)
			expect(shape.d).not.toMatch(/NaN|Infinity/)
			expect(Math.hypot(shape.mark[0], shape.mark[1])).toBeLessThan(SYMBOL_RADIUS)
		}
	})
})

describe("spreadMarks", () => {
	const gap = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1])

	it("leaves symbols with room on their spots", () => {
		expect(spreadMarks([[0, 0], [100, 0]], 14)).toEqual([[0, 0], [100, 0]])
	})

	it("pushes two touching symbols apart, half each, along the line between them", () => {
		const [a, b] = spreadMarks([[0, 0], [10, 0]], 14, 2)
		expect(gap(a, b)).toBeCloseTo(30)
		expect(a[1]).toBe(0)
		expect(a[0] + b[0]).toBeCloseTo(10)
	})

	it("splits symbols on the very same spot, the same way every time", () => {
		const once = spreadMarks([[5, 5], [5, 5], [5, 5]], 14)
		expect(spreadMarks([[5, 5], [5, 5], [5, 5]], 14)).toEqual(once)
		expect(gap(once[0], once[1])).toBeGreaterThan(29)
		expect(gap(once[1], once[2])).toBeGreaterThan(29)
	})

	it("opens a tight cluster until no two overlap", () => {
		const spots: Array<[number, number]> = Array.from({ length: 7 }, (_, i) => [i * 4, (i % 3) * 5])
		const out = spreadMarks(spots, 14)
		for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) expect(gap(out[i], out[j])).toBeGreaterThan(28)
	})

	it("doesn't change the spots it's given", () => {
		const spots: Array<[number, number]> = [[0, 0], [1, 1]]
		spreadMarks(spots, 14)
		expect(spots).toEqual([[0, 0], [1, 1]])
	})
})

describe("fitView", () => {
	const base = { center: { lon: -64, lat: -35.5 }, radius: 800 }
	// the RIGI projects' corners: the Puna, the Andes in San Juan, Toyota in Zárate, the oil pipeline in Río Negro
	const pins = [
		{ lat: -23.4, lng: -66.6 },
		{ lat: -31.08, lng: -70.22 },
		{ lat: -34.1, lng: -59.03 },
		{ lat: -41.85, lng: -65.15 },
	]

	it("keeps the base view on a wide screen", () => {
		expect(fitView(pins, 600, 720, base)).toBe(base)
	})

	it("keeps the base view with fewer than two pins", () => {
		expect(fitView(pins.slice(0, 1), 350, 466, base)).toBe(base)
	})

	it("comes closer on a phone and centres on the pins, a little south so they clear the button", () => {
		const v = fitView(pins, 350, 466, base)
		expect(v.radius).toBeGreaterThan(base.radius)
		expect(v.radius).toBeLessThanOrEqual(base.radius * 1.6)
		expect(v.center.lon).toBeCloseTo((-70.22 + -59.03) / 2)
		expect(v.center.lat).toBeLessThan((-23.4 + -41.85) / 2)
		expect(v.center.lat).toBeGreaterThan(-34)
	})

	it("doesn't come closer than maxBoost, however tight the pins", () => {
		const tight = [
			{ lat: -38, lng: -68 },
			{ lat: -38.2, lng: -68.1 },
		]
		expect(fitView(tight, 350, 466, base).radius).toBe(base.radius * 1.6)
	})

	it("keeps the base view when the pins already need more than it shows", () => {
		const wide = [
			{ lat: -22, lng: -73 },
			{ lat: -55, lng: -54 },
		]
		expect(fitView(wide, 350, 466, base)).toBe(base)
	})
})

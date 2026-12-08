import { clampCenter, decodeLine, decodeRing, ease, pinBox, placeLabel, twoLines, type Box } from "../globo-model"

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
})

import { areaRadius, polarPoint, wedgePath } from "@/lib/charts/rose"

describe("areaRadius", () => {
	it("makes the area, not the radius, proportional to the value", () => {
		expect(areaRadius(100, 100, 120)).toBe(120)
		// a quarter of the value is a quarter of the area: half the radius
		expect(areaRadius(25, 100, 120)).toBeCloseTo(60)
	})

	it("is 0 for nothing, negatives or an empty scale", () => {
		expect(areaRadius(0, 100, 120)).toBe(0)
		expect(areaRadius(-5, 100, 120)).toBe(0)
		expect(areaRadius(10, 0, 120)).toBe(0)
	})
})

describe("polarPoint", () => {
	it("measures degrees clockwise from 12 o'clock", () => {
		const up = polarPoint(0, 0, 10, 0)
		const right = polarPoint(0, 0, 10, 90)
		const down = polarPoint(0, 0, 10, 180)
		expect(up.x).toBeCloseTo(0); expect(up.y).toBeCloseTo(-10)
		expect(right.x).toBeCloseTo(10); expect(right.y).toBeCloseTo(0)
		expect(down.x).toBeCloseTo(0); expect(down.y).toBeCloseTo(10)
	})
})

describe("wedgePath", () => {
	it("draws a slice from the centre, clockwise", () => {
		expect(wedgePath(150, 150, 100, 0, 90)).toBe("M150 150L150 50A100 100 0 0 1 250 150Z")
	})

	it("is empty when there is nothing to draw", () => {
		expect(wedgePath(150, 150, 0, 0, 30)).toBe("")
	})
})

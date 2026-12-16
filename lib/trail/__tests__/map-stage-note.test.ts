import { MAP_LAYOUT } from "../map-route"

describe("a stage's map-only note", () => {
	it("La cuesta del perro explains on the map how a debt is loaded and paid, without touching the landing's chapter", () => {
		const cuesta = MAP_LAYOUT.fork.B
		expect(cuesta.chapter.id).toBe("la-cuesta-del-perro")
		expect(cuesta.note).toMatch(/\*\*pasivo\*\*/)
		expect(cuesta.note).toMatch(/saldo negativo/)
		// the landing's copy stays its own
		expect(cuesta.chapter.desc).not.toContain(cuesta.note!)
	})

	it("the other stages have none", () => {
		expect(MAP_LAYOUT.fork.A.note).toBeUndefined()
	})
})

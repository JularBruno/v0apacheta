import mapContext from "@/app/dashboard/mapa/map-context.json"
import {
	ALL_NODES,
	FORK_STEP,
	MAP_FINISHED,
	MAP_LAYOUT,
	MAP_VERSION,
	STEPS,
	fromLegacy,
	nextNode,
	progress,
	routeFor,
	sequence,
	stageArt,
	switchRoute,
} from "@/lib/trail/map-route"
import { MAP_CHECKS } from "@/lib/map-validation-registry"

// the checks live in server actions: only their names matter here
jest.mock("@/lib/actions/map-validation", () => ({}))

const contextSteps = mapContext.stages.flatMap((s) => s.steps.map((step) => step.id))
const stageIds = [...MAP_LAYOUT.before, MAP_LAYOUT.fork.A, MAP_LAYOUT.fork.B, ...MAP_LAYOUT.after].map((s) => s.chapter.id)
const v2 = (level: string | null, route: "A" | "B" | null = null) => progress(level, route, MAP_VERSION)

describe("the map's steps (map-steps.md)", () => {
	it("places every step of map-context.json once", () => {
		expect([...ALL_NODES].sort()).toEqual([...contextSteps].sort())
		expect(new Set(ALL_NODES).size).toBe(ALL_NODES.length)
		expect(contextSteps).toHaveLength(35)
	})

	it("follows the landing: Casas nuevas, the fork, La vertiente, El bosque, La cumbre", () => {
		expect(stageIds).toEqual([
			"la-salida",
			"sendero-norte",
			"la-cuesta-del-perro",
			"la-vertiente",
			"el-bosque-de-tabaquillos",
			"la-cumbre",
		])
		expect(MAP_LAYOUT.fork.A.steps.map((s) => s.id)).toEqual(["A.1", "A.2", "A.3", "A.4"])
		expect(MAP_LAYOUT.fork.B.steps.map((s) => s.id)).toEqual(["B.1", "B.2", "B.3", "B.4", "B.5", "B.6", "B.7"])
	})

	it("gives every step a lesson, an action and a way to complete it", () => {
		for (const step of Object.values(STEPS)) {
			expect(step.lesson.length).toBeGreaterThan(0)
			expect(step.action.length).toBeGreaterThan(0)
			const { check, buttons = [], hint } = step.confirm
			expect(!!check || buttons.length > 0).toBe(true)
			if (check) expect(hint).toBeTruthy()
		}
	})

	it("names only checks the app has", () => {
		for (const step of Object.values(STEPS)) {
			if (step.confirm.check) expect(Object.keys(MAP_CHECKS)).toContain(step.confirm.check)
		}
	})

	it("links only to the app's own screens", () => {
		for (const step of Object.values(STEPS)) {
			for (const tool of step.tools ?? []) expect(tool.href).toMatch(/^\/(dashboard\/[a-z-]+|donaciones|brunojular)$/)
		}
	})

	it("keeps a home for every step of the first map", () => {
		const old = ["1.0", "1.1", "1.1.1", "1.1.2", "1.1.3", "1.2", "2.0", "2.1", "2.2", "2.3", "2.4"]
			.concat(["3.0", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "4.0", "4.1", "4.2", "4.3", "5.0", "5.1", "5.2", "5.3"])
		const homes = new Set(Object.values(STEPS).flatMap((s) => s.replaces))
		for (const id of old) expect(homes).toContain(id)
	})

	it("ends Casas nuevas with Patrimonio and splits the trail there", () => {
		expect(FORK_STEP).toBe("1.7")
		expect(STEPS[FORK_STEP].confirm.check).toBe("patrimonyLoaded")
		const a = sequence("A")
		const b = sequence("B")
		expect(a[a.indexOf("1.7") + 1]).toBe("A.1")
		expect(b[b.indexOf("1.7") + 1]).toBe("B.1")
		const outside = (seq: string[]) => seq.filter((id) => !/^[AB]\./.test(id))
		expect(outside(a)).toEqual(outside(b))
	})

	it("gives every stage a drawing, and the summit ends the trail", () => {
		for (const id of stageIds.filter((s) => s !== "la-cumbre")) expect(stageArt(id)?.src).toMatch(/\.webp$/)
		expect(stageArt("la-cumbre")).toBeUndefined()
	})
})

describe("the side of the fork comes from Patrimonio", () => {
	it("a debt with a balance leads to La cuesta del perro", () => {
		expect(routeFor([{ type: "asset", currentAmount: 500 }, { type: "liability", currentAmount: 1200 }])).toBe("B")
		expect(routeFor([{ type: "liability", currentAmount: -300 }])).toBe("B")
	})

	it("an asset below zero counts as a debt", () => {
		expect(routeFor([{ type: "asset", currentAmount: -50 }])).toBe("B")
	})

	it("no debts, or a debt already paid, leads to Sendero Norte", () => {
		expect(routeFor([])).toBe("A")
		expect(routeFor([{ type: "asset", currentAmount: 500 }, { type: "liability", currentAmount: 0 }])).toBe("A")
	})
})

describe("where a user stands", () => {
	it("starts a new user at 1.1, before the fork, with no side", () => {
		const p = v2(null)
		expect(p.level).toBe("1.1")
		expect(p.route).toBeNull()
		expect(p.status["1.1"]).toBe("unlocked")
		expect(p.status["A.1"]).toBe("locked")
		expect(p.status["B.1"]).toBe("locked")
	})

	it("has no side yet at the last step of Casas nuevas", () => {
		const p = v2("1.7")
		expect(p.route).toBeNull()
		expect(p.status["1.6"]).toBe("completed")
		expect(p.status["1.7"]).toBe("unlocked")
		expect(p.done).toBe(6)
	})

	it("reads the side from the step, and keeps the other side locked", () => {
		const p = v2("B.3")
		expect(p.route).toBe("B")
		expect(p.status["B.2"]).toBe("completed")
		expect(p.status["1.7"]).toBe("completed")
		expect(p.status["A.1"]).toBe("locked")
	})

	it("counts 28 steps on Sendero Norte and 31 on La cuesta del perro", () => {
		expect(v2("A.1").total).toBe(28)
		expect(v2("B.1").total).toBe(31)
		expect(v2("A.1").done).toBe(7)
		expect(v2("3.0", "B").done).toBe(14)
	})

	it("past the fork uses the saved side", () => {
		expect(v2("4.2", "B").status["B.7"]).toBe("completed")
		expect(v2("4.2", "B").status["A.1"]).toBe("locked")
		expect(v2("4.2", null).route).toBe("A")
	})

	it("marks everything done at the end", () => {
		const p = v2(MAP_FINISHED, "A")
		expect(p.level).toBe(MAP_FINISHED)
		expect(p.done).toBe(p.total)
		expect(sequence("A").every((id) => p.status[id] === "completed")).toBe(true)
	})
})

describe("a level saved on the first map", () => {
	it.each([
		["1.0", "1.1", null],
		["stage-1", "1.1", null],
		["1.1.1", "1.2", null],
		["1.2", "1.5", null],
		["2.1", "1.6", null],
		["2.2", "1.7", null],
		["stage-3", "1.7", null],
		["3.2", "1.7", null],
		["3.3", "A.4", "A"],
		["4.0", "4.1", "A"],
		["5.0", "5.1", "A"],
		["5.3", "5.4", "A"],
	])("%s lands on %s", (old, level, route) => {
		expect(fromLegacy(old, null)).toEqual({ level, route })
	})

	it("an unknown level starts over", () => {
		expect(fromLegacy("xyz", null).level).toBe("1.1")
		expect(fromLegacy(null, null).level).toBe("1.1")
	})

	it("follows a saved side: 3.3 on La cuesta del perro stops at the first step it hadn't seen", () => {
		expect(fromLegacy("3.3", "B")).toEqual({ level: "B.3", route: "B" })
	})

	it("is translated when there's no version, and taken as is with version 2", () => {
		expect(progress("3.2", null, null).level).toBe("1.7")
		expect(progress("3.2", "A", MAP_VERSION).level).toBe("3.2")
	})
})

describe("moving along", () => {
	it("goes from 1.7 into the side, and from each side on to La vertiente", () => {
		expect(nextNode("1.6", "A")).toBe("1.7")
		expect(nextNode("1.7", "B")).toBe("B.1")
		expect(nextNode("A.4", "A")).toBe("3.0")
		expect(nextNode("B.7", "B")).toBe("3.0")
		expect(nextNode("5.5", "A")).toBeUndefined()
	})

	it("switching sides goes to the start of the new side, from a side or past the fork", () => {
		expect(switchRoute("A.3", "B")).toEqual({ level: "B.1", route: "B" })
		expect(switchRoute("4.2", "B")).toEqual({ level: "B.1", route: "B" })
		expect(switchRoute(MAP_FINISHED, "A")).toEqual({ level: "A.1", route: "A" })
		expect(switchRoute("1.3", "B")).toEqual({ level: "1.3", route: "B" })
	})
})

import {
	argentinaMonth, availableStones, defaultStoneValue, heapBase, isClosable, leftoverPreview, LOOSE, looseStones, monthRange,
	overInfo, pileState, planReducer, RESERVE, reservePending, shiftMonth, slot, stonesFor, stonesLeft, suggestStoneValues,
	wholeStones, type Plan,
} from "../piedras-model"

// The prototype's sample: $1.200.000 + $300.000 that come in, stones of $15.000.
const plan = (extra: Partial<Plan> = {}): Plan => ({
	stoneValue: 15000,
	incomes: [{ categoryId: "sueldo", amount: 1200000 }, { categoryId: "changas", amount: 300000 }],
	piles: [
		{ categoryId: "alquiler", group: "fixed", stones: 30 },
		{ categoryId: "super", group: "flexible", stones: 20 },
		{ categoryId: "salidas", group: "flexible", stones: 8 },
	],
	reserveStones: 10,
	carriedAmount: 0,
	...extra,
})

describe("counting stones", () => {
	it("what comes in becomes whole stones; the rest does not reach one", () => {
		expect(availableStones(plan())).toBe(100)
		expect(wholeStones(1505000, 15000)).toBe(100)
		expect(looseStones(plan())).toBe(100 - 68)
	})

	it("a stone counts as spent once more than half of it is", () => {
		expect(stonesFor(1, 15000)).toBe(0)
		expect(stonesFor(7500, 15000)).toBe(0)
		expect(stonesFor(7501, 15000)).toBe(1)
		expect(stonesFor(15000, 15000)).toBe(1)
		expect(stonesFor(22500, 15000)).toBe(1)
		expect(stonesFor(22501, 15000)).toBe(2)
	})

	it("stones carried from last month count apart, so the parts add up", () => {
		expect(availableStones(plan({ carriedAmount: 50000 }))).toBe(103)
	})
})

describe("the stone value", () => {
	it("offers three round values around 1 % of what comes in", () => {
		expect(suggestStoneValues(1500000)).toEqual([10000, 15000, 20000])
		expect(suggestStoneValues(400000)).toEqual([2500, 5000, 10000])
		expect(suggestStoneValues(0)).toEqual([10000, 15000, 20000])
	})

	it("keeps the value the person chose, any amount from $1.000; else $30.000", () => {
		expect(defaultStoneValue(1500000, 20000)).toBe(20000)
		expect(defaultStoneValue(1500000, 12000)).toBe(12000)
		expect(defaultStoneValue(1500000, null)).toBe(30000)
		expect(defaultStoneValue(1500000, 500)).toBe(30000)
		expect(defaultStoneValue(0, undefined)).toBe(30000)
	})

	it("a new value keeps each pile's money, and never more stones than there are", () => {
		const half = planReducer(plan(), { type: "setStoneValue", value: 10000 })
		expect(half.piles.map((p) => p.stones)).toEqual([45, 30, 12])
		expect(half.reserveStones).toBe(15)
		expect(looseStones(half)).toBe(150 - 102)

		const full = plan({ piles: [{ categoryId: "super", group: "flexible", stones: 99 }], reserveStones: 1 })
		const bigger = planReducer(full, { type: "setStoneValue", value: 20000 })
		expect(looseStones(bigger)).toBeGreaterThanOrEqual(0)
	})
})

describe("moving stones", () => {
	it("+ takes a loose stone, − gives it back; nothing below zero or past the loose ones", () => {
		const p = planReducer(plan(), { type: "add", id: "super" })
		expect(p.piles[1].stones).toBe(21)
		expect(planReducer(plan(), { type: "add", id: RESERVE, n: 500 }).reserveStones).toBe(10 + 32)
		expect(planReducer(plan({ piles: [{ categoryId: "super", group: "flexible", stones: 0 }] }), { type: "remove", id: "super" }).piles[0].stones).toBe(0)
	})

	it("moves between piles, and from the loose stones", () => {
		const p = planReducer(plan(), { type: "move", from: "salidas", to: "super", n: 3 })
		expect(p.piles.map((x) => x.stones)).toEqual([30, 23, 5])
		expect(planReducer(plan(), { type: "move", from: LOOSE, to: "super", n: 2 }).piles[1].stones).toBe(22)
		expect(planReducer(plan(), { type: "move", from: "salidas", to: "super", n: 9 })).toEqual(plan()) // not enough
	})

	it("joining a group adds an empty pile, or moves an existing one there", () => {
		const added = planReducer(plan(), { type: "join", categoryId: "gimnasio", group: "fixed" })
		expect(added.piles.at(-1)).toEqual({ categoryId: "gimnasio", group: "fixed", stones: 0 })
		expect(planReducer(plan(), { type: "join", categoryId: "super", group: "fixed" }).piles[1].group).toBe("fixed")
	})

	it("copying last month fills every row a stone at a time until the loose ones run out", () => {
		const empty = plan({ piles: plan().piles.map((p) => ({ ...p, stones: 0 })), reserveStones: 0 })
		const copied = planReducer(empty, { type: "copy", group: "flexible", reference: { super: 22, salidas: 8, [RESERVE]: 15, alquiler: 30 } })
		expect(copied.piles.map((p) => p.stones)).toEqual([0, 22, 8]) // fixed rows wait for their own step
		expect(copied.reserveStones).toBe(15)

		const tight = plan({ incomes: [{ categoryId: "sueldo", amount: 150000 }], piles: [{ categoryId: "a", group: "flexible", stones: 0 }, { categoryId: "b", group: "flexible", stones: 0 }], reserveStones: 0 })
		const shared = planReducer(tight, { type: "copy", group: "flexible", reference: { a: 20, b: 20 } })
		expect(shared.piles.map((p) => p.stones)).toEqual([5, 5]) // round robin, not one row first
	})
})

describe("the month", () => {
	it("spending takes whole stones from its pile; past it, the pile asks", () => {
		expect(pileState(20, 180000, 15000)).toEqual({ stones: 20, used: 12, free: 8, owe: 0 })
		expect(pileState(8, 150000, 15000)).toEqual({ stones: 8, used: 8, free: 0, owe: 2 })
	})

	it("a pile that asks finds donors: loose stones first, then flexible piles, the reserve last", () => {
		const over = overInfo(plan(), { salidas: 150000, super: 30000 })
		expect(over).toEqual({ id: "salidas", n: 2, donors: [LOOSE, "super", RESERVE] })
	})

	it("fixed piles don't give stones away", () => {
		const p = plan({ incomes: [{ categoryId: "sueldo", amount: 1020000 }] }) // 68 stones, none loose
		expect(overInfo(p, { salidas: 150000 })?.donors).toEqual(["super", RESERVE])
	})

	it("'dejarlo así' quiets a pile until it asks for more", () => {
		expect(overInfo(plan(), { salidas: 150000 }, { salidas: 2 })).toBeNull()
		expect(overInfo(plan(), { salidas: 165000 }, { salidas: 2 })?.n).toBe(3)
	})

	it("what's left: whole stones in the piles and the loose ones", () => {
		expect(stonesLeft(plan(), { super: 180000 })).toBe(30 + 8 + 8 + 32)
	})

	it("the close preview counts spending in any category, with a pile or not", () => {
		expect(leftoverPreview(plan(), { super: 180000, regalo: 30000 })).toBe(100 - 10 - 12 - 2)
	})

	it("half stones that didn't count never make the close more than the money left", () => {
		// 3 × $7.000 take no stone each, but $21.000 did go: 1.500.000 - 21.000 - 150.000 = 88,6 stones
		expect(leftoverPreview(plan(), { a: 7000, b: 7000, c: 7000 })).toBe(88)
	})

	it("the reserve still to set aside, after what was moved by hand", () => {
		expect(reservePending(plan(), 0)).toBe(10)
		expect(reservePending(plan(), 75000)).toBe(5)
		expect(reservePending(plan(), 200000)).toBe(0)
	})
})

describe("a pile set to an amount of stones (the previous version)", () => {
	it("sets the pile, never past the loose stones; a category without a pile joins El resto", () => {
		const p = plan()
		const loose = looseStones(p)
		const up = planReducer(p, { type: "setPile", categoryId: "super", stones: 21 })
		expect(up.piles.find((x) => x.categoryId === "super")?.stones).toBe(21)
		const capped = planReducer(p, { type: "setPile", categoryId: "super", stones: 500 })
		expect(looseStones(capped)).toBe(0)
		expect(capped.piles.find((x) => x.categoryId === "super")?.stones).toBe(20 + loose)
		const fresh = planReducer(p, { type: "setPile", categoryId: "regalos", stones: 2 })
		expect(fresh.piles.find((x) => x.categoryId === "regalos")).toEqual({ categoryId: "regalos", group: "flexible", stones: 2 })
		expect(planReducer(p, { type: "setPile", categoryId: "super", stones: 20 })).toBe(p)
	})
})

describe("heaps", () => {
	it("a heap is rows of b, b-1, b-2… at most maxR rows", () => {
		expect(heapBase(1, 6)).toBe(1)
		expect(heapBase(3, 6)).toBe(2)
		expect(heapBase(21, 6)).toBe(6)
		expect(heapBase(22, 6)).toBe(7)
	})

	it("the bottom row is centred and higher rows sit higher", () => {
		const first = slot(0, 3, 6)
		const top = slot(2, 3, 6)
		expect(first.y).toBeGreaterThan(top.y)
		expect(Math.abs(slot(0, 1, 6).x)).toBeLessThan(2)
	})
})

describe("months", () => {
	it("the last night of the year is still December in Argentina", () => {
		expect(argentinaMonth(new Date("2027-01-01T02:30:00.000Z"))).toBe("2026-12")
		expect(argentinaMonth(new Date("2027-01-01T03:00:00.000Z"))).toBe("2027-01")
	})

	it("shifts across years", () => {
		expect(shiftMonth("2026-12", 1)).toBe("2027-01")
		expect(shiftMonth("2027-01", -1)).toBe("2026-12")
	})

	it("a month closes from its last day on", () => {
		expect(isClosable("2026-12", new Date("2026-12-30T15:00:00.000Z"))).toBe(false)
		expect(isClosable("2026-12", new Date("2026-12-31T15:00:00.000Z"))).toBe(true)
		expect(isClosable("2026-11", new Date("2026-12-14T15:00:00.000Z"))).toBe(true)
	})

	it("a month's range is Argentina's 00:00 to 23:59", () => {
		expect(monthRange("2026-12").start.toISOString()).toBe("2026-12-01T03:00:00.000Z")
		expect(monthRange("2026-12").end.toISOString()).toBe("2027-01-01T02:59:59.999Z")
	})
})

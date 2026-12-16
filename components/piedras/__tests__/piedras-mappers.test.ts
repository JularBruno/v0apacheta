import { TxType } from "@/lib/schemas/definitions"
import type { BudgetMonth } from "@/lib/schemas/budget-month"

import { draftPlan, referenceFrom, referenceStones, tintFor, toPayload, toPiedrasCategories, withCategories, type PiedrasCategory } from "../piedras-mappers"
import { RESERVE } from "../piedras-model"

const cat = (id: string, type: TxType, extra: Partial<PiedrasCategory> = {}): PiedrasCategory => ({
	id, name: id, icon: "Utensils", type, tint: null, group: null, budget: 0, spent: 0, ...extra,
})
const CATS = [
	cat("sueldo", TxType.INCOME, { budget: 1200000 }),
	cat("changas", TxType.INCOME),
	cat("hogar", TxType.EXPENSE, { icon: "Home", budget: 450000 }),
	cat("super", TxType.EXPENSE, { budget: 300000 }),
]
const month = (extra: Partial<BudgetMonth> = {}): BudgetMonth => ({
	id: "m", userId: "u", month: "2026-11", status: "closed", stoneValue: 15000,
	incomes: [{ categoryId: "sueldo", amount: 1500000 }], incomeTotal: 1500000, carriedAmount: 0, reserveStones: 10,
	piles: [{ categoryId: "super", group: "fixed", stones: 22 }, { categoryId: "borrada", group: "flexible", stones: 4 }],
	leftoverStones: null, closedTo: null, closedAt: null, reserveTransferGroupId: null, reserveFinancialElementId: null, ...extra,
})

it("a category colour becomes the hex its stones are tinted with", () => {
	expect(tintFor("bg-teal-500")).toBe("#14b8a6")
	expect(tintFor("red")).toBeNull()
})

it("dashboard categories carry this month's budget and spending as numbers", () => {
	const [c] = toPiedrasCategories(
		[{ id: "super", name: "Súper", icon: "ShoppingCart", color: "bg-green-500", type: TxType.EXPENSE, budgetGroup: "fixed" }],
		[{ id: "super", name: "Súper", icon: "ShoppingCart", color: "bg-green-500", type: TxType.EXPENSE, createdAt: "", budget: "300000" as any, totalExpenses: "180000" as any }],
	)
	expect(c).toMatchObject({ budget: 300000, spent: 180000, tint: "#22c55e", group: "fixed" })
})

describe("draftPlan", () => {
	it("a first month starts from today's income budgets, every expense category gets an empty pile", () => {
		const plan = draftPlan({ categories: CATS, saved: null, previous: null })
		expect(plan.incomes).toEqual([{ categoryId: "sueldo", amount: 1200000 }])
		expect(plan.stoneValue).toBe(30000) // nothing chosen yet: $30.000
		expect(plan.piles).toEqual([
			{ categoryId: "hogar", group: "fixed", stones: 0 }, // a house is paid no matter what
			{ categoryId: "super", group: "flexible", stones: 0 },
		])
	})

	it("after a month, what comes in and the groups are last month's; a deleted category is gone", () => {
		const plan = draftPlan({ categories: CATS, saved: null, previous: month() })
		expect(plan.incomes).toEqual([{ categoryId: "sueldo", amount: 1500000 }])
		expect(plan.stoneValue).toBe(15000)
		expect(plan.piles.find((p) => p.categoryId === "super")?.group).toBe("fixed")
		expect(plan.piles.some((p) => p.categoryId === "borrada")).toBe(false)
	})

	it("the month's own draft wins, carried money included", () => {
		const plan = draftPlan({ categories: CATS, saved: month({ month: "2026-12", status: "draft", carriedAmount: 45000, incomes: [] }), previous: month() })
		expect(plan.carriedAmount).toBe(45000)
		expect(plan.incomes).toEqual([{ categoryId: "sueldo", amount: 1500000 }]) // the close's draft has none yet
	})
})

it("the reference is last month's piles, or today's budgets, in stones of the plan's value", () => {
	expect(referenceStones(referenceFrom(month(), CATS), 15000)).toMatchObject({ super: 22, [RESERVE]: 10 })
	expect(referenceStones(referenceFrom(month(), CATS), 10000)).toMatchObject({ super: 33, [RESERVE]: 15 })
	expect(referenceStones(referenceFrom(null, CATS), 15000)).toEqual({ hogar: 30, super: 20 })
	expect(referenceFrom(null, [cat("x", TxType.EXPENSE)])).toBeNull()
})

it("the payload drops nothing the API needs and nothing it would refuse", () => {
	const plan = withCategories({ stoneValue: 15000, incomes: [{ categoryId: "super", amount: 1 }], piles: [{ categoryId: "sueldo", group: "fixed", stones: 1 }], reserveStones: 2, carriedAmount: 0 }, CATS)
	expect(toPayload(plan, "open")).toEqual({
		stoneValue: 15000,
		incomes: [],
		piles: [{ categoryId: "hogar", group: "fixed", stones: 0 }, { categoryId: "super", group: "flexible", stones: 0 }],
		reserveStones: 2,
		status: "open",
	})
})

it("categories that already match leave the plan as it was (the same object), so nothing is taken for an edit", () => {
	const synced = withCategories({ stoneValue: 15000, incomes: [], piles: [], reserveStones: 0, carriedAmount: 0 }, CATS)
	expect(withCategories(synced, CATS)).toBe(synced)
	expect(withCategories(synced, [...CATS, cat("nueva", TxType.EXPENSE)])).not.toBe(synced)
})

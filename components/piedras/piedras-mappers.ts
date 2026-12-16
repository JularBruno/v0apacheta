/**
 * Between the dashboard's data, the API's months and the stone model. Pure, so they're tested
 * without the dashboard around them.
 */
import { availableColors } from "@/lib/quick-spend-constants"
import type { Category, CategoryBudget } from "@/lib/schemas/category"
import type { BudgetMonth, UpsertBudgetMonth } from "@/lib/schemas/budget-month"
import { TxType } from "@/lib/schemas/definitions"

import { defaultStoneValue, RESERVE, type Group, type Plan } from "./piedras-model"

export type PiedrasCategory = {
	id: string
	name: string
	icon: string
	type: TxType
	/** the category's colour, as a hex, to tint its stones (null: plain stone) */
	tint: string | null
	/** the category's colour as the app stores it (`bg-*-500`), for the previous version's cards */
	color?: string
	/** where the category says it sits, if it says */
	group: Group | null
	/** this month's budget in pesos, as the rest of the app has it */
	budget: number
	/** spent this month (expenses) or come in (incomes) */
	spent: number
}

const HEX = new Map(availableColors.map((c) => [c.id, c.hex]))

/** A category colour id (`bg-teal-500`) as the hex its stones are tinted with. */
export const tintFor = (color: string | undefined | null) => (color && HEX.get(color)) || null

/** Icons of what people usually pay no matter what: they start in "Lo que no se negocia". */
const FIXED_ICONS = new Set(["Home", "Building2", "Zap", "Receipt", "Landmark"])

export function toPiedrasCategories(cats: Category[], budgeted: CategoryBudget[]): PiedrasCategory[] {
	const month = new Map(budgeted.map((b) => [b.id, b]))
	return cats.map((c) => {
		const b = month.get(c.id)
		return {
			id: c.id,
			name: c.name,
			icon: c.icon,
			type: c.type,
			tint: tintFor(c.color),
			color: c.color ?? undefined,
			group: c.budgetGroup ?? null,
			// Postgres sums and decimals can arrive as strings
			budget: Number(b?.budget ?? 0) || 0,
			spent: Number(b?.totalExpenses ?? 0) || 0,
		}
	})
}

/** Spending per expense category, for the piles and the close preview. */
export function spentByCategory(categories: PiedrasCategory[]): Record<string, number> {
	return Object.fromEntries(categories.filter((c) => c.type === TxType.EXPENSE && c.spent > 0).map((c) => [c.id, c.spent]))
}

export const guessGroup = (c: PiedrasCategory): Group => c.group ?? (FIXED_ICONS.has(c.icon) ? "fixed" : "flexible")

export function planFromApi(month: BudgetMonth): Plan {
	return {
		stoneValue: month.stoneValue,
		incomes: month.incomes.map(({ categoryId, amount }) => ({ categoryId, amount: Number(amount) || 0 })),
		piles: month.piles.map(({ categoryId, group, stones }) => ({ categoryId, group, stones })),
		reserveStones: month.reserveStones,
		carriedAmount: Number(month.carriedAmount) || 0,
	}
}

/**
 * Only categories that still exist, of the right type, each once (a deleted category would make
 * the API refuse the whole plan). Every expense category the user has gets a row.
 */
export function withCategories(plan: Plan, categories: PiedrasCategory[]): Plan {
	const byId = new Map(categories.map((c) => [c.id, c]))
	const isType = (id: string, type: TxType) => byId.get(id)?.type === type
	const seen = new Set<string>()
	const once = (id: string) => (seen.has(id) ? false : (seen.add(id), true))
	const piles = plan.piles.filter((p) => isType(p.categoryId, TxType.EXPENSE) && once(p.categoryId))
	for (const c of categories) {
		if (c.type === TxType.EXPENSE && !seen.has(c.id)) piles.push({ categoryId: c.id, group: guessGroup(c), stones: 0 })
	}
	const incomes = plan.incomes.filter((i) => isType(i.categoryId, TxType.INCOME) && once(i.categoryId))
	// nothing to change: the same plan, so the view doesn't take it for an edit (and save it)
	const same = <T,>(a: T[], b: T[]) => a.length === b.length && a.every((x, i) => x === b[i])
	if (same(piles, plan.piles) && same(incomes, plan.incomes)) return plan
	return { ...plan, incomes, piles }
}

export function toPayload(plan: Plan, status?: "draft" | "open"): UpsertBudgetMonth {
	return {
		stoneValue: plan.stoneValue,
		incomes: plan.incomes.map(({ categoryId, amount }) => ({ categoryId, amount })),
		piles: plan.piles.map(({ categoryId, group, stones }) => ({ categoryId, group, stones })),
		reserveStones: plan.reserveStones,
		...(status ? { status } : {}),
	}
}

/**
 * Money per pile to show as a dashed outline while setting up, and to copy with one tap:
 * last month's piles if there was a last month, else today's budgets in pesos.
 */
export type Reference = { from: "previous" | "today"; amounts: Record<string, number> } | null

export function referenceFrom(previous: BudgetMonth | null, categories: PiedrasCategory[]): Reference {
	if (previous) {
		const amounts: Record<string, number> = { [RESERVE]: previous.reserveStones * previous.stoneValue }
		for (const p of previous.piles) amounts[p.categoryId] = p.stones * previous.stoneValue
		return { from: "previous", amounts }
	}
	const budgets = categories.filter((c) => c.type === TxType.EXPENSE && c.budget > 0)
	if (!budgets.length) return null
	return { from: "today", amounts: Object.fromEntries(budgets.map((c) => [c.id, c.budget])) }
}

/** The reference in stones of the plan's value. */
export function referenceStones(reference: Reference, stoneValue: number): Record<string, number> {
	if (!reference) return {}
	return Object.fromEntries(Object.entries(reference.amounts).map(([id, amount]) => [id, Math.round(amount / stoneValue)]))
}

/**
 * The plan a setup starts from: the month's own draft if it has one; else what comes in copied
 * from last month (or from today's income budgets), every pile empty, waiting to be filled.
 */
export function draftPlan({
	categories,
	saved,
	previous,
	chosenStoneValue,
}: {
	categories: PiedrasCategory[]
	saved: BudgetMonth | null
	previous: BudgetMonth | null
	chosenStoneValue?: number | null
}): Plan {
	if (saved) {
		const plan = withCategories(planFromApi(saved), categories)
		// a draft the close created has no incomes yet: start from last month's
		if (!plan.incomes.length && previous) return withCategories({ ...plan, incomes: previous.incomes }, categories)
		return plan
	}
	const groups = new Map(previous?.piles.map((p) => [p.categoryId, p.group]) ?? [])
	const incomes = previous
		? previous.incomes
		: categories.filter((c) => c.type === TxType.INCOME && c.budget > 0).map((c) => ({ categoryId: c.id, amount: c.budget }))
	const total = incomes.reduce((sum, i) => sum + i.amount, 0)
	const plan: Plan = {
		stoneValue: defaultStoneValue(total, chosenStoneValue ?? previous?.stoneValue),
		incomes,
		piles: categories
			.filter((c) => c.type === TxType.EXPENSE)
			.map((c) => ({ categoryId: c.id, group: groups.get(c.id) ?? guessGroup(c), stones: 0 })),
		reserveStones: 0,
		carriedAmount: 0,
	}
	return withCategories(plan, categories)
}

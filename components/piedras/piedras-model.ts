/**
 * The stone budget, without React: what a month's plan is, how stones are counted and moved,
 * and where each stone sits in a heap. Ported from the canvas prototype (v4) and kept in step
 * with the API's arithmetic (neptuno `src/budget-month/budget-month.math.ts`).
 *
 * A plan splits what comes in into stones of one value. Each expense category holds a pile;
 * the reserve holds its own; what no pile holds is loose. Spending takes whole stones: a stone
 * goes once more than half of it is spent.
 */

export type Group = "fixed" | "flexible"

export type PlanIncome = { categoryId: string; amount: number }
export type PlanPile = { categoryId: string; group: Group; stones: number }

export type Plan = {
	stoneValue: number
	incomes: PlanIncome[]
	piles: PlanPile[]
	reserveStones: number
	/** money last month's close carried over (read only: the close sets it) */
	carriedAmount: number
}

/** The reserve is a pile without a category. */
export const RESERVE = "reserve"
/** The loose stones on top. */
export const LOOSE = "loose"

export const GROUPS: Group[] = ["fixed", "flexible"]

// ---------- counting ----------

/** Whole stones in an amount: what does not reach a stone stays out. */
export function wholeStones(amount: number, stoneValue: number): number {
	return amount > 0 && stoneValue > 0 ? Math.floor(amount / stoneValue + 1e-9) : 0
}

/**
 * Stones a spent amount takes: a stone counts as spent once more than half of it is gone (with
 * stones of $15.000, $7.500 takes none and $7.501 takes one).
 */
export function stonesFor(spent: number, stoneValue: number): number {
	return spent > 0 && stoneValue > 0 ? Math.floor(spent / stoneValue + 0.5 - 1e-9) : 0
}

/** Stones an amount of money reaches, a started one included: for money still to move. */
export function stonesUpTo(amount: number, stoneValue: number): number {
	return amount > 0 && stoneValue > 0 ? Math.ceil(amount / stoneValue - 1e-9) : 0
}

export const incomeTotal = (plan: Plan) => plan.incomes.reduce((sum, income) => sum + income.amount, 0)

/** Stones from what comes in. */
export const incomeStones = (plan: Plan) => wholeStones(incomeTotal(plan), plan.stoneValue)

/** Stones last month left for this one. */
export const carriedStones = (plan: Plan) => wholeStones(plan.carriedAmount, plan.stoneValue)

/** All the stones there are to share out (counted apart, so the parts add up on screen). */
export const availableStones = (plan: Plan) => incomeStones(plan) + carriedStones(plan)

export const assignedStones = (plan: Plan) =>
	plan.piles.reduce((sum, pile) => sum + pile.stones, 0) + plan.reserveStones

/** Stones no pile holds. Negative when what comes in went down after sharing out. */
export const looseStones = (plan: Plan) => availableStones(plan) - assignedStones(plan)

export function stonesOf(plan: Plan, id: string): number {
	if (id === RESERVE) return plan.reserveStones
	if (id === LOOSE) return Math.max(0, looseStones(plan))
	return plan.piles.find((pile) => pile.categoryId === id)?.stones ?? 0
}

// ---------- the stone value ----------

/** Round stone values; the one nearest 1 % of what comes in is where a first plan starts. */
export const NICE = [1000, 2000, 2500, 5000, 10000, 15000, 20000, 25000, 50000, 100000, 200000, 500000]

export function suggestStoneValues(total: number): [number, number, number] {
	if (!(total > 0)) return [10000, 15000, 20000]
	const target = total / 100
	let k = 0
	NICE.forEach((value, i) => {
		if (Math.abs(Math.log(value / target)) < Math.abs(Math.log(NICE[k] / target))) k = i
	})
	k = Math.max(1, Math.min(NICE.length - 2, k))
	return [NICE[k - 1], NICE[k], NICE[k + 1]]
}

/** Below this a stone stops meaning anything (the API takes 100 and up). */
export const MIN_STONE_VALUE = 1000

/** What a stone is worth until the person picks another value. */
export const DEFAULT_STONE_VALUE = 30000

/** The value to start from: the one the person chose, if any; else $30.000. */
export function defaultStoneValue(_total: number, chosen?: number | null): number {
	return chosen && chosen >= MIN_STONE_VALUE ? chosen : DEFAULT_STONE_VALUE
}

// ---------- changing a plan ----------

export type PlanAction =
	| { type: "setIncome"; categoryId: string; amount: number }
	| { type: "setStoneValue"; value: number }
	| { type: "add"; id: string; n?: number }
	| { type: "remove"; id: string; n?: number }
	| { type: "move"; from: string; to: string; n: number }
	| { type: "join"; categoryId: string; group: Group }
	/** a pile to this many stones (it joins "El resto" if it had none): never more than the loose stones allow */
	| { type: "setPile"; categoryId: string; stones: number }
	| { type: "copy"; group: Group; reference: Record<string, number> }
	| { type: "reset"; plan: Plan }

function withStones(plan: Plan, id: string, stones: number): Plan {
	if (id === RESERVE) return { ...plan, reserveStones: stones }
	if (id === LOOSE) return plan
	return { ...plan, piles: plan.piles.map((pile) => (pile.categoryId === id ? { ...pile, stones } : pile)) }
}

/** A new stone value keeps each pile's money as close as whole stones allow, never more than there is. */
function rescale(plan: Plan, value: number): Plan {
	if (value === plan.stoneValue) return plan
	const scale = (stones: number) => Math.round((stones * plan.stoneValue) / value)
	let next: Plan = {
		...plan,
		stoneValue: value,
		piles: plan.piles.map((pile) => ({ ...pile, stones: scale(pile.stones) })),
		reserveStones: scale(plan.reserveStones),
	}
	// rounding up everywhere can ask for more than there is: take back from the biggest piles
	while (looseStones(next) < 0) {
		const biggest = [...next.piles].sort((a, b) => b.stones - a.stones)[0]
		if (biggest && biggest.stones >= next.reserveStones && biggest.stones > 0) next = withStones(next, biggest.categoryId, biggest.stones - 1)
		else if (next.reserveStones > 0) next = { ...next, reserveStones: next.reserveStones - 1 }
		else break
	}
	return next
}

/**
 * Last month's piles, a stone at a time across every row of the group at once, until each row
 * reaches its reference or the loose stones run out.
 */
function copy(plan: Plan, group: Group, reference: Record<string, number>): Plan {
	let next = plan
	const ids = next.piles.filter((pile) => pile.group === group).map((pile) => pile.categoryId)
	if (group === "flexible" && reference[RESERVE] != null) ids.push(RESERVE)
	for (;;) {
		let moved = false
		for (const id of ids) {
			if (looseStones(next) <= 0) return next
			if (stonesOf(next, id) < (reference[id] ?? 0)) {
				next = withStones(next, id, stonesOf(next, id) + 1)
				moved = true
			}
		}
		if (!moved) return next
	}
}

export function planReducer(plan: Plan, action: PlanAction): Plan {
	switch (action.type) {
		case "setIncome": {
			const amount = Math.max(0, Math.round(action.amount))
			const has = plan.incomes.some((income) => income.categoryId === action.categoryId)
			const incomes = has
				? plan.incomes.map((income) => (income.categoryId === action.categoryId ? { ...income, amount } : income))
				: [...plan.incomes, { categoryId: action.categoryId, amount }]
			return { ...plan, incomes }
		}
		case "setStoneValue":
			return rescale(plan, action.value)
		case "add": {
			const n = Math.min(action.n ?? 1, looseStones(plan))
			return n > 0 ? withStones(plan, action.id, stonesOf(plan, action.id) + n) : plan
		}
		case "remove": {
			const n = Math.min(action.n ?? 1, stonesOf(plan, action.id))
			return n > 0 ? withStones(plan, action.id, stonesOf(plan, action.id) - n) : plan
		}
		case "move": {
			if (action.from === action.to || action.n <= 0) return plan
			if (stonesOf(plan, action.from) < action.n) return plan
			const taken = action.from === LOOSE ? plan : withStones(plan, action.from, stonesOf(plan, action.from) - action.n)
			return withStones(taken, action.to, stonesOf(taken, action.to) + action.n)
		}
		case "join": {
			const has = plan.piles.some((pile) => pile.categoryId === action.categoryId)
			const piles = has
				? plan.piles.map((pile) => (pile.categoryId === action.categoryId ? { ...pile, group: action.group } : pile))
				: [...plan.piles, { categoryId: action.categoryId, group: action.group, stones: 0 }]
			return { ...plan, piles }
		}
		case "setPile": {
			const has = plan.piles.some((pile) => pile.categoryId === action.categoryId)
			const base = has ? plan : { ...plan, piles: [...plan.piles, { categoryId: action.categoryId, group: "flexible" as Group, stones: 0 }] }
			const now = stonesOf(base, action.categoryId)
			const want = Math.max(0, Math.round(action.stones))
			const stones = want > now ? now + Math.min(want - now, Math.max(0, looseStones(base))) : want
			return stones === now && has ? plan : withStones(base, action.categoryId, stones)
		}
		case "copy":
			return copy(plan, action.group, action.reference)
		case "reset":
			return action.plan
	}
}

// ---------- the month ----------

export type PileState = {
	stones: number
	/** stones spending already took (at most the pile's) */
	used: number
	/** stones still whole */
	free: number
	/** stones spending took past the pile: what it asks for */
	owe: number
}

export function pileState(stones: number, spent: number, stoneValue: number): PileState {
	const taken = stonesFor(spent, stoneValue)
	const used = Math.min(taken, stones)
	return { stones, used, free: stones - used, owe: Math.max(0, taken - stones) }
}

export type Over = {
	/** the pile that asks */
	id: string
	/** how many stones it asks for */
	n: number
	/** who can give them: the loose stones first, then flexible piles, the reserve last */
	donors: string[]
}

/** The first pile spending went past, and who has enough whole stones to cover it. */
export function overInfo(plan: Plan, spent: Record<string, number>, skip: Record<string, number> = {}): Over | null {
	const v = plan.stoneValue
	const asking = plan.piles.find((pile) => {
		const owe = pileState(pile.stones, spent[pile.categoryId] ?? 0, v).owe
		return owe > 0 && skip[pile.categoryId] !== owe
	})
	if (!asking) return null
	const n = pileState(asking.stones, spent[asking.categoryId] ?? 0, v).owe
	const freeOf = (pile: PlanPile) => pileState(pile.stones, spent[pile.categoryId] ?? 0, v).free
	const donors = plan.piles
		.filter((pile) => pile.group === "flexible" && pile.categoryId !== asking.categoryId && freeOf(pile) >= n)
		.sort((a, b) => freeOf(b) - freeOf(a))
		.map((pile) => pile.categoryId)
	if (looseStones(plan) >= n) donors.unshift(LOOSE)
	if (plan.reserveStones >= n) donors.push(RESERVE)
	return { id: asking.categoryId, n, donors }
}

/** Whole stones still in the piles (the reserve aside) plus the loose ones. */
export function stonesLeft(plan: Plan, spent: Record<string, number>): number {
	const inPiles = plan.piles.reduce((sum, pile) => sum + pileState(pile.stones, spent[pile.categoryId] ?? 0, plan.stoneValue).free, 0)
	return inPiles + Math.max(0, looseStones(plan))
}

/**
 * What the close will find, as the API counts it: every expense category's spending takes whole
 * stones, pile or not, so spending past a pile eats what others saved. Half stones that didn't
 * count never make it more than the money really left. The API has the last word (it also counts
 * transfers to other assets); this is the preview.
 */
export function leftoverPreview(plan: Plan, spentByExpenseCategory: Record<string, number>): number {
	const spending = Object.values(spentByExpenseCategory)
	const used = spending.reduce((sum, spent) => sum + stonesFor(spent, plan.stoneValue), 0)
	const byStones = availableStones(plan) - plan.reserveStones - used
	const moneyLeft = incomeTotal(plan) + plan.carriedAmount - spending.reduce((sum, spent) => sum + spent, 0) - plan.reserveStones * plan.stoneValue
	return Math.max(0, Math.min(byStones, wholeStones(moneyLeft, plan.stoneValue)))
}

/** Reserve stones not yet set aside by hand this month. */
export function reservePending(plan: Plan, reserveMoved: number): number {
	return stonesUpTo(Math.max(0, plan.reserveStones * plan.stoneValue - reserveMoved), plan.stoneValue)
}

// ---------- drawing a heap ----------

/** Rows a category's heap may have, and the loose pile's. */
export const ROW_ROWS = 6
export const PILE_ROWS = 12
/** At most this many stones are drawn on top; the number says the rest. */
export const PILE_MAX = 150
/** At most this many stones are drawn in a row. */
export const ROW_MAX = 70
const DX = 10.5
const DY = 6.8
const r1 = (v: number) => Math.round(v * 10) / 10

/** A heap is rows of b, b-1, b-2… stones, at most maxR rows: the smallest b that holds n. */
export function heapBase(n: number, maxR: number): number {
	let b = 1
	for (;;) {
		const rows = Math.min(b, maxR)
		if (rows * b - (rows * (rows - 1)) / 2 >= n) return b
		b++
	}
}

/** Where stone i of a heap of n sits, from the heap's bottom centre (y goes up as it gets negative). */
export function slot(i: number, n: number, maxR: number): { x: number; y: number } {
	const b = heapBase(n, maxR)
	let r = 0
	let start = 0
	while (i >= start + (b - r)) {
		start += b - r
		r++
	}
	const inRow = Math.min(b - r, n - start)
	const k = i - start
	const jx = (((i * 37) % 7) - 3) * 0.45
	const jy = (((i * 53) % 5) - 2) * 0.5
	return { x: r1((k - (inRow - 1) / 2) * DX + jx), y: r1(-r * DY + jy) }
}

/** The width of the shadow under a heap of n. */
export const heapWidth = (n: number, maxR: number) => (n === 0 ? 30 : r1(heapBase(n, maxR) * DX + 10))

/** Each stone's look: shape, tone and tilt, varied by its index and its pile. */
export const tone = (i: number, ci: number) => ({ shape: (i + ci) % 5, shade: (i * 3 + ci) % 5, tilt: (i * 5 + ci * 2) % 7 })

// ---------- months ----------

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]

/** The month a moment falls in, in Argentina (where the API counts months): 'YYYY-MM'. */
export function argentinaMonth(date = new Date()): string {
	const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit" }).formatToParts(date)
	const get = (type: string) => parts.find((p) => p.type === type)?.value
	return `${get("year")}-${get("month")}`
}

export function shiftMonth(month: string, by: number): string {
	const [y, m] = month.split("-").map(Number)
	const d = new Date(Date.UTC(y, m - 1 + by, 1))
	return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

export const monthName = (month: string) => MONTHS[Number(month.split("-")[1]) - 1]

/** Days in the month and today's day in it, in Argentina. */
export function dayOfMonth(month: string, date = new Date()): { day: number; days: number } {
	const [y, m] = month.split("-").map(Number)
	const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
	const today = argentinaMonth(date) === month
		? Number(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", day: "2-digit" }).format(date))
		: month < argentinaMonth(date) ? days : 0
	return { day: today, days }
}

/** The API lets a month close from its last day on. */
export const isClosable = (month: string, date = new Date()) => {
	const { day, days } = dayOfMonth(month, date)
	return day >= days
}

/** The UTC range of a month in Argentina, for the movements query. */
export function monthRange(month: string): { start: Date; end: Date } {
	const [y, m] = month.split("-").map(Number)
	return { start: new Date(Date.UTC(y, m - 1, 1, 3)), end: new Date(Date.UTC(y, m, 1, 3) - 1) }
}

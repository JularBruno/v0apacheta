'use server'

/**
 * The map's checks: what the app can see on its own to let a step through ("[auto]" in
 * `docs/communication/map-steps.md`). Each one answers from the user's own data. Which step uses
 * which check is in `app/dashboard/mapa/map-context.json`; the registry is
 * `lib/map-validation-registry.ts`.
 */

import { getProfile } from './user'
import { getMovementsByUserAndFilter } from './movements'
import { getSubscriptionNotifications } from './notifications'
import { getFinancialElementsByUser } from './financialElements'
import { getBudgetMonth } from './budget-month'
import { TxType, FinancialElementType } from '../schemas/definitions'
import type { BudgetMonth } from '../schemas/budget-month'
import { argentinaMonth, looseStones, shiftMonth } from '@/components/piedras/piedras-model'

const DAY = 24 * 60 * 60 * 1000

async function expenseCount(): Promise<number> {
	const movements = await getMovementsByUserAndFilter()
	return movements.filter((m) => m.type === TxType.EXPENSE).length
}

async function currentPlan(): Promise<BudgetMonth | null> {
	return (await getBudgetMonth(argentinaMonth())).plan
}

const hasBalance = (amount: number) => Math.abs(amount) > 0

/**
 * Patrimonio as the person loaded it. Every account starts with an empty «Mi reserva» (where the
 * Reserva's transfers go): until money reaches it, it isn't something they loaded.
 */
async function loadedElements() {
	const [{ elements }, user] = await Promise.all([getFinancialElementsByUser(), getProfile()])
	return elements.filter((e) => e.id !== user.reserveFinancialElementId || hasBalance(e.currentAmount))
}

/** 1.2, B.2: at least one push subscription */
export async function checkNotifications(): Promise<boolean> {
	return (await getSubscriptionNotifications()).length >= 1
}

/** 1.3: movements loaded, or a starting balance */
export async function checkHasMoney(): Promise<boolean> {
	const [user, movements] = await Promise.all([getProfile(), getMovementsByUserAndFilter()])
	return movements.length > 0 || hasBalance(user.balance ?? 0)
}

/** 1.4: an expense noted */
export async function checkOneExpense(): Promise<boolean> {
	return (await expenseCount()) >= 1
}

/** A.1, B.1: five expenses noted */
export async function checkFiveExpenses(): Promise<boolean> {
	return (await expenseCount()) >= 5
}

/** 1.5: this month's plan has an income and a stone value */
export async function checkIncomeAndStone(): Promise<boolean> {
	const plan = await currentPlan()
	return !!plan && plan.incomeTotal > 0 && plan.stoneValue > 0
}

/** 1.6: this month's stones are all placed, in 3 piles or more */
export async function checkStonesPlaced(): Promise<boolean> {
	const plan = await currentPlan()
	if (!plan || plan.stoneValue <= 0) return false
	const piles = plan.piles.filter((p) => p.stones > 0).length
	return piles >= 3 && looseStones(plan) <= 0
}

/** A.3, B.6: a closed month whose next month is already planned (looks at the last few months) */
export async function checkMonthClosed(): Promise<boolean> {
	const now = argentinaMonth()
	const months = [-3, -2, -1, 0, 1].map((by) => shiftMonth(now, by))
	const plans = await Promise.all(months.map(async (m) => (await getBudgetMonth(m)).plan))
	return plans.some((plan, i) => plan?.status === 'closed' && !!plans[i + 1])
}

/** 1.7: something loaded in Patrimonio, an asset or a debt (the empty «Mi reserva» doesn't count) */
export async function checkPatrimonyLoaded(): Promise<boolean> {
	return (await loadedElements()).length > 0
}

/** B.7 (first exit): no debt left with a balance */
export async function checkNoLiabilities(): Promise<boolean> {
	const { elements } = await getFinancialElementsByUser()
	return !elements.some((e) => e.type === FinancialElementType.LIABILITY && hasBalance(e.currentAmount))
}

/** 3.1: the Reserva's asset («Mi reserva», or the one picked at a close) holds money */
export async function checkReserveHasMoney(): Promise<boolean> {
	const user = await getProfile()
	if (!user.reserveFinancialElementId) return false
	const { elements } = await getFinancialElementsByUser()
	const reserve = elements.find((e) => e.id === user.reserveFinancialElementId)
	return !!reserve && reserve.currentAmount > 0
}

/**
 * 3.4: money really set apart this month. The Reserva's stones are only a plan until a transfer
 * moves their money to the reserve asset; `reserveMoved` is what moved this month (the close's own
 * transfer isn't counted, it belongs to the month that ended).
 */
export async function checkReserveMoved(): Promise<boolean> {
	return (await getBudgetMonth(argentinaMonth())).reserveMoved > 0
}

/** 5.1: three assets or more (the empty «Mi reserva» doesn't count) */
export async function checkThreeAssets(): Promise<boolean> {
	return (await loadedElements()).filter((e) => e.type === FinancialElementType.ASSET).length >= 3
}

/** 5.3: an asset for retirement (its name says "retiro") */
export async function checkRetirement(): Promise<boolean> {
	const { elements } = await getFinancialElementsByUser()
	return elements.some((e) => e.type === FinancialElementType.ASSET && /retiro/i.test(e.name))
}

/** 5.4: a positive net worth and at least 90 days of movements */
export async function checkNetWorthAndTime(): Promise<boolean> {
	const [{ netWorth }, movements] = await Promise.all([getFinancialElementsByUser(), getMovementsByUserAndFilter()])
	if (netWorth <= 0 || movements.length === 0) return false
	const firstAt = Math.min(...movements.map((m) => new Date(m.createdAt).getTime()))
	return Date.now() - firstAt >= 90 * DAY
}

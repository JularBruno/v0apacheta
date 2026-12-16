/**
 * What the fogón shows, worked out from the month's numbers and recent movements. Pure, so it
 * is tested on its own and the page only draws it.
 *
 *  - The month: what's left (of the budget, or of what came in when there's no budget), how
 *    much a day until the end of the month, the nights left, and a forecast at the current pace.
 *  - The fire is the habit: days since the last movement and the streak of days logging.
 *  - The firewood is the money: what's left, in logs of a fixed amount.
 *  - Beside the fire: the tightest category, and what was logged since the last visit.
 */
import { TxType } from "@/lib/schemas/definitions"

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]

/** One log of firewood, in pesos. */
export const DEFAULT_LOG_UNIT = 150000

export type FogonInput = {
	now: Date
	/** the person's monthly budget; 0 when they haven't set one */
	budget: number
	/** spent and received this month, summed from the categories */
	monthSpent: number
	monthIncome: number
	/** recent movements (the last month or so is enough), any order */
	movements: Array<{ createdAt: string; type: TxType; amount: number }>
	/** expense categories with this month's budget and total */
	categories: Array<{ name: string; type: TxType; budget: number; spent: number }>
	/** when the person last opened the fogón, if known */
	lastVisit?: Date
	logUnit?: number
	/** formats an amount of pesos for the sentences */
	money: (n: number) => string
}

export type HabitLevel = "lit" | "calm" | "low" | "embers"

export type Fogon = {
	monthName: string
	day: number
	daysInMonth: number
	nightsLeft: number
	/** what "te quedan" is measured against */
	base: "budget" | "income" | "none"
	remaining: number
	perDay: number
	forecast: { tone: "ok" | "warn"; text: string }
	habit: { level: HabitLevel; strength: number; title: string; sub: string; daysSince: number | null; streak: number }
	logs: number
	logUnit: number
	tightest?: { name: string; budget: number; spent: number; leftPct: number; text: string; detail: string }
	sinceVisit?: { count: number; total: number }
}

/**
 * How far ahead of `now` a movement may be stamped and still count. The API stamps a new
 * movement with the server's clock, and the page's `now` can be up to a minute old: without
 * this, a movement logged a moment ago would look like the future and the fire wouldn't relight.
 */
const CLOCK_SLACK_MS = 5 * 60 * 1000
const notFuture = (d: Date, now: Date) => d.getTime() <= now.getTime() + CLOCK_SLACK_MS

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const daysBetween = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 864e5)

/** Days since the last movement, and how many days in a row (up to today or yesterday) had one. */
export function habitFrom(movements: FogonInput["movements"], now: Date): { daysSince: number | null; streak: number } {
	const dates = movements.map((m) => new Date(m.createdAt)).filter((d) => !Number.isNaN(d.getTime()) && notFuture(d, now))
	if (!dates.length) return { daysSince: null, streak: 0 }
	const last = dates.reduce((a, b) => (b > a ? b : a))
	const daysSince = Math.max(0, daysBetween(last, now))
	const days = new Set(dates.map(dayKey))
	let streak = 0
	const cursor = startOfDay(now)
	if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
	while (days.has(dayKey(cursor))) {
		streak++
		cursor.setDate(cursor.getDate() - 1)
	}
	return { daysSince, streak }
}

function habitText(daysSince: number | null, streak: number): Fogon["habit"] {
	const nights = (n: number) => `${n} ${n === 1 ? "noche" : "noches"} seguidas`
	if (daysSince === 0) return { level: "lit", strength: 1, title: "Fogón encendido", sub: streak > 1 ? `Anotaste hoy · ${nights(streak)}` : "Anotaste hoy", daysSince, streak }
	if (daysSince !== null && daysSince <= 2) return { level: "calm", strength: 0.66, title: "Fuego tranquilo", sub: daysSince === 1 ? "Última anotación ayer" : "Última anotación hace 2 días", daysSince, streak }
	if (daysSince !== null && daysSince <= 5) return { level: "low", strength: 0.34, title: "Fuego bajo", sub: `Hace ${daysSince} días que no anotás`, daysSince, streak }
	return { level: "embers", strength: 0.1, title: "Quedan brasas", sub: "Anotá algo y vuelve a prender", daysSince, streak }
}

export function fogon(input: FogonInput): Fogon {
	const { now, money } = input
	const day = now.getDate()
	const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
	const nightsLeft = daysInMonth - day + 1
	const monthName = MONTHS[now.getMonth()]
	const base: Fogon["base"] = input.budget > 0 ? "budget" : input.monthIncome > 0 ? "income" : "none"
	const from = base === "budget" ? input.budget : input.monthIncome
	const remaining = from - input.monthSpent
	// a day's share is a guide, not an exact figure: whole pesos
	const perDay = Math.floor(Math.max(0, remaining) / nightsLeft)
	const logUnit = input.logUnit ?? DEFAULT_LOG_UNIT

	// the pace: what was spent per day so far this month (today counts once it has started)
	const daysSoFar = Math.max(1, day - 1)
	const pace = input.monthSpent / daysSoFar
	let forecast: Fogon["forecast"]
	if (base === "none") forecast = { tone: "warn", text: "Cargá tu presupuesto o un ingreso del mes para saber cuánto te queda." }
	else if (remaining <= 0) forecast = { tone: "warn", text: base === "budget" ? `Ya usaste todo el presupuesto de ${monthName}.` : "Se terminó la leña de este mes. Anotá un ingreso para sumar." }
	else if (pace <= 0) forecast = { tone: "ok", text: `Todavía no gastaste nada en ${monthName}.` }
	// a pace from one or two days says little: early in the month, no verdict yet.
	// The day's share is already on the line above the forecast, so it isn't repeated here.
	else if (day <= 3) forecast = { tone: "ok", text: `Recién empieza ${monthName}: en unos días vas a saber si te alcanza.` }
	else {
		const lasts = Math.floor(remaining / pace)
		forecast = lasts >= nightsLeft
			? { tone: "ok", text: `Te alcanza. A tu ritmo, la leña dura ${lasts} noches y quedan ${nightsLeft}.` }
			: { tone: "warn", text: `A tu ritmo, la leña se termina el ${Math.min(daysInMonth, day + lasts)}.` }
	}

	const { daysSince, streak } = habitFrom(input.movements, now)

	const budgeted = input.categories.filter((c) => c.type === TxType.EXPENSE && c.budget > 0)
	const tight = budgeted.sort((a, b) => (a.budget - a.spent) / a.budget - (b.budget - b.spent) / b.budget)[0]
	const tightest = tight && {
		name: tight.name,
		budget: tight.budget,
		spent: tight.spent,
		leftPct: Math.max(0, Math.round(((tight.budget - tight.spent) / tight.budget) * 100)),
		text: tight.spent > tight.budget ? `${tight.name}: te pasaste por ${money(tight.spent - tight.budget)}` : `${tight.name}: te queda el ${Math.max(0, Math.round(((tight.budget - tight.spent) / tight.budget) * 100))}%`,
		detail: `${money(Math.max(0, tight.budget - tight.spent))} de ${money(tight.budget)}`,
	}

	const since = input.lastVisit
		? input.movements.filter((m) => new Date(m.createdAt) > input.lastVisit! && notFuture(new Date(m.createdAt), now))
		: undefined

	return {
		monthName,
		day,
		daysInMonth,
		nightsLeft,
		base,
		remaining,
		perDay,
		forecast,
		habit: habitText(daysSince, streak),
		logs: Math.max(0, remaining) / logUnit,
		logUnit,
		tightest,
		sinceVisit: since && { count: since.length, total: since.filter((m) => m.type === TxType.EXPENSE).reduce((a, m) => a + m.amount, 0) },
	}
}

/** "5,4 leños", "1 leño", "0,3 leños". */
export function logsText(n: number): string {
	const v = n < 10 ? Math.round(n * 10) / 10 : Math.round(n)
	return `${v.toLocaleString("es-AR")} ${v === 1 ? "leño" : "leños"}`
}

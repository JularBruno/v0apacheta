import { TxType } from "@/lib/schemas/definitions"

import { fogon, habitFrom, logsText, type FogonInput } from "../fogon-model"

const money = (n: number) => `$${Math.round(n).toLocaleString("es-AR")}`
const NOW = new Date(2026, 10, 23, 20, 0) // lunes 23 de noviembre, 30 días
const at = (day: number, hh = 12) => new Date(2026, 10, day, hh, 0).toISOString()
const mv = (day: number, amount = 1000, type = TxType.EXPENSE) => ({ createdAt: at(day), type, amount })

const base: FogonInput = { now: NOW, budget: 0, monthSpent: 0, monthIncome: 0, movements: [], categories: [], money }

describe("the month", () => {
	it("measures what's left against the budget, or against what came in when there's no budget", () => {
		expect(fogon({ ...base, budget: 1000000, monthIncome: 2000000, monthSpent: 400000 })).toMatchObject({ base: "budget", remaining: 600000 })
		expect(fogon({ ...base, monthIncome: 2000000, monthSpent: 400000 })).toMatchObject({ base: "income", remaining: 1600000 })
		expect(fogon({ ...base }).base).toBe("none")
	})
	it("counts tonight among the nights left and splits what's left over them", () => {
		const f = fogon({ ...base, budget: 800000, monthSpent: 0 })
		expect(f).toMatchObject({ monthName: "noviembre", day: 23, daysInMonth: 30, nightsLeft: 8, perDay: 100000 })
	})
	it("forecasts at the current pace", () => {
		// 22 days gone, 22.000 a day: 176.000 left lasts 8 nights, exactly the 8 left
		expect(fogon({ ...base, budget: 660000, monthSpent: 484000 }).forecast).toEqual({ tone: "ok", text: "Te alcanza. A tu ritmo, la leña dura 8 noches y quedan 8." })
		// 44.000 a day: 176.000 lasts 4 nights, runs out on the 27th
		expect(fogon({ ...base, budget: 1144000, monthSpent: 968000 }).forecast).toEqual({ tone: "warn", text: "A tu ritmo, la leña se termina el 27." })
		expect(fogon({ ...base, budget: 500000, monthSpent: 600000 }).forecast.text).toBe("Ya usaste todo el presupuesto de noviembre.")
		expect(fogon({ ...base, monthIncome: 100000, monthSpent: 100000 }).forecast.text).toMatch(/Se terminó la leña/)
		expect(fogon({ ...base, budget: 500000 }).forecast.text).toBe("Todavía no gastaste nada en noviembre.")
	})
	it("early in the month gives the day's share instead of a forecast from one day, in whole pesos", () => {
		const f = fogon({ ...base, now: new Date(2026, 11, 1, 15, 0), monthIncome: 900000, monthSpent: 79800 })
		expect(f.perDay).toBe(26458)
		expect(f.forecast).toEqual({ tone: "ok", text: "Recién empieza diciembre: en unos días vas a saber si te alcanza." })
	})
	it("turns what's left into logs of firewood", () => {
		expect(fogon({ ...base, budget: 1000000, monthSpent: 190000 }).logs).toBeCloseTo(5.4)
		expect(logsText(5.4)).toBe("5,4 leños")
		expect(logsText(1)).toBe("1 leño")
		expect(logsText(12.6)).toBe("13 leños")
	})
})

describe("the fire is the habit", () => {
	it("counts days since the last movement and the streak up to today or yesterday", () => {
		expect(habitFrom([mv(23), mv(22), mv(21), mv(19)], NOW)).toEqual({ daysSince: 0, streak: 3 })
		expect(habitFrom([mv(22), mv(21)], NOW)).toEqual({ daysSince: 1, streak: 2 })
		expect(habitFrom([mv(18)], NOW)).toEqual({ daysSince: 5, streak: 0 })
		expect(habitFrom([], NOW)).toEqual({ daysSince: null, streak: 0 })
		// stamped by the server a moment "ahead" of this page's clock: still today's
		expect(habitFrom([{ createdAt: new Date(NOW.getTime() + 40_000).toISOString(), type: TxType.EXPENSE, amount: 1 }, mv(19)], NOW)).toEqual({ daysSince: 0, streak: 1 })
		// really in the future (a date set ahead): not counted
		expect(habitFrom([{ createdAt: new Date(NOW.getTime() + 864e5).toISOString(), type: TxType.EXPENSE, amount: 1 }, mv(19)], NOW)).toEqual({ daysSince: 4, streak: 0 })
	})
	it("names the fire by how long ago you logged", () => {
		expect(fogon({ ...base, movements: [mv(23), mv(22)] }).habit).toMatchObject({ level: "lit", title: "Fogón encendido", sub: "Anotaste hoy · 2 noches seguidas" })
		expect(fogon({ ...base, movements: [mv(22)] }).habit).toMatchObject({ level: "calm", sub: "Última anotación ayer" })
		expect(fogon({ ...base, movements: [mv(19)] }).habit).toMatchObject({ level: "low", sub: "Hace 4 días que no anotás" })
		expect(fogon({ ...base, movements: [mv(10)] }).habit).toMatchObject({ level: "embers", title: "Quedan brasas" })
		expect(fogon({ ...base }).habit.level).toBe("embers")
	})
})

describe("beside the fire", () => {
	it("finds the tightest budgeted expense category", () => {
		const categories = [
			{ name: "Ocio", type: TxType.EXPENSE, budget: 120000, spent: 108000 },
			{ name: "Hogar", type: TxType.EXPENSE, budget: 350000, spent: 100000 },
			{ name: "Sin presupuesto", type: TxType.EXPENSE, budget: 0, spent: 90000 },
			{ name: "Trabajo", type: TxType.INCOME, budget: 900000, spent: 899000 },
		]
		expect(fogon({ ...base, categories }).tightest).toMatchObject({ name: "Ocio", leftPct: 10, text: "Ocio: te queda el 10%", detail: "$12.000 de $120.000" })
		const over = [{ name: "Ocio", type: TxType.EXPENSE, budget: 100000, spent: 130000 }]
		expect(fogon({ ...base, categories: over }).tightest).toMatchObject({ leftPct: 0, text: "Ocio: te pasaste por $30.000" })
		expect(fogon({ ...base }).tightest).toBeUndefined()
	})
	it("counts what was logged since the last visit", () => {
		const movements = [mv(23, 2500), mv(22, 9900), mv(22, 50000, TxType.INCOME), mv(15, 7000)]
		expect(fogon({ ...base, movements, lastVisit: new Date(2026, 10, 21, 9, 0) }).sinceVisit).toEqual({ count: 3, total: 12400 })
		expect(fogon({ ...base, movements }).sinceVisit).toBeUndefined()
	})
})

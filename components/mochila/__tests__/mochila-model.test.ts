import { TxType } from "@/lib/schemas/definitions"

import { toMochilaCategories, toMochilaTags, toMovement } from "../mochila-mappers"
import {
	amountFontSize,
	amountString,
	fmt,
	budgetLine,
	buildEntry,
	dayWord,
	dialTo,
	gearMeta,
	matchTag,
	minutesFromAngle,
	missingFields,
	missingHint,
	pocketTags,
	pressKey,
	suggestionsFor,
	type MochilaCategory,
	type MochilaTag,
} from "../mochila-model"

const cat = (over: Partial<MochilaCategory> = {}): MochilaCategory => ({
	id: "c-com",
	name: "Comestibles",
	icon: "Utensils",
	type: TxType.EXPENSE,
	budget: 100000,
	spent: 20000,
	...over,
})
const tag = (name: string, categoryId: string, updatedAt: string, amount = 1000): MochilaTag => ({ id: `t-${name}`, name, categoryId, amount, updatedAt })

describe("pressKey: the amount keypad", () => {
	it("appends digits and 000, and drops leading zeros", () => {
		expect(pressKey("", "0")).toBe("")
		expect(pressKey("", "5")).toBe("5")
		expect(pressKey("5", "000")).toBe("5000")
	})
	it("⌫ drops the last digit, DEL empties the whole amount", () => {
		expect(pressKey("6500", "⌫")).toBe("650")
		expect(pressKey("6500", "DEL")).toBe("")
		expect(pressKey("", "⌫")).toBe("")
	})
	it("stops at nine digits, even with 000", () => {
		expect(pressKey("12345678", "9")).toBe("123456789")
		expect(pressKey("123456789", "1")).toBe("123456789")
		expect(pressKey("1234567", "000")).toBe("1234567")
	})
	it("a bank amount with cents shows them, ⌫ drops them and a digit starts over", () => {
		expect(fmt(12430.5)).toBe("$12.430,50")
		expect(fmt(3200)).toBe("$3.200")
		expect(amountString(12430.5)).toBe("12430.5")
		expect(pressKey("12430.5", "⌫")).toBe("12430")
		expect(pressKey("12430.5", "7")).toBe("7")
	})
	it("shrinks long amounts so they fit", () => {
		expect(amountFontSize(6)).toBeUndefined()
		expect(amountFontSize(9)).toBe("1.5rem")
	})
})

describe("the lid pocket and the suggestions", () => {
	const cats = [cat(), cat({ id: "c-ocio", name: "Ocio" })]
	const tags = [
		tag("Verdulería", "c-com", "2026-11-20T10:00:00Z"),
		tag("Café", "c-ocio", "2026-11-29T10:00:00Z"),
		tag("Huérfano", "c-borrada", "2026-11-30T10:00:00Z"),
		tag("Súper", "c-com", "2026-11-25T10:00:00Z"),
	]
	it("shows the most recently used tags whose category still exists", () => {
		expect(pocketTags(tags, cats).map((t) => t.name)).toEqual(["Café", "Súper", "Verdulería"])
		expect(pocketTags(tags, cats, 1).map((t) => t.name)).toEqual(["Café"])
	})
	it("suggests this category's tags, minus the one already typed", () => {
		expect(suggestionsFor(tags, "c-com", "").map((t) => t.name)).toEqual(["Súper", "Verdulería"])
		expect(suggestionsFor(tags, "c-com", " súper ").map((t) => t.name)).toEqual(["Verdulería"])
	})
	it("matches a description to an existing tag of that category, ignoring case and edges", () => {
		expect(matchTag(tags, "c-com", "  verdulería ")?.id).toBe("t-Verdulería")
		expect(matchTag(tags, "c-ocio", "Verdulería")).toBeUndefined()
		expect(matchTag(tags, "c-com", "   ")).toBeUndefined()
	})
})

describe("what the gear and the amount say about the month", () => {
	it("an expense with a budget says what's left, and warns when the amount goes over", () => {
		expect(gearMeta(cat())).toBe("te quedan $80.000")
		expect(budgetLine(cat(), 5000)).toEqual({ text: "Comestibles: te quedan $80.000 → $75.000", warn: false })
		expect(budgetLine(cat(), 90000)).toEqual({ text: "Comestibles: te quedan $80.000 → te pasarías por $10.000", warn: true })
	})
	it("without a budget, the gear says nothing and the amount line shows the month so far", () => {
		expect(gearMeta(cat({ budget: 0 }))).toBe("")
		expect(budgetLine(cat({ budget: 0 }), 6500).text).toBe("Comestibles: llevás $20.000 este mes → $26.500")
	})
	it("an income says what's missing, or that it's complete", () => {
		const income = cat({ name: "Trabajo", type: TxType.INCOME, budget: 900000, spent: 300000 })
		expect(gearMeta(income)).toBe("faltan $600.000")
		expect(gearMeta({ ...income, spent: 900000 })).toBe("completo")
		expect(budgetLine(income, 100000).text).toBe("Trabajo: recibiste $300.000 de $900.000 → $400.000")
	})
})

describe("the watch", () => {
	const now = new Date(2026, 10, 30, 15, 0)
	it("names the day: hoy, ayer, or weekday and date", () => {
		expect(dayWord(new Date(2026, 10, 30, 9, 0), now)).toBe("hoy")
		expect(dayWord(new Date(2026, 10, 29, 23, 0), now)).toBe("ayer")
		expect(dayWord(new Date(2026, 10, 27, 9, 0), now)).toBe("vie 27")
	})
	it("snaps the minute hand to 5 minutes", () => {
		expect(minutesFromAngle(0)).toBe(0)
		expect(minutesFromAngle(92)).toBe(15)
		expect(minutesFromAngle(-30)).toBe(55)
	})
	it("crossing 12 o'clock moves the hour, and the date never goes past now", () => {
		const d = new Date(2026, 10, 30, 10, 55)
		expect(dialTo(d, 55, 5, now)).toEqual(new Date(2026, 10, 30, 11, 5))
		expect(dialTo(new Date(2026, 10, 30, 11, 5), 5, 50, now)).toEqual(new Date(2026, 10, 30, 10, 50))
		expect(dialTo(new Date(2026, 10, 30, 14, 55), 55, 5, now)).toEqual(now)
	})
})

describe("buildEntry and what's missing", () => {
	const tags = [tag("Verdulería", "c-com", "2026-11-20T10:00:00Z")]
	it("needs a description and an amount", () => {
		expect(buildEntry(cat(), "  ", 100, { mode: "now" }, tags)).toBeUndefined()
		expect(buildEntry(cat(), "Algo", 0, { mode: "now" }, tags)).toBeUndefined()
		expect(missingHint(missingFields("", 0))).toBe("Falta la descripción y el monto")
		expect(missingHint(missingFields("x", 0))).toBe("Falta el monto")
		expect(missingHint(missingFields("x", 1))).toBeNull()
	})
	it("reuses the tag the description names, and only sends a date when the watch moved", () => {
		expect(buildEntry(cat(), " verdulería", 6500, { mode: "now" }, tags)).toEqual({
			type: TxType.EXPENSE,
			categoryId: "c-com",
			tagId: "t-Verdulería",
			tagName: "verdulería",
			amount: 6500,
			date: undefined,
		})
		const yesterday = new Date(2026, 10, 29, 15, 0)
		expect(buildEntry(cat(), "Feria", 3000, { mode: "custom", date: yesterday }, tags)).toMatchObject({ tagId: undefined, tagName: "Feria", date: yesterday })
	})
})

describe("mappers to and from the dashboard", () => {
	it("joins categories with this month's budget, numbers that arrive as strings included", () => {
		const cats = [
			{ id: "a", name: "Hogar", icon: "Home", color: "bg-purple-500", type: TxType.EXPENSE },
			{ id: "b", name: "Ocio", icon: "Coffee", color: "bg-red-500", type: TxType.EXPENSE },
		]
		const budgeted = [{ ...cats[0], createdAt: "", budget: "350000" as unknown as number, totalExpenses: "1250.50" as unknown as number }]
		expect(toMochilaCategories(cats, budgeted)).toEqual([
			{ id: "a", name: "Hogar", icon: "Home", type: TxType.EXPENSE, budget: 350000, spent: 1250.5 },
			{ id: "b", name: "Ocio", icon: "Coffee", type: TxType.EXPENSE, budget: 0, spent: 0 },
		])
	})
	it("drops tags without an id", () => {
		const tags = [
			{ id: "t1", name: "Café", categoryId: "b", amount: 2500, createdAt: "", updatedAt: "2026-11-29" },
			{ id: undefined, name: "Nuevo", categoryId: "b", amount: 0, createdAt: "", updatedAt: "" },
		]
		expect(toMochilaTags(tags)).toEqual([{ id: "t1", name: "Café", categoryId: "b", amount: 2500, updatedAt: "2026-11-29" }])
	})
	it("posts the description as both tag name and description, with the date only when set", () => {
		const entry = { type: TxType.EXPENSE, categoryId: "b", tagId: "t1", tagName: "Café", amount: 2500 }
		expect(toMovement(entry)).toEqual({ type: TxType.EXPENSE, categoryId: "b", tagId: "t1", tagName: "Café", description: "Café", amount: 2500, createdAt: undefined })
		const date = new Date("2026-11-29T18:00:00.000Z")
		expect(toMovement({ ...entry, date }, "fe-1")).toMatchObject({ createdAt: "2026-11-29T18:00:00.000Z", financialElementId: "fe-1" })
	})
})

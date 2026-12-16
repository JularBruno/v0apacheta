import { monthlyExpensesByCategory, MAX_SERIES, NO_CATEGORY_ID, OTHER_SERIES_ID } from "@/lib/movements/monthly-by-category"
import { MonthlyExpenses } from "@/lib/schemas/movement"

const cat = (id: string, name: string, color = "bg-orange-500", deletedAt: string | null = null) => ({ id, name, color, icon: "Home", deletedAt })

const COMIDA = cat("c1", "Comida", "bg-orange-500")
const HOGAR = cat("c2", "Hogar", "bg-purple-500")

const api = (categories: MonthlyExpenses["categories"], months: MonthlyExpenses["months"]): MonthlyExpenses => ({ year: 2026, categories, months })

describe("monthlyExpensesByCategory", () => {
	it("turns the API's rows (month 1 = January) into 12 months by category", () => {
		const data = monthlyExpensesByCategory(
			api([COMIDA, HOGAR], [
				{ month: 1, categoryId: "c1", total: 150 },
				{ month: 1, categoryId: "c2", total: 300 },
				{ month: 3, categoryId: "c1", total: 80 },
			]),
			2026,
		)

		expect(data.months).toHaveLength(12)
		expect(data.months[0]).toEqual({ month: 0, total: 450, values: { c1: 150, c2: 300 } })
		expect(data.months[1]).toEqual({ month: 1, total: 0, values: {} })
		expect(data.months[2].values).toEqual({ c1: 80 })
		expect(data.total).toBe(530)
		expect(data.max).toBe(300)
		// biggest yearly total first, with the category's own color
		expect(data.series).toEqual([
			{ id: "c2", name: "Hogar", color: "#a855f7", total: 300 },
			{ id: "c1", name: "Comida", color: "#f97316", total: 230 },
		])
	})

	it("is an empty year while there is no data yet", () => {
		const data = monthlyExpensesByCategory(undefined, 2026)
		expect(data.total).toBe(0)
		expect(data.series).toEqual([])
		expect(data.months).toHaveLength(12)
	})

	it("ignores rows it can't place", () => {
		const data = monthlyExpensesByCategory(
			api([COMIDA], [
				{ month: 0, categoryId: "c1", total: 10 },
				{ month: 13, categoryId: "c1", total: 10 },
				{ month: 2, categoryId: "c1", total: 0 },
				{ month: 2, categoryId: "c1", total: 25 },
			]),
			2026,
		)
		expect(data.total).toBe(25)
	})

	it("names deleted categories and groups rows without one", () => {
		const data = monthlyExpensesByCategory(
			api([cat("c9", "Viajes", "bg-sky-500", "2026-05-01T00:00:00.000Z")], [
				{ month: 4, categoryId: "c9", total: 100 },
				{ month: 4, categoryId: null, total: 40 },
			]),
			2026,
		)
		expect(data.series).toEqual([
			{ id: "c9", name: "Viajes (borrada)", color: "#0ea5e9", total: 100 },
			{ id: NO_CATEGORY_ID, name: "Sin categoría", color: "#9ca3af", total: 40 },
		])
	})

	it("folds the smallest categories into Otras past the limit", () => {
		const cats = Array.from({ length: MAX_SERIES + 2 }, (_, i) => cat(`c${i}`, `Cat ${i}`))
		// Cat 0 spends the most, the last one the least
		const data = monthlyExpensesByCategory(api(cats, cats.map((c, i) => ({ month: 6, categoryId: c.id, total: 1000 - i * 100 }))), 2026)

		expect(data.series).toHaveLength(MAX_SERIES)
		const other = data.series[data.series.length - 1]
		expect(other.id).toBe(OTHER_SERIES_ID)
		// Cat 6, 7 and 8 fold: 400 + 300 + 200
		expect(other.total).toBe(900)
		expect(data.months[5].values[OTHER_SERIES_ID]).toBe(900)
		expect(data.months[5].values.c6).toBeUndefined()
		expect(data.max).toBe(1000)
	})

	it("doesn't fold when exactly at the limit", () => {
		const cats = Array.from({ length: MAX_SERIES }, (_, i) => cat(`c${i}`, `Cat ${i}`))
		const data = monthlyExpensesByCategory(api(cats, cats.map((c) => ({ month: 6, categoryId: c.id, total: 10 }))), 2026)
		expect(data.series.map((s) => s.id)).not.toContain(OTHER_SERIES_ID)
	})
})

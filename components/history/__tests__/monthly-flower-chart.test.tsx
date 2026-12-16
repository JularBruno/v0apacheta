import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import MonthlyFlowerChart from "@/components/history/monthly-flower-chart"
import { getMonthlyExpenses } from "@/lib/actions/movements"

const COMIDA = { id: "c1", name: "Comida", color: "bg-orange-500", icon: "Utensils", deletedAt: null }
const HOGAR = { id: "c2", name: "Hogar", color: "bg-purple-500", icon: "Home", deletedAt: null }

// January: Comida 1000 + Hogar 4000; March: Comida 3000 (months are 1-based from the API)
const YEAR_2025 = {
	year: 2025,
	categories: [COMIDA, HOGAR],
	months: [
		{ month: 1, categoryId: "c1", total: 1000 },
		{ month: 1, categoryId: "c2", total: 4000 },
		{ month: 3, categoryId: "c1", total: 3000 },
	],
}

jest.mock("@/lib/actions/movements", () => ({ getMonthlyExpenses: jest.fn() }))
const fetchMonthly = getMonthlyExpenses as jest.Mock

function renderChart(initialYear = 2025) {
	const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
	render(
		<QueryClientProvider client={queryClient}>
			<MonthlyFlowerChart initialYear={initialYear} />
		</QueryClientProvider>,
	)
}

const legendButton = (name: string) => screen.getAllByRole("button").find((b) => within(b).queryByText(name))!
/** the legend row for a category: [name, value, %] */
const legendRow = (name: string) => Array.from(legendButton(name).querySelectorAll(":scope > span")).map((s) => s.textContent?.trim())
const monthSlice = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}:`) })
/** a finger, not a mouse: touch has no hover, only the tap */
const tap = (el: Element) => {
	fireEvent.pointerEnter(el, { pointerType: "touch" })
	fireEvent.click(el)
}
const activeMonth = () => document.querySelector("path[data-active-month]")?.getAttribute("data-active-month") ?? null

beforeEach(() => fetchMonthly.mockReset())

describe("MonthlyFlowerChart", () => {
	it("asks the API for the year and shows its total and busiest month", async () => {
		fetchMonthly.mockResolvedValue(YEAR_2025)
		renderChart()

		expect(await screen.findByText("Total 2025")).toBeInTheDocument()
		expect(fetchMonthly).toHaveBeenCalledWith(2025)
		expect(screen.getByText(/^\$\s?8\.000$/)).toBeInTheDocument()
		expect(screen.getByText(/Mes con más gasto: Enero · \$\s?5\.000/)).toBeInTheDocument()
	})

	it("draws one wedge per month and category, area by amount", async () => {
		fetchMonthly.mockResolvedValue(YEAR_2025)
		renderChart()
		await screen.findByText("Total 2025")

		expect(document.querySelectorAll("path[data-series]")).toHaveLength(3)
		// January draws Hogar (bigger) before Comida, so Comida stays visible on top
		const january = Array.from(document.querySelectorAll('path[data-month="0"]')).map((p) => p.getAttribute("data-series"))
		expect(january).toEqual(["c2", "c1"])
		// Hogar's 4000 is the max: it reaches the full radius (118 from the centre at 150,150)
		expect(document.querySelector('path[data-month="0"][data-series="c2"]')!.getAttribute("d")).toContain("L150 32")
	})

	it("hovering a month with the mouse switches the readout and the legend to that month", async () => {
		fetchMonthly.mockResolvedValue(YEAR_2025)
		const user = userEvent.setup()
		renderChart()
		await screen.findByText("Total 2025")

		expect(legendRow("Comida")).toEqual(["Comida", expect.stringMatching(/4\.000/), "50%"])

		await user.hover(monthSlice("Enero"))
		expect(screen.getByText("Enero 2025")).toBeInTheDocument()
		expect(screen.getByText("63% del año")).toBeInTheDocument()
		expect(legendRow("Comida")).toEqual(["Comida", expect.stringMatching(/1\.000/), "20%"])
		expect(legendRow("Hogar")).toEqual(["Hogar", expect.stringMatching(/4\.000/), "80%"])

		await user.unhover(monthSlice("Enero"))
		expect(screen.getByText("Total 2025")).toBeInTheDocument()
	})

	it("on a phone, tapping a month makes it the active one, and tapping it again lets go", async () => {
		fetchMonthly.mockResolvedValue(YEAR_2025)
		renderChart()
		await screen.findByText("Total 2025")

		tap(monthSlice("Enero"))
		expect(screen.getByText("Enero 2025")).toBeInTheDocument()
		expect(activeMonth()).toBe("0")
		expect(monthSlice("Enero")).toHaveAttribute("aria-pressed", "true")

		tap(monthSlice("Marzo"))
		expect(screen.getByText("Marzo 2025")).toBeInTheDocument()
		expect(activeMonth()).toBe("2")
		expect(monthSlice("Enero")).toHaveAttribute("aria-pressed", "false")

		tap(monthSlice("Marzo"))
		expect(screen.getByText("Total 2025")).toBeInTheDocument()
		expect(activeMonth()).toBeNull()
	})

	it("on a phone, tapping a category shows it and lets go of the month", async () => {
		fetchMonthly.mockResolvedValue(YEAR_2025)
		renderChart()
		await screen.findByText("Total 2025")

		tap(monthSlice("Enero"))
		tap(legendButton("Comida"))
		expect(screen.getByText("Comida en 2025")).toBeInTheDocument()
		expect(screen.getByText(/Su mes más alto: Marzo · \$\s?3\.000/)).toBeInTheDocument()
		expect(activeMonth()).toBeNull()
	})

	it("a month can be reached and pinned from the keyboard", async () => {
		fetchMonthly.mockResolvedValue(YEAR_2025)
		renderChart()
		await screen.findByText("Total 2025")

		fireEvent.keyDown(monthSlice("Marzo"), { key: "Enter" })
		expect(screen.getByText("Marzo 2025")).toBeInTheDocument()
	})

	it("has a table with every month", async () => {
		fetchMonthly.mockResolvedValue(YEAR_2025)
		renderChart()
		await screen.findByText("Total 2025")

		const table = screen.getByRole("table")
		const march = within(table).getByRole("row", { name: /Marzo/ })
		expect(within(march).getAllByRole("cell").map((c) => c.textContent)).toEqual([
			expect.stringMatching(/3\.000/), // Comida (Comida and Hogar tie at 4000 a year; Comida came first)
			"—",
			expect.stringMatching(/3\.000/),
		])
	})

	it("steps between years and can't go past this one", async () => {
		const thisYear = new Date().getFullYear()
		fetchMonthly.mockImplementation(async (year: number) => ({ year, categories: [], months: [] }))
		const user = userEvent.setup()
		renderChart(thisYear)

		expect(await screen.findByText(`No hay gastos en ${thisYear}`)).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Año siguiente" })).toBeDisabled()

		await user.click(screen.getByRole("button", { name: "Año anterior" }))
		await waitFor(() => expect(fetchMonthly).toHaveBeenLastCalledWith(thisYear - 1))
		expect(await screen.findByText(`No hay gastos en ${thisYear - 1}`)).toBeInTheDocument()
	})
})

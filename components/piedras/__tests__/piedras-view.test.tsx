// @jest-environment jsdom
import { createRef } from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { TxType } from "@/lib/schemas/definitions"
import type { CloseBudgetMonthResult } from "@/lib/schemas/budget-month"

import type { PiedrasCategory } from "../piedras-mappers"
import type { Plan } from "../piedras-model"
import { PiedrasView, type PiedrasHandle, type PiedrasViewProps } from "../piedras-view"

// jsdom has no Web Animations API: stones land at once, so these tests walk the same flow as
// the browser, just without the time in the air.

const cat = (id: string, name: string, type: TxType, extra: Partial<PiedrasCategory> = {}): PiedrasCategory => ({
	id, name, icon: "Utensils", type, tint: null, group: null, budget: 0, spent: 0, ...extra,
})
const CATS = [
	cat("sueldo", "Sueldo", TxType.INCOME),
	cat("changas", "Changas", TxType.INCOME),
	cat("alquiler", "Alquiler", TxType.EXPENSE, { icon: "Building2" }),
	cat("super", "Súper", TxType.EXPENSE, { icon: "ShoppingCart", tint: "#22c55e" }),
	cat("salidas", "Salidas", TxType.EXPENSE, { icon: "Music" }),
]
const plan = (extra: Partial<Plan> = {}): Plan => ({
	stoneValue: 15000,
	incomes: [{ categoryId: "sueldo", amount: 1200000 }, { categoryId: "changas", amount: 300000 }],
	piles: [
		{ categoryId: "alquiler", group: "fixed", stones: 0 },
		{ categoryId: "super", group: "flexible", stones: 0 },
		{ categoryId: "salidas", group: "flexible", stones: 0 },
	],
	reserveStones: 0,
	carriedAmount: 0,
	...extra,
})

function setup(props: Partial<PiedrasViewProps> = {}) {
	const user = userEvent.setup()
	const onChange = jest.fn()
	const ref = createRef<PiedrasHandle>()
	render(
		<PiedrasView month="2026-12" mode="setup" categories={CATS} spent={{}} initialPlan={plan()} onChange={onChange} ref={ref} {...props} />,
	)
	return { user, onChange, ref }
}
const lastPlan = (onChange: jest.Mock): Plan => onChange.mock.calls.at(-1)[0]

beforeEach(() => localStorage.clear())

describe("setting up the month", () => {
	it("goes in numbered parts: each says where it is, and the main button where it goes", async () => {
		const { user } = setup()
		expect(screen.getByText("Paso 1 de 3 · Lo que entra")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Paso 1: Lo que entra (estás acá)" })).toHaveAttribute("aria-current", "step")

		await user.click(screen.getByRole("button", { name: "Repartir 100 piedras → Lo que no se negocia" }))
		expect(screen.getByText("Paso 2 de 3 · Lo que no se negocia")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Seguir: El resto →" }))
		expect(screen.getByText("Paso 3 de 3 · El resto")).toBeInTheDocument()

		// a part that's done takes you back
		await user.click(screen.getByRole("button", { name: "Paso 1: Lo que entra (listo, tocá para volver)" }))
		expect(screen.getByText("Paso 1 de 3 · Lo que entra")).toBeInTheDocument()
	})

	it("what comes in gives the stones; the stone value is typed, with no suggestions", async () => {
		const { user, onChange } = setup()
		expect(screen.getByRole("heading", { name: "¿Qué entra este mes?" })).toBeInTheDocument()
		expect(screen.getByText("piedras de $15.000")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: /^Repartir 100 piedras/ })).toBeEnabled()
		expect(screen.queryByRole("button", { name: /^\$20\.000/ })).not.toBeInTheDocument()
		expect(screen.getByText("Con $15.000 por piedra, son 100 piedras.")).toBeInTheDocument()

		const value = screen.getByRole("textbox", { name: "Valor de una piedra" })
		await user.clear(value)
		await user.type(value, "20000")
		// nothing moves while typing
		expect(screen.getByRole("button", { name: /^Repartir 100 piedras/ })).toBeInTheDocument()
		expect(screen.getByText("Con $20.000 por piedra, son 75 piedras.")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Usar $20.000" }))
		expect(screen.getByRole("button", { name: /^Repartir 75 piedras/ })).toBeInTheDocument()
		expect(lastPlan(onChange).stoneValue).toBe(20000)

		const changas = screen.getByRole("textbox", { name: "Cuánto entra por Changas" })
		await user.clear(changas)
		await user.type(changas, "330000")
		expect(changas).toHaveValue("330.000")
		expect(lastPlan(onChange).incomes).toContainEqual({ categoryId: "changas", amount: 330000 })
	})

	it("each group gets its stones from the loose pile, one tap at a time", async () => {
		const { user, onChange } = setup()
		await user.click(screen.getByRole("button", { name: /^Repartir 100 piedras/ }))
		expect(screen.getByRole("heading", { name: "Lo que no se negocia" })).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Sumar una piedra a Alquiler" }))
		await user.click(screen.getByRole("button", { name: /^Alquiler: 1 piedra/ }))
		expect(screen.getByRole("button", { name: /^Alquiler: 2 piedras/ })).toBeInTheDocument()
		expect(screen.getByText("98")).toBeInTheDocument() // the loose pile
		await user.click(screen.getByRole("button", { name: "Sacar una piedra de Alquiler" }))
		expect(lastPlan(onChange).piles[0].stones).toBe(1)
	})

	it("copies last month into a group's rows", async () => {
		const { user, onChange } = setup({ reference: { from: "previous", amounts: { super: 22 * 15000, salidas: 8 * 15000, reserve: 15 * 15000 } } })
		await user.click(screen.getByRole("button", { name: /^Repartir 100 piedras/ }))
		await user.click(screen.getByRole("button", { name: "Seguir: El resto →" }))
		await user.click(screen.getByRole("button", { name: "Copiar noviembre en estas pilas" }))

		const p = lastPlan(onChange)
		expect(p.piles.map((x) => x.stones)).toEqual([0, 22, 8])
		expect(p.reserveStones).toBe(15)
		expect(screen.getByText("Copiamos noviembre. Cambiá lo que quieras.")).toBeInTheDocument()
	})

	it("'Sumar a Lo que no se negocia' moves a category from the other group, or asks for a new one", async () => {
		const onCreateCategory = jest.fn()
		const { user, onChange, ref } = setup({ onCreateCategory })
		await user.click(screen.getByRole("button", { name: /^Repartir 100 piedras/ }))
		await user.click(screen.getByRole("button", { name: "Sumar a Lo que no se negocia" }))

		const sheet = screen.getByRole("dialog", { name: "Sumar a Lo que no se negocia" })
		await user.click(within(sheet).getByRole("button", { name: "Pasar Súper a Lo que no se negocia" }))
		expect(lastPlan(onChange).piles.find((p) => p.categoryId === "super")?.group).toBe("fixed")
		expect(screen.getByRole("button", { name: /^Súper: vacía/ })).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Sumar a Lo que no se negocia" }))
		await user.click(screen.getByRole("button", { name: "Crear una categoría nueva" }))
		expect(onCreateCategory).toHaveBeenCalledWith(TxType.EXPENSE, "fixed")
		ref.current?.joined("gimnasio", "fixed")
		await waitFor(() => expect(lastPlan(onChange).piles.at(-1)).toEqual({ categoryId: "gimnasio", group: "fixed", stones: 0 }))
	})

	it("'Distribución' is there while setting up too: the month in pesos, with what comes in first", async () => {
		const onVista = jest.fn()
		const onStart = jest.fn()
		const { user, onChange } = setup({ vista: "numeros", onVista, onStart })
		expect(screen.getByRole("button", { name: "Distribución" })).toHaveAttribute("aria-pressed", "true")
		expect(screen.getByRole("heading", { name: "Distribución de diciembre" })).toBeInTheDocument()
		// no steps here: it's all on one page
		expect(screen.queryByRole("navigation", { name: "Pasos para armar el mes" })).not.toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Darle una piedra a Alquiler" }))
		expect(lastPlan(onChange).piles[0].stones).toBe(1)
		await user.click(screen.getByRole("button", { name: "Empezar con 99 sueltas" }))
		expect(onStart).toHaveBeenCalled()
		await user.click(screen.getByRole("button", { name: "Piedras" }))
		expect(onVista).toHaveBeenCalledWith("piedras")
	})

	it("says when the loose stones run out, and starts the month with the plan", async () => {
		const onStart = jest.fn()
		const { user } = setup({ initialPlan: plan({ incomes: [{ categoryId: "sueldo", amount: 30000 }] }), onStart })
		await user.click(screen.getByRole("button", { name: /^Repartir 2 piedras/ }))
		await user.click(screen.getByRole("button", { name: "Seguir: El resto →" }))
		const pile = screen.getByRole("button", { name: /^Súper: vacía/ })
		await user.click(pile)
		await user.click(screen.getByRole("button", { name: /^Súper: 1 piedra/ }))
		await user.click(screen.getByRole("button", { name: /^Súper: 2 piedras/ }))
		expect(screen.getByText("No quedan piedras sueltas. Sacá alguna con el − de otra pila.")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Empezar diciembre" }))
		expect(onStart.mock.calls[0][0].piles.find((p: { categoryId: string }) => p.categoryId === "super").stones).toBe(2)
	})
})

describe("the month", () => {
	const running = plan({
		piles: [
			{ categoryId: "alquiler", group: "fixed", stones: 30 },
			{ categoryId: "super", group: "flexible", stones: 20 },
			{ categoryId: "salidas", group: "flexible", stones: 8 },
		],
		reserveStones: 10,
	})

	it("a pile spent past its stones asks, and the loose ones can cover it", async () => {
		const { user, onChange } = setup({ mode: "month", initialPlan: running, spent: { salidas: 150000, super: 30000 } })
		expect(screen.getByText("Salidas pidió 2 piedras más ($30.000). Tocá una pila que brilla para pasárselas.")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Pasar 2 de las sueltas" }))
		expect(lastPlan(onChange).piles.find((p) => p.categoryId === "salidas")?.stones).toBe(10)
		expect(screen.getByText("Listo: pasaste 2 piedras de las sueltas a Salidas.")).toBeInTheDocument()
	})

	it("the Reserva is a plan until its money moves: it offers the transfer of what's missing", async () => {
		const onApartarReserva = jest.fn()
		const { user } = setup({ mode: "month", initialPlan: running, reserveMoved: 50000, onApartarReserva })
		expect(screen.getByText("10 en plan")).toBeInTheDocument()
		// 10 stones of $15.000, $50.000 already moved by hand
		await user.click(screen.getByRole("button", { name: "Apartar $100.000: pasarlos de tu saldo a tu reserva con una transferencia" }))
		expect(onApartarReserva).toHaveBeenCalledTimes(1)
	})

	it("once the money is in the reserve, its stones are apartadas and nothing is offered", () => {
		setup({ mode: "month", initialPlan: running, reserveMoved: 150000, onApartarReserva: jest.fn() })
		expect(screen.getByText("10 apartadas")).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: /^Apartar \$/ })).not.toBeInTheDocument()
	})

	it("a glowing pile gives its stones when tapped", async () => {
		const full = { ...running, incomes: [{ categoryId: "sueldo", amount: 1020000 }] } // nothing loose
		const { user, onChange } = setup({ mode: "month", initialPlan: full, spent: { salidas: 150000 } })
		await user.click(screen.getByRole("button", { name: /^Súper: 20 de 20. Tocá para pasar 2 piedras a Salidas/ }))
		expect(lastPlan(onChange).piles.map((p) => p.stones)).toEqual([30, 18, 10])
	})

	it("'Dejarlo así' quiets the pile when nobody has enough", async () => {
		const tight = { ...running, incomes: [{ categoryId: "sueldo", amount: 1020000 }], reserveStones: 0, piles: [{ categoryId: "alquiler", group: "fixed" as const, stones: 68 }, { categoryId: "salidas", group: "flexible" as const, stones: 0 }] }
		const { user } = setup({ mode: "month", initialPlan: tight, spent: { salidas: 15000 } })
		await user.click(screen.getByRole("button", { name: "Dejarlo así por ahora" }))
		expect(screen.queryByText(/pidió/)).not.toBeInTheDocument()
	})

	it("'Distribución' shows the same piles in pesos, a stone per + or −", async () => {
		const onVista = jest.fn()
		const { user, onChange } = setup({ mode: "month", initialPlan: running, spent: { super: 180000 }, vista: "numeros", onVista })
		expect(screen.getByRole("heading", { name: "Distribución de diciembre" })).toBeInTheDocument()
		expect(screen.getByText("$180.000 de $300.000")).toBeInTheDocument()
		// what's left counts the loose stones too: 450.000 + 120.000 + 120.000 in piles + 32 loose
		expect(screen.getByText("$1.170.000")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Darle una piedra a Súper" }))
		expect(lastPlan(onChange).piles[1].stones).toBe(21)
		await user.click(screen.getByRole("button", { name: "Piedras" }))
		expect(onVista).toHaveBeenCalledWith("piedras")
	})

	it("'Distribución' lists what comes in first, then the piles", () => {
		setup({ mode: "month", initialPlan: running, vista: "numeros" })
		const incomes = screen.getByText("Lo que entra")
		const fixed = screen.getAllByText("Lo que no se negocia").at(-1)!
		expect(incomes.compareDocumentPosition(fixed) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		// every income category, typed or not
		expect(screen.getByRole("textbox", { name: "Cuánto entra por Changas" })).toHaveValue("300.000")
	})

	it("tapping '¿Cuánto vale una piedra?' changes what a stone is worth: the piles keep their money", async () => {
		const { user, onChange } = setup({ mode: "month", initialPlan: running })
		await user.click(screen.getByRole("button", { name: /^¿Cuánto vale una piedra\? \$15\.000\. Cambiar/ }))
		const dialog = screen.getByRole("dialog", { name: "¿Cuánto vale una piedra?" })
		const value = within(dialog).getByRole("textbox", { name: "Valor de una piedra" })
		expect(value).toHaveValue("15.000")
		await user.clear(value)
		await user.type(value, "10000{Enter}")
		const p = lastPlan(onChange)
		expect(p.stoneValue).toBe(10000)
		// $450.000 for rent is 45 stones now; same money
		expect(p.piles.find((x) => x.categoryId === "alquiler")?.stones).toBe(45)
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
		expect(screen.getByText("Listo: ahora cada piedra vale $10.000. Tus pilas guardan la misma plata.", { selector: "p" })).toBeInTheDocument()
	})

	it("any amount can be a stone, from $1.000 up", async () => {
		const { user, onChange } = setup({ mode: "month", initialPlan: running })
		await user.click(screen.getByRole("button", { name: /^¿Cuánto vale una piedra\?/ }))
		const other = screen.getByRole("textbox", { name: "Valor de una piedra" })
		await user.clear(other)
		await user.type(other, "500")
		expect(screen.getByText("Una piedra vale al menos $1.000.")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Usar este valor" })).toBeDisabled()
		await user.clear(other)
		await user.type(other, "12000")
		await user.click(screen.getByRole("button", { name: "Usar $12.000" }))
		expect(lastPlan(onChange).stoneValue).toBe(12000)
	})

	it("next to the title, all the month's stones: how many are left of the total", () => {
		setup({ mode: "month", initialPlan: running, spent: { super: 30000 } })
		const total = (text: string) => screen.getByText((_, el) => el?.tagName === "P" && el.textContent === text)
		// 100 stones, 10 in the reserve; Súper used 2
		expect(total("Te quedan 88 de 90 piedras y 10 en la reserva")).toBeInTheDocument()
	})

	it("shows what was spent so far: the month's total, and each pile's under what it has left", () => {
		setup({ mode: "month", initialPlan: running, spent: { super: 30000, salidas: 7000 } })
		expect(screen.getByText("Gastado hasta ahora: $37.000")).toBeInTheDocument()
		// Súper: 20 stones, 2 used → 18 left
		expect(screen.getByText("queda $270.000")).toBeInTheDocument()
		expect(screen.getByText("gastado $30.000")).toBeInTheDocument()
		// Salidas: $7.000 is less than half a stone, so all 8 are whole
		expect(screen.getByText("queda $120.000")).toBeInTheDocument()
		expect(screen.getByText("gastado $7.000")).toBeInTheDocument()
		expect(screen.getByText("gastado $0")).toBeInTheDocument() // Alquiler
	})

	it("a stone goes once more than half of it is spent", () => {
		const { unmount } = render(<PiedrasView month="2026-12" mode="month" categories={CATS} spent={{ super: 7500 }} initialPlan={running} />)
		const total = (text: string) => screen.queryByText((_, el) => el?.tagName === "P" && el.textContent === text)
		expect(total("Te quedan 90 de 90 piedras y 10 en la reserva")).toBeInTheDocument()
		unmount()
		render(<PiedrasView month="2026-12" mode="month" categories={CATS} spent={{ super: 7501 }} initialPlan={running} />)
		expect(total("Te quedan 89 de 90 piedras y 10 en la reserva")).toBeInTheDocument()
	})

	it("offers the close on the month's last day", async () => {
		const onStartClose = jest.fn()
		const { user } = setup({ mode: "month", initialPlan: running, canClose: true, onStartClose })
		await user.click(screen.getByRole("button", { name: "Cerrar diciembre" }))
		expect(onStartClose).toHaveBeenCalled()
	})
})

describe("the previous version", () => {
	const running = plan({
		piles: [
			{ categoryId: "alquiler", group: "fixed", stones: 30 },
			{ categoryId: "super", group: "flexible", stones: 20 },
			{ categoryId: "salidas", group: "flexible", stones: 8 },
		],
		reserveStones: 10,
	})

	it("is one tap away from the header", async () => {
		const onVista = jest.fn()
		const { user } = setup({ mode: "month", initialPlan: running, onVista })
		await user.click(screen.getByRole("button", { name: "Versión anterior" }))
		expect(onVista).toHaveBeenCalledWith("anterior")
	})

	it("shows the page as it was; a budget typed there goes to its pile in whole stones", async () => {
		const onVista = jest.fn()
		const { user, onChange } = setup({ mode: "month", initialPlan: running, vista: "anterior", onVista, spent: { super: 30000 }, chart: <p>el gráfico</p> })
		expect(screen.getByText("Presupuesto personal diciembre")).toBeInTheDocument()
		expect(screen.getByText("el gráfico")).toBeInTheDocument()
		expect(document.getElementById("super")).toHaveValue("300.000")

		await user.clear(document.getElementById("super") as HTMLInputElement)
		await user.type(document.getElementById("super") as HTMLInputElement, "317000")
		await user.tab()
		expect(lastPlan(onChange).piles.find((p) => p.categoryId === "super")?.stones).toBe(21)
		expect(document.getElementById("super")).toHaveValue("315.000")

		// an income stays as typed
		await user.clear(document.getElementById("changas") as HTMLInputElement)
		await user.type(document.getElementById("changas") as HTMLInputElement, "310500")
		await user.tab()
		expect(lastPlan(onChange).incomes.find((i) => i.categoryId === "changas")?.amount).toBe(310500)

		await user.click(screen.getByRole("button", { name: "Volver a las piedras" }))
		expect(onVista).toHaveBeenCalledWith("piedras")
	})

	it("the close and a closed month don't offer it", () => {
		setup({ mode: "closed", initialPlan: running, vista: "anterior" })
		expect(screen.queryByText("Presupuesto personal diciembre")).not.toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Versión anterior" })).not.toBeInTheDocument()
	})
})

describe("the close", () => {
	const running = plan({
		piles: [
			{ categoryId: "alquiler", group: "fixed", stones: 30 },
			{ categoryId: "super", group: "flexible", stones: 20 },
		],
		reserveStones: 10,
	})
	const result = (extra: Partial<CloseBudgetMonthResult> = {}): CloseBudgetMonthResult => ({
		plan: { reserveFinancialElementId: "mp" } as CloseBudgetMonthResult["plan"],
		transfer: { transferGroupId: "t", amount: 1320000 },
		next: null,
		...extra,
	})
	const closeSetup = (props: Partial<PiedrasViewProps> = {}) =>
		setup({ mode: "close", initialPlan: running, spent: { alquiler: 450000, super: 180000 }, assets: [{ id: "mp", name: "Mercado Pago" }], defaultAssetId: "mp", ...props })

	it("gathers what's left and sends it, with the reserve, to an asset for real", async () => {
		const onClose = jest.fn(async () => result())
		const { user } = closeSetup({ onClose })
		// 100 - 10 reserve - 30 - 12 spent = 48 left
		expect(screen.getByText("Sobraron 48 piedras ($720.000). Juntalas para decidir qué hacer.")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Juntar lo que sobró" }))
		await user.click(screen.getByRole("button", { name: "A la reserva" }))

		const sheet = await screen.findByRole("dialog", { name: "Apartá la reserva de verdad" })
		expect(within(sheet).getByText("58 piedras de reserva")).toBeInTheDocument()
		await user.click(within(sheet).getByRole("button", { name: "Una piedra menos" }))
		await user.click(within(sheet).getByRole("button", { name: "Pasar $855.000" }))

		expect(onClose).toHaveBeenCalledWith({ to: "reserve", transferStones: 57, reserveFinancialElementId: "mp" })
		expect(await screen.findByText("Pasaste $1.320.000 de tu saldo a Mercado Pago. Lo ves en Patrimonio.")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Armar enero" })).toBeInTheDocument()
	})

	it("'Ya la aparté' closes without moving money", async () => {
		const onClose = jest.fn(async () => result({ transfer: null }))
		const { user } = closeSetup({ onClose })
		await user.click(screen.getByRole("button", { name: "Juntar lo que sobró" }))
		await user.click(screen.getByRole("button", { name: "A la reserva" }))
		await user.click(await screen.findByRole("button", { name: "Ya la aparté" }))
		expect(onClose).toHaveBeenCalledWith({ to: "reserve", transferStones: 0 })
		expect(await screen.findByText("Anotado: tus 58 piedras de reserva ya estaban apartadas.")).toBeInTheDocument()
	})

	it("if the API says fewer stones can move, the sheet says how many and keeps the choice", async () => {
		const onClose = jest.fn(async () => {
			throw Object.assign(new Error("Only 40 stones can go to the reserve"), { status: 400 })
		})
		const { user } = closeSetup({ onClose })
		await user.click(screen.getByRole("button", { name: "Juntar lo que sobró" }))
		await user.click(screen.getByRole("button", { name: "A la reserva" }))
		await user.click(await screen.findByRole("button", { name: "Pasar $870.000" }))
		expect(await screen.findByText("Se pueden pasar hasta 40 piedras: el resto ya salió del saldo este mes.")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Pasar $600.000" })).toBeInTheDocument()
	})

	it("to next month: the reserve's own stones still go to their asset, the rest carries over", async () => {
		const onClose = jest.fn(async () => result({ transfer: null, next: { carriedAmount: 720000 } as CloseBudgetMonthResult["next"] }))
		const { user } = closeSetup({ onClose })
		await user.click(screen.getByRole("button", { name: "Juntar lo que sobró" }))
		await user.click(screen.getByRole("button", { name: "A enero" }))
		const sheet = await screen.findByRole("dialog", { name: "Apartá la reserva de verdad" })
		expect(within(sheet).getByText("10 piedras de reserva")).toBeInTheDocument()
		await user.click(within(sheet).getByRole("button", { name: "Ya la aparté" }))
		expect(onClose).toHaveBeenCalledWith({ to: "next", transferStones: 0 })
		expect(await screen.findByText("Enero arranca con 48 piedras de más.")).toBeInTheDocument()
	})

	it("a new asset is created before the money moves", async () => {
		const onClose = jest.fn(async () => result())
		const onCreateAsset = jest.fn(async () => "nuevo")
		const { user } = closeSetup({ onClose, onCreateAsset, assets: [], defaultAssetId: null })
		await user.click(screen.getByRole("button", { name: "Juntar lo que sobró" }))
		await user.click(screen.getByRole("button", { name: "A la reserva" }))
		expect(await screen.findByRole("radio", { name: /Crear «Mi reserva»/ })).toHaveAttribute("aria-checked", "true")
		await user.click(screen.getByRole("button", { name: "Pasar $870.000" }))
		expect(onCreateAsset).toHaveBeenCalled()
		expect(onClose).toHaveBeenCalledWith({ to: "reserve", transferStones: 58, reserveFinancialElementId: "nuevo" })
	})

	it("last month's close can wait", async () => {
		const onLater = jest.fn()
		const { user } = closeSetup({ onLater })
		await user.click(screen.getByRole("button", { name: "Después" }))
		expect(onLater).toHaveBeenCalled()
	})
})

describe("with room for two columns (desktop)", () => {
	const realObserver = global.ResizeObserver
	beforeEach(() => {
		// the host measures 1100 px wide
		global.ResizeObserver = class {
			constructor(private cb: ResizeObserverCallback) {}
			observe() { this.cb([{ contentRect: { width: 1100 } } as ResizeObserverEntry], this as unknown as ResizeObserver) }
			unobserve() {}
			disconnect() {}
		} as unknown as typeof ResizeObserver
	})
	afterEach(() => {
		global.ResizeObserver = realObserver
	})

	const running = plan({ piles: [{ categoryId: "alquiler", group: "fixed", stones: 30 }, { categoryId: "super", group: "flexible", stones: 20 }], reserveStones: 10 })

	it("shows the piles and 'Distribución' side by side, without the tabs, with the page's cards below", () => {
		setup({ mode: "month", initialPlan: running, spent: { super: 60000 }, chart: <p>el gráfico</p> })
		expect(screen.getByRole("heading", { name: "Tus pilas de diciembre" })).toBeInTheDocument()
		expect(screen.getByRole("heading", { name: "Distribución de diciembre" })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Distribución" })).not.toBeInTheDocument()
		expect(screen.getByText("$60.000 de $300.000")).toBeInTheDocument()
		expect(screen.getByText("el gráfico")).toBeInTheDocument()
	})

	it("the setup keeps its steps on the left, with the numbers beside it", () => {
		setup()
		expect(screen.getByRole("navigation", { name: "Pasos para armar el mes" })).toBeInTheDocument()
		expect(screen.getByRole("heading", { name: "¿Qué entra este mes?" })).toBeInTheDocument()
		expect(screen.getByRole("heading", { name: "Distribución de diciembre" })).toBeInTheDocument()
	})

	it("the close stays one column", () => {
		setup({ mode: "close", initialPlan: running, spent: {} })
		expect(screen.queryByRole("heading", { name: "Distribución de diciembre" })).not.toBeInTheDocument()
	})
})

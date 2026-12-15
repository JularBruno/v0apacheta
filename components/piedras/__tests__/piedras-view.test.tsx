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
	it("what comes in gives the stones; the stone value offers three round values", async () => {
		const { user, onChange } = setup()
		expect(screen.getByRole("heading", { name: "¿Qué entra este mes?" })).toBeInTheDocument()
		expect(screen.getByText("piedras de $15.000")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Repartir 100 piedras" })).toBeEnabled()

		await user.click(screen.getByRole("button", { name: /^\$20\.000/ }))
		expect(screen.getByRole("button", { name: "Repartir 75 piedras" })).toBeInTheDocument()
		expect(lastPlan(onChange).stoneValue).toBe(20000)

		const changas = screen.getByRole("textbox", { name: "Cuánto entra por Changas" })
		await user.clear(changas)
		await user.type(changas, "330000")
		expect(changas).toHaveValue("330.000")
		expect(lastPlan(onChange).incomes).toContainEqual({ categoryId: "changas", amount: 330000 })
	})

	it("each group gets its stones from the loose pile, one tap at a time", async () => {
		const { user, onChange } = setup()
		await user.click(screen.getByRole("button", { name: "Repartir 100 piedras" }))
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
		await user.click(screen.getByRole("button", { name: "Repartir 100 piedras" }))
		await user.click(screen.getByRole("button", { name: "Seguir" }))
		await user.click(screen.getByRole("button", { name: "Copiar noviembre en estas pilas" }))

		const p = lastPlan(onChange)
		expect(p.piles.map((x) => x.stones)).toEqual([0, 22, 8])
		expect(p.reserveStones).toBe(15)
		expect(screen.getByText("Copiamos noviembre. Cambiá lo que quieras.")).toBeInTheDocument()
	})

	it("'Sumar a Lo que no se negocia' moves a category from the other group, or asks for a new one", async () => {
		const onCreateCategory = jest.fn()
		const { user, onChange, ref } = setup({ onCreateCategory })
		await user.click(screen.getByRole("button", { name: "Repartir 100 piedras" }))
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

	it("says when the loose stones run out, and starts the month with the plan", async () => {
		const onStart = jest.fn()
		const { user } = setup({ initialPlan: plan({ incomes: [{ categoryId: "sueldo", amount: 30000 }] }), onStart })
		await user.click(screen.getByRole("button", { name: "Repartir 2 piedras" }))
		await user.click(screen.getByRole("button", { name: "Seguir" }))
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

	it("'En números' shows the same piles in pesos, a stone per + or −", async () => {
		const onVista = jest.fn()
		const { user, onChange } = setup({ mode: "month", initialPlan: running, spent: { super: 180000 }, vista: "numeros", onVista })
		expect(screen.getByRole("heading", { name: "Diciembre en números" })).toBeInTheDocument()
		expect(screen.getByText("$180.000 de $300.000")).toBeInTheDocument()
		// what's left counts the loose stones too: 450.000 + 120.000 + 120.000 in piles + 32 loose
		expect(screen.getByText("$1.170.000")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Darle una piedra a Súper" }))
		expect(lastPlan(onChange).piles[1].stones).toBe(21)
		await user.click(screen.getByRole("button", { name: "Piedras" }))
		expect(onVista).toHaveBeenCalledWith("piedras")
	})

	it("offers the close on the month's last day", async () => {
		const onStartClose = jest.fn()
		const { user } = setup({ mode: "month", initialPlan: running, canClose: true, onStartClose })
		await user.click(screen.getByRole("button", { name: "Cerrar diciembre" }))
		expect(onStartClose).toHaveBeenCalled()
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

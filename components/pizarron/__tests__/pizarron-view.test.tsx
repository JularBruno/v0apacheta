// @jest-environment jsdom
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import type { MochilaCategory, MochilaEntry, MochilaTag } from "@/components/mochila/mochila-model"
import { TxType } from "@/lib/schemas/definitions"

import { PizarronView, type Slip } from "../pizarron-view"
import { boardTitle, toSlips } from "../slips"

const D = (day: number, hh: number, mm: number) => new Date(2026, 10, day, hh, mm)

const CATS: MochilaCategory[] = [
	{ id: "ocio", name: "Ocio", icon: "Coffee", type: TxType.EXPENSE, budget: 0, spent: 0 },
	{ id: "com", name: "Comestibles", icon: "Utensils", type: TxType.EXPENSE, budget: 100000, spent: 20000 },
	{ id: "ent", name: "Entretenimiento", icon: "Gamepad2", type: TxType.EXPENSE, budget: 0, spent: 0 },
	{ id: "trab", name: "Trabajo", icon: "Briefcase", type: TxType.INCOME, budget: 0, spent: 0 },
]
const TAGS: MochilaTag[] = [
	{ id: "t-cafe", name: "Café", categoryId: "ocio", amount: 2500, updatedAt: "2026-11-29T10:00:00Z" },
	{ id: "t-super", name: "Súper", categoryId: "com", amount: 18000, updatedAt: "2026-11-28T10:00:00Z" },
]
const SLIPS: Slip[] = [
	{ id: 0, titulo: "MERPAGO*CAFEMARTINEZ", comercio: "Café Martínez", amount: 3200, type: TxType.EXPENSE, date: D(18, 8, 12), lugar: "Nueva Córdoba, Córdoba", lat: -31.425, lng: -64.187 },
	{ id: 1, titulo: "NETFLIX.COM", comercio: "Netflix", amount: 8999, type: TxType.EXPENSE, date: D(19, 10, 0) },
	{ id: 2, titulo: "MERPAGO*CAFEMARTINEZ", comercio: "Café Martínez", amount: 3500, type: TxType.EXPENSE, date: D(21, 8, 5), lat: -31.425, lng: -64.187 },
	{ id: 3, titulo: "PAGO TARJETA VISA", amount: 210000, type: TxType.EXPENSE, date: D(25, 15, 0), flag: "card" },
]

function setup(slips: Slip[] = SLIPS) {
	let n = 0
	const onSave = jest.fn(async (_e: MochilaEntry) => ({ id: `m${n++}` }))
	const onUndo = jest.fn(async () => {})
	const onReset = jest.fn()
	const user = userEvent.setup()
	render(<PizarronView slips={slips} categories={CATS} tags={TAGS} title="Resumen del banco" onSave={onSave} onUndo={onUndo} onReset={onReset} />)
	return { user, onSave, onUndo, onReset }
}

const desc = () => screen.getByRole("textbox", { name: "¿En qué?" })
const table = () => screen.getByRole("region", { name: "Movimiento en la mesa" })
// the slips to log (the discarded ones have their own list below it)
const queue = () => within(screen.getByRole("region", { name: /^Por anotar/ })).getAllByRole("list")[0]
const saveButton = () => screen.getByRole("button", { name: /^(Anotar|Anotando…)$/ })

describe("PizarronView", () => {
	it("the first slip comes with the magnet your tag suggests; Anotar logs it with the bank's date and brings the next", async () => {
		const { user, onSave } = setup()
		expect(desc()).toHaveValue("Café")
		expect(screen.getByRole("button", { name: "Categoría: Ocio. Tocá para sacarla" })).toBeInTheDocument()
		expect(within(table()).getByText("por tu etiqueta “Café”")).toBeInTheDocument()

		await user.click(saveButton())
		expect(onSave).toHaveBeenCalledWith({ type: TxType.EXPENSE, categoryId: "ocio", tagId: "t-cafe", tagName: "Café", amount: 3200, date: D(18, 8, 12) })

		await waitFor(() => expect(within(table()).getByText("NETFLIX.COM")).toBeInTheDocument())
		expect(desc()).toHaveValue("")
		expect(screen.getByRole("button", { name: "Deshacer Café $3.200" })).toBeInTheDocument()
		expect(screen.getByText("1 de 4 anotados")).toBeInTheDocument()
	})

	it("without a suggestion it waits for a magnet and a description; the merchant's name is one tap away", async () => {
		const { user, onSave } = setup()
		await user.click(within(queue()).getByRole("button", { name: /^Netflix/ }))
		expect(desc()).toHaveValue("")

		await user.click(saveButton())
		expect(onSave).not.toHaveBeenCalled()
		expect(saveButton()).toHaveAccessibleDescription("Falta la categoría y la descripción")

		await user.click(screen.getByRole("button", { name: "Entretenimiento" }))
		expect(screen.getByRole("button", { name: "Categoría: Entretenimiento. Tocá para sacarla" })).toBeInTheDocument()
		await user.click(within(table()).getByRole("button", { name: "Netflix" }))
		expect(desc()).toHaveValue("Netflix")

		await user.click(saveButton())
		expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ categoryId: "ent", tagName: "Netflix", tagId: undefined, amount: 8999 }))
	})

	it("logs the same merchant's other slips together, each with its own amount and date", async () => {
		const { user, onSave } = setup()
		await user.click(screen.getByRole("checkbox", { name: /Anotar también el otro de Café Martínez/ }))
		await user.click(saveButton())

		await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2))
		expect(onSave.mock.calls[1][0]).toMatchObject({ categoryId: "ocio", tagName: "Café", amount: 3500, date: D(21, 8, 5) })
		expect(screen.getByText("2 de 4 anotados")).toBeInTheDocument()
		expect(within(queue()).queryByRole("button", { name: /^Café Martínez/ })).not.toBeInTheDocument()
	})

	it("remembers what you chose for a merchant during the load", async () => {
		const { user } = setup()
		await user.clear(desc())
		await user.type(desc(), "Cafecito")
		await user.click(saveButton())
		await waitFor(() => expect(within(table()).getByText("NETFLIX.COM")).toBeInTheDocument())

		await user.click(within(queue()).getByRole("button", { name: /^Café Martínez, \$3\.500/ }))
		expect(desc()).toHaveValue("Cafecito")
		expect(within(table()).getByText("como el anterior de este comercio")).toBeInTheDocument()
	})

	it("Saltar sends the slip to the end; Descartar sets it aside and Recuperar brings it back", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Saltar" }))
		expect(within(table()).getByText("NETFLIX.COM")).toBeInTheDocument()
		const slipsInQueue = within(queue()).getAllByRole("button")
		expect(slipsInQueue[slipsInQueue.length - 1]).toHaveAccessibleName(/^Café Martínez, \$3\.200, mié 18\/11 08:12/)

		await user.click(within(queue()).getByRole("button", { name: /^PAGO TARJETA VISA/ }))
		expect(within(table()).getByText(/Es el pago del resumen de tu tarjeta/)).toBeInTheDocument()
		// the flag carries its own Descartar, next to the explanation
		await user.click(within(table()).getAllByRole("button", { name: "Descartar" })[0])
		expect(within(queue()).queryByRole("button", { name: /^PAGO TARJETA VISA/ })).not.toBeInTheDocument()
		expect(screen.getByText("0 de 3 anotados")).toBeInTheDocument()

		await user.click(screen.getByText("Descartados (1)"))
		await user.click(screen.getByRole("button", { name: "Recuperar" }))
		expect(within(queue()).getByRole("button", { name: /^PAGO TARJETA VISA/ })).toBeInTheDocument()
	})

	it("Deshacer hands the saved id to onUndo and puts the slip back to log", async () => {
		const { user, onUndo } = setup()
		await user.click(saveButton())
		await user.click(await screen.findByRole("button", { name: "Deshacer Café $3.200" }))

		expect(onUndo).toHaveBeenCalledWith({ id: "m0" }, expect.objectContaining({ tagName: "Café", amount: 3200 }))
		await waitFor(() => expect(within(queue()).getByRole("button", { name: /^Café Martínez, \$3\.200/ })).toBeInTheDocument())
		expect(screen.getByText("0 de 4 anotados")).toBeInTheDocument()
	})

	it("the watch moves the bank's date a day, and can go back to it", async () => {
		const { user, onSave } = setup()
		expect(screen.getByText("Se anota: mié 18/11, 08:12, como dijo el banco")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Un día antes" }))
		expect(screen.getByText(/el banco dijo mié 18\/11, 08:12/)).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Un día antes" }))
		await user.click(screen.getByRole("button", { name: "Volver a la del banco" }))
		await user.click(screen.getByRole("button", { name: "Un día antes" }))

		await user.click(saveButton())
		expect(onSave.mock.calls[0][0].date).toEqual(D(17, 8, 12))
	})

	it("a pin on the map brings what happened there to the table", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Nueva Córdoba: 2 por anotar" }))
		expect(screen.getByText("Se anota: sáb 21/11, 08:05, como dijo el banco")).toBeInTheDocument()
	})

	it("an address without coordinates shows as it came: its street in the queue, all of it on the table, and no map", () => {
		setup([
			{ id: 0, titulo: "DEXTER", comercio: "Dexter", amount: 52000, type: TxType.EXPENSE, date: D(20, 18, 30), direccion: "Av. Colón 1200, Córdoba, Córdoba, Argentina" },
			{ id: 1, titulo: "NETFLIX.COM", comercio: "Netflix", amount: 8999, type: TxType.EXPENSE, date: D(19, 10, 0) },
		])
		expect(within(table()).getByText("Av. Colón 1200, Córdoba, Córdoba, Argentina")).toBeInTheDocument()
		expect(within(queue()).getByText(/· Av\. Colón 1200$/)).toBeInTheDocument()
		expect(within(queue()).getByText(/· sin lugar$/)).toBeInTheDocument()
		expect(screen.queryByRole("group", { name: "Mapa de los lugares de esta carga" })).not.toBeInTheDocument()
	})

	it("when nothing is left, the board is clean and offers another load", async () => {
		const { user, onReset } = setup([SLIPS[0]])
		await user.click(saveButton())
		expect(await screen.findByText("¡Pizarrón limpio!")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Cargar otro lote" }))
		expect(onReset).toHaveBeenCalled()
	})
})

describe("slips from the bank's JSON", () => {
	it("flags card payments and exact repeats, and fills what's missing", () => {
		const now = D(30, 12, 0)
		const slips = toSlips(
			[
				{ titulo: "DISCO", monto: 31200, fecha: "2026-11-27T16:20:00.000Z", tipo: TxType.EXPENSE },
				{ titulo: "DISCO", monto: 31200, fecha: "2026-11-27T16:20:00.000Z", tipo: TxType.EXPENSE },
				{ titulo: "PAGO TARJETA VISA", monto: 210000, pagoTarjeta: true },
				{},
			],
			now,
		)
		expect(slips.map((s) => s.flag)).toEqual([undefined, "dup", "card", undefined])
		expect(slips[3]).toMatchObject({ titulo: "Movimiento 4", amount: 0, type: TxType.EXPENSE, date: now })
	})
	it("titles the board with the load's dates", () => {
		const mk = (d: Date) => ({ ...SLIPS[0], date: d })
		expect(boardTitle([mk(D(18, 8, 0)), mk(D(29, 9, 0))])).toBe("Resumen del banco · 18 al 29 de nov")
		expect(boardTitle([mk(D(18, 8, 0)), mk(new Date(2026, 11, 2, 9, 0))])).toBe("Resumen del banco · 18 de nov al 2 de dic")
		expect(boardTitle([])).toBe("Resumen del banco")
	})
})

// @jest-environment jsdom
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { TxType } from "@/lib/schemas/definitions"

import type { MochilaCategory } from "../mochila-model"
import { MochilaView } from "../mochila-view"

const CATS: MochilaCategory[] = [
	{ id: "c-com", name: "Comestibles", icon: "Utensils", type: TxType.EXPENSE, budget: 0, spent: 0 },
	{ id: "c-trab", name: "Trabajo", icon: "Briefcase", type: TxType.INCOME, budget: 0, spent: 0 },
]

function setup(onReserve?: () => void) {
	const user = userEvent.setup()
	render(<MochilaView categories={CATS} tags={[]} onSave={jest.fn(async () => ({ id: "m1" }))} onReserve={onReserve} />)
	return { user }
}

/** The Reserva is not a category: it's a transfer from the balance, which the host opens. */
describe("the Mochila's Reserva", () => {
	it("sits with the expenses' gear and asks the host for the transfer", async () => {
		const onReserve = jest.fn()
		const { user } = setup(onReserve)
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await user.click(await screen.findByRole("button", { name: /^Reserva/ }))
		expect(onReserve).toHaveBeenCalledTimes(1)
		// not picked like a category: the form doesn't open
		expect(screen.queryByRole("textbox", { name: "¿En qué?" })).not.toBeInTheDocument()
	})

	it("is not among the incomes", async () => {
		const { user } = setup(jest.fn())
		await user.click(screen.getByRole("button", { name: "Ingresos" }))
		await screen.findByRole("button", { name: /^Trabajo/ })
		expect(screen.queryByRole("button", { name: /^Reserva/ })).not.toBeInTheDocument()
	})

	it("is not there when the host doesn't offer it (an asset's pack)", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await screen.findByRole("button", { name: /^Comestibles/ })
		expect(screen.queryByRole("button", { name: /^Reserva/ })).not.toBeInTheDocument()
	})
})

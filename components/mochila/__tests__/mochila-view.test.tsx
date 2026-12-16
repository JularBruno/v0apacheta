// @jest-environment jsdom
import { act, createRef } from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { TxType } from "@/lib/schemas/definitions"

import type { MochilaCategory, MochilaEntry, MochilaTag } from "../mochila-model"
import { MochilaView, type MochilaHandle } from "../mochila-view"

// jsdom has no Web Animations API: the Mochila's motion resolves at once and its waits are 0ms,
// so these tests walk the same flow as the browser, just without the animation time.

const CATS: MochilaCategory[] = [
	{ id: "c-com", name: "Comestibles", icon: "Utensils", type: TxType.EXPENSE, budget: 100000, spent: 20000 },
	{ id: "c-ocio", name: "Ocio", icon: "Coffee", type: TxType.EXPENSE, budget: 0, spent: 0 },
	{ id: "c-trab", name: "Trabajo", icon: "Briefcase", type: TxType.INCOME, budget: 0, spent: 0 },
]
const TAGS: MochilaTag[] = [
	{ id: "t-cafe", name: "Café", categoryId: "c-ocio", amount: 2500, updatedAt: "2026-11-29T10:00:00Z" },
	{ id: "t-verd", name: "Verdulería", categoryId: "c-com", amount: 6200, updatedAt: "2026-11-28T10:00:00Z" },
]

function setup(props: Partial<Parameters<typeof MochilaView>[0]> = {}) {
	const onSave = props.onSave ?? jest.fn(async (_e: MochilaEntry) => ({ id: "m1" }))
	const onUndo = props.onUndo ?? jest.fn(async () => {})
	const onClose = props.onClose
	const user = userEvent.setup()
	const view = render(<MochilaView categories={CATS} tags={TAGS} {...props} onSave={onSave} onUndo={onUndo} onClose={onClose} />)
	return { user, onSave, onUndo, rerender: view.rerender }
}

const description = () => screen.findByRole("textbox", { name: "¿En qué?" })

describe("MochilaView", () => {
	it("a tag from the lid pocket opens the pack with its category, description and amount, ready to save", async () => {
		const { user, onSave } = setup()
		await user.click(screen.getByRole("button", { name: /^Café, Ocio/ }))

		expect(await description()).toHaveValue("Café")
		expect(screen.getByRole("button", { name: "Ocio, elegir otra categoría" })).toBeInTheDocument()
		expect(screen.getByText("$2.500", { selector: "output" })).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Anotar" }))
		await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
		expect(onSave).toHaveBeenCalledWith({ type: TxType.EXPENSE, categoryId: "c-ocio", tagId: "t-cafe", tagName: "Café", amount: 2500, date: undefined })

		// you stay inside the pack: the ticket shows it, the front panel folded back up
		expect(await screen.findByRole("button", { name: "Deshacer Café" })).toBeInTheDocument()
		expect(screen.queryByRole("textbox", { name: "¿En qué?" })).not.toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Cerrar mochila" })).toBeInTheDocument()
	})

	it("keyboard focus follows each step: Anotar after a lid tag, then the gear it was logged in", async () => {
		const { user, onSave } = setup()
		await user.click(screen.getByRole("button", { name: /^Café, Ocio/ }))
		await description()

		// the tag came with its amount: Enter saves it, no hunting for the button
		await waitFor(() => expect(screen.getByRole("button", { name: "Anotar" })).toHaveFocus())
		await user.keyboard("{Enter}")
		await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))

		// back to the gear, on the one just used: Enter again starts another one there
		expect(await screen.findByRole("button", { name: "Deshacer Café" })).toBeInTheDocument()
		await waitFor(() => expect(screen.getByRole("button", { name: /^Ocio/ })).toHaveFocus())
	})

	it("opening with Gastos puts focus on the switch inside, and the chip hands it back to the gear", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await waitFor(() => expect(screen.getByRole("button", { name: "Gastos", pressed: true })).toHaveFocus())

		await user.click(await screen.findByRole("button", { name: /^Comestibles/ }))
		await user.click(await screen.findByRole("button", { name: "Comestibles, elegir otra categoría" }))
		await waitFor(() => expect(screen.getByRole("button", { name: /^Comestibles/ })).toHaveFocus())
	})

	it("Gastos opens the pack on the expense gear; picking one brings the form", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))

		expect(await screen.findByRole("button", { name: /^Comestibles/ })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: /^Trabajo/ })).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: /^Comestibles/ }))
		expect(await description()).toHaveValue("")
		expect(screen.getByText("Comestibles: te quedan $80.000")).toBeInTheDocument()
	})

	it("the keypad: ⌫ drops the last digit and DEL empties the whole amount", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await user.click(await screen.findByRole("button", { name: /^Comestibles/ }))
		await description()

		const del = screen.getByRole("button", { name: "DEL, borrar todo el monto" })
		expect(del).toBeDisabled()
		for (const k of ["1", "2", "000"]) await user.click(screen.getByRole("button", { name: k }))
		expect(screen.getByText("$12.000", { selector: "output" })).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Borrar el último número" }))
		expect(screen.getByText("$1.200", { selector: "output" })).toBeInTheDocument()

		await user.click(del)
		expect(screen.getByText("$0", { selector: "output" })).toBeInTheDocument()
		expect(del).toBeDisabled()
	})

	it("Anotar waits for the description and the amount, and says what's missing", async () => {
		const { user, onSave } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await user.click(await screen.findByRole("button", { name: /^Comestibles/ }))
		const desc = await description()

		const save = screen.getByRole("button", { name: "Anotar" })
		await user.click(save)
		expect(onSave).not.toHaveBeenCalled()
		expect(save).toHaveAccessibleDescription("Falta la descripción y el monto")
		expect(desc).toHaveFocus()

		await user.type(desc, "Feria")
		expect(save).toHaveAccessibleDescription("Falta el monto")
		await user.click(screen.getByRole("button", { name: "5" }))
		expect(save).toHaveAccessibleDescription("")
		expect(save).not.toHaveAttribute("aria-disabled")
	})

	it("a suggestion fills the description and its amount", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await user.click(await screen.findByRole("button", { name: /^Comestibles/ }))
		await user.click(await screen.findByRole("button", { name: "Verdulería $6.200" }))
		expect(await description()).toHaveValue("Verdulería")
		expect(screen.getByText("$6.200", { selector: "output" })).toBeInTheDocument()
	})

	it("AYER logs it a day earlier", async () => {
		const { user, onSave } = setup()
		await user.click(screen.getByRole("button", { name: /^Café, Ocio/ }))
		await description()
		await user.click(screen.getByRole("button", { name: "◀ AYER" }))
		expect(screen.getByText(/^Se anota: ayer/)).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Anotar" }))
		await waitFor(() => expect(onSave).toHaveBeenCalled())
		const { date } = (onSave as jest.Mock).mock.calls[0][0] as MochilaEntry
		const yesterday = new Date()
		yesterday.setDate(yesterday.getDate() - 1)
		expect(date?.toDateString()).toBe(yesterday.toDateString())
	})

	it("Deshacer hands the saved id to onUndo and takes the line off the ticket", async () => {
		const { user, onUndo } = setup()
		await user.click(screen.getByRole("button", { name: /^Café, Ocio/ }))
		await description()
		await user.click(screen.getByRole("button", { name: "Anotar" }))
		await user.click(await screen.findByRole("button", { name: "Deshacer Café" }))

		expect(onUndo).toHaveBeenCalledWith({ id: "m1" }, expect.objectContaining({ tagName: "Café", amount: 2500 }))
		await waitFor(() => expect(screen.queryByRole("button", { name: "Deshacer Café" })).not.toBeInTheDocument())
	})

	it("puts the line on the ticket before the API answers, then lets you undo it", async () => {
		let answer: (saved: { id: string }) => void = () => {}
		const onSave = jest.fn(() => new Promise<{ id: string }>((resolve) => { answer = resolve }))
		const { user } = setup({ onSave })
		await user.click(screen.getByRole("button", { name: /^Café, Ocio/ }))
		await description()
		await user.click(screen.getByRole("button", { name: "Anotar" }))

		// the API is still thinking: the line is there, and the pack is ready for the next one
		const line = (await screen.findByText("Anotando…")).closest("li")!
		expect(line).toHaveTextContent("Café")
		expect(screen.queryByRole("button", { name: "Deshacer Café" })).not.toBeInTheDocument()
		expect(screen.queryByRole("textbox", { name: "¿En qué?" })).not.toBeInTheDocument()

		await act(async () => answer({ id: "m1" }))
		expect(await screen.findByRole("button", { name: "Deshacer Café" })).toBeInTheDocument()
		expect(screen.queryByText("Anotando…")).not.toBeInTheDocument()
	})

	it("a failed save stays on the ticket with Reintentar and Quitar", async () => {
		const onSave = jest.fn()
			.mockRejectedValueOnce(new Error("offline"))
			.mockResolvedValueOnce({ id: "m2" })
		const { user } = setup({ onSave })
		await user.click(screen.getByRole("button", { name: /^Café, Ocio/ }))
		await description()
		await user.click(screen.getByRole("button", { name: "Anotar" }))

		expect(await screen.findByText("No se pudo anotar")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Reintentar Café" }))
		expect(onSave).toHaveBeenCalledTimes(2)
		expect(onSave.mock.calls[1][0]).toEqual(onSave.mock.calls[0][0])
		expect(await screen.findByRole("button", { name: "Deshacer Café" })).toBeInTheDocument()
		expect(screen.queryByText("No se pudo anotar")).not.toBeInTheDocument()
	})

	it("Quitar takes a failed line off the ticket", async () => {
		const onSave = jest.fn(async () => { throw new Error("offline") })
		const { user } = setup({ onSave })
		await user.click(screen.getByRole("button", { name: /^Café, Ocio/ }))
		await description()
		await user.click(screen.getByRole("button", { name: "Anotar" }))

		await user.click(await screen.findByRole("button", { name: "Quitar Café" }))
		expect(screen.queryByText("No se pudo anotar")).not.toBeInTheDocument()
		expect(screen.queryByText("Anotado en esta vuelta")).not.toBeInTheDocument()
	})

	it("Ingresos switches the gear to income from inside the pack", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await screen.findByRole("button", { name: /^Comestibles/ })
		await user.click(screen.getByRole("button", { name: "Ingresos" }))

		expect(await screen.findByRole("button", { name: /^Trabajo/ })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: /^Comestibles/ })).not.toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Ingresos" })).toHaveAttribute("aria-pressed", "true")
	})

	it("the Gastos/Ingresos switch tops the open pack and shows which one is on", async () => {
		const { user } = setup()
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		const sw = await screen.findByRole("group", { name: "Qué vas a anotar" })

		expect(within(sw).getByRole("button", { name: "Gastos" })).toHaveAttribute("aria-pressed", "true")
		expect(within(sw).getByRole("button", { name: "Ingresos" })).toHaveAttribute("aria-pressed", "false")
		// one control per type: the zipper's sliders on the fold are only drawn
		expect(screen.getAllByRole("button", { name: "Ingresos" })).toHaveLength(1)
	})

	it("the closed pack's Gastos and Ingresos wait while categories load", () => {
		setup({ loading: true })
		expect(screen.getByRole("button", { name: "Gastos" })).toBeDisabled()
		expect(screen.getByRole("button", { name: "Ingresos" })).toBeDisabled()
	})

	it("Nueva categoría asks the host for a category of the type that's open", async () => {
		const onCreateCategory = jest.fn()
		const { user } = setup({ onCreateCategory })
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await user.click(await screen.findByRole("button", { name: "+ Nueva categoría" }))
		expect(onCreateCategory).toHaveBeenLastCalledWith(TxType.EXPENSE)

		await user.click(screen.getByRole("button", { name: "Ingresos" }))
		await user.click(await screen.findByRole("button", { name: "+ Nueva categoría" }))
		expect(onCreateCategory).toHaveBeenLastCalledWith(TxType.INCOME)
	})

	it("pick() opens a just-created category as soon as it arrives, on its own type", async () => {
		const ref = createRef<MochilaHandle>()
		const { user, rerender, onSave, onUndo } = setup({ ref })
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await screen.findByRole("button", { name: /^Comestibles/ })

		act(() => ref.current?.pick("c-premio"))
		expect(screen.queryByRole("textbox", { name: "¿En qué?" })).not.toBeInTheDocument()

		const premio: MochilaCategory = { id: "c-premio", name: "Premios", icon: "Gift", type: TxType.INCOME, budget: 0, spent: 0 }
		rerender(<MochilaView ref={ref} categories={[...CATS, premio]} tags={TAGS} onSave={onSave} onUndo={onUndo} />)

		expect(await screen.findByRole("button", { name: "Premios, elegir otra categoría" })).toBeInTheDocument()
		expect(await description()).toHaveValue("")
		expect(screen.getByRole("button", { name: "Ingresos" })).toHaveAttribute("aria-pressed", "true")
	})

	it("Cerrar mochila zips it back up and lets the host know", async () => {
		const onClose = jest.fn()
		const { user } = setup({ onClose })
		await user.click(screen.getByRole("button", { name: "Gastos" }))
		await user.click(await screen.findByRole("button", { name: "Cerrar mochila" }))

		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
		expect(screen.getByRole("group", { name: /Bolsillo de la tapa/ })).toBeInTheDocument()
	})
})

// @jest-environment jsdom
import { createRef } from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import type { MochilaCategory } from "@/components/mochila/mochila-model"
import { MochilaView, type MochilaHandle } from "@/components/mochila/mochila-view"
import { fogon } from "@/lib/fogon/fogon-model"
import { TxType } from "@/lib/schemas/definitions"

import { FogonView } from "../fogon-view"

const money = (n: number) => `$${Math.round(n).toLocaleString("es-AR")}`
const NOW = new Date(2026, 10, 23, 20, 0)

describe("FogonView", () => {
	it("shows the month, the fire and the firewood, and its buttons open the Mochila on that type", async () => {
		const data = fogon({
			now: NOW,
			budget: 1000000,
			monthSpent: 190000,
			monthIncome: 0,
			movements: [{ createdAt: new Date(2026, 10, 23, 9, 0).toISOString(), type: TxType.EXPENSE, amount: 2500 }],
			categories: [{ name: "Ocio", type: TxType.EXPENSE, budget: 120000, spent: 108000 }],
			money,
		})
		const onLog = jest.fn()
		const { container } = render(<FogonView data={data} money={money} onLog={onLog} pack={<div>la mochila</div>} />)

		expect(screen.getByText("noviembre · día 23 de 30")).toBeInTheDocument()
		expect(screen.getByText("$810.000")).toBeInTheDocument()
		expect(screen.getByText("de tu presupuesto del mes")).toBeInTheDocument()
		expect(screen.getByText("Quedan 8 noches de noviembre")).toBeInTheDocument()
		expect(screen.getByRole("status")).toHaveTextContent("Te alcanza.")
		expect(screen.getByText("Fogón encendido")).toBeInTheDocument()
		expect(screen.getByText("5,4 leños")).toBeInTheDocument()
		// the fire stands between its two cards, at the habit's level
		const scene = container.querySelector('[data-slot="escena"]')!
		expect(Array.from(scene.children).map((c) => c.textContent)).toEqual(["Fogón encendidoAnotaste hoy", "", "5,4 leños1 leño = $150.000"])
		expect(scene.querySelector('[data-level="lit"] img')).toHaveAttribute("src", "/fogon/fogon-noche.webp")
		expect(screen.getByText("Ocio: te queda el 10%")).toBeInTheDocument()
		expect(screen.getByText("la mochila")).toBeInTheDocument()

		const user = userEvent.setup()
		await user.click(screen.getByRole("button", { name: "+ Anotar gasto" }))
		await user.click(screen.getByRole("button", { name: "Ingreso" }))
		expect(onLog.mock.calls).toEqual([[TxType.EXPENSE], [TxType.INCOME]])
	})

	it("says what's missing while the numbers load", () => {
		render(<FogonView money={money} onLog={jest.fn()} pack={null} />)
		expect(screen.getByText("—")).toBeInTheDocument()
		expect(screen.getByText("El fuego")).toBeInTheDocument()
	})
})

describe("opening the Mochila from outside", () => {
	it("open() opens the pack on that type, and switches type when it's already open", async () => {
		const cats: MochilaCategory[] = [
			{ id: "c", name: "Comestibles", icon: "Utensils", type: TxType.EXPENSE, budget: 0, spent: 0 },
			{ id: "t", name: "Trabajo", icon: "Briefcase", type: TxType.INCOME, budget: 0, spent: 0 },
		]
		const ref = createRef<MochilaHandle>()
		render(<MochilaView ref={ref} categories={cats} tags={[]} onSave={jest.fn()} />)

		await act(async () => ref.current?.open(TxType.EXPENSE))
		expect(await screen.findByRole("button", { name: /^Comestibles/ })).toBeInTheDocument()

		await act(async () => ref.current?.open(TxType.INCOME))
		expect(await screen.findByRole("button", { name: /^Trabajo/ })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: /^Comestibles/ })).not.toBeInTheDocument()
	})
})

// @jest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import QuickSpendCard from "@/components/movements/quick-spend-card"
import { DashboardUserContext } from "@/app/dashboard/dashboardContext"
import { postTransfer } from "@/lib/actions/transfers"

jest.mock("@/lib/actions/movements", () => ({ postMovement: jest.fn() }))
jest.mock("@/lib/actions/tags", () => ({ getTagsByUser: jest.fn().mockResolvedValue([]) }))
jest.mock("@/lib/actions/transfers", () => ({ postTransfer: jest.fn().mockResolvedValue({ transferGroupId: "tg" }) }))
jest.mock("@/lib/actions/financialElements", () => ({
	getFinancialElementsByUser: jest.fn().mockResolvedValue({
		elements: [
			{ id: "dolares", name: "Dólares", currency: "USD", conversionRate: 1000 },
			{ id: "reserva", name: "Mi reserva", currency: "ARS", conversionRate: 1 },
		],
	}),
}))
jest.mock("@/lib/actions/user", () => ({ getProfile: jest.fn().mockResolvedValue({ preferredCurrency: "ARS" }) }))
jest.mock("@/lib/actions/currencies", () => ({ getAvailableCurrencies: jest.fn().mockResolvedValue([{ currency: "ARS", symbol: "$" }]) }))
jest.mock("next/cache", () => ({ revalidateTag: jest.fn() }))
// server actions pull in next-auth (ESM), which jest can't parse
jest.mock("@/auth", () => ({ auth: jest.fn() }))

Element.prototype.scrollIntoView = jest.fn()

const context = {
	user: { id: "u1", name: "n", email: "e", password: "p", balance: 500000, totalBudget: 0 },
	userBalance: 500000,
	loadingUser: false,
	error: null,
	setUserBalance: jest.fn(),
	cats: [],
	setCats: jest.fn(),
	loadingCats: false,
	allTags: [],
	setAllTags: jest.fn(),
	loadingTags: false,
	budgetedCats: [],
	setBudgetedCats: jest.fn(),
	loadingBudgetedCats: false,
}

/** The Reserva's transfer: the card opens on "Transferencia", to the reserve, with the amount. */
describe("QuickSpendCard with a transfer ready", () => {
	it("opens on Transferencia to the given asset with the amount, and sends it from the balance", async () => {
		const onTransfer = jest.fn()
		render(
			<QueryClientProvider client={new QueryClient()}>
				<DashboardUserContext.Provider value={context as never}>
					<QuickSpendCard onAdd={jest.fn()} transferTo={{ id: "reserva", amount: 45000 }} onTransfer={onTransfer} />
				</DashboardUserContext.Provider>
			</QueryClientProvider>,
		)
		expect(await screen.findByRole("tab", { name: /Transferencia/, selected: true })).toBeInTheDocument()
		expect(screen.getByLabelText("Monto")).toHaveValue(45000)
		// the reserve is the destination, not the first asset of the list
		const summary = await screen.findByText((_, el) => el?.tagName === "DIV" && /^Transferís/.test(el.textContent ?? ""))
		expect(summary.textContent?.replace(/\s+/g, " ")).toBe("Transferís $ 45.000 de Balance principal a Mi reserva")

		await userEvent.setup().click(screen.getByRole("button", { name: /Confirmar transferencia/ }))
		await waitFor(() => expect(onTransfer).toHaveBeenCalledTimes(1))
		expect(postTransfer).toHaveBeenCalledWith({
			from: { type: "balance" },
			to: { type: "asset", financialElementId: "reserva" },
			amountFrom: 45000,
			amountTo: undefined,
		})
	})
})

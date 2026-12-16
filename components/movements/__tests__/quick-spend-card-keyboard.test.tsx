// @jest-environment jsdom
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import QuickSpendCard from "@/components/movements/quick-spend-card"
import { DashboardUserContext } from "@/app/dashboard/dashboardContext"
import { TxType } from "@/lib/schemas/definitions"

jest.mock("@/lib/actions/movements", () => ({ postMovement: jest.fn() }))
jest.mock("@/lib/actions/tags", () => ({ getTagsByUser: jest.fn().mockResolvedValue([]) }))
jest.mock("next/cache", () => ({ revalidateTag: jest.fn() }))
// server actions pull in next-auth (ESM), which jest can't parse
jest.mock("@/auth", () => ({ auth: jest.fn() }))

const scrollIntoView = jest.fn()
Element.prototype.scrollIntoView = scrollIntoView

const cat = (id: string, name: string) => ({
	id,
	name,
	userId: "u1",
	icon: "Home",
	color: "bg-purple-500",
	budget: 0,
	type: TxType.EXPENSE,
	createdAt: "2026-01-01T00:00:00.000Z",
	updatedAt: "2026-01-01T00:00:00.000Z",
})

const context = {
	user: { id: "u1", name: "n", email: "e", password: "p", balance: 0, totalBudget: 0 },
	userBalance: 0,
	loadingUser: false,
	error: null,
	setUserBalance: jest.fn(),
	cats: [cat("c-hogar", "Hogar"), cat("c-comida", "Comida")],
	setCats: jest.fn(),
	loadingCats: false,
	allTags: [{ id: "t1", name: "Supermercado", categoryId: "c-hogar", amount: 0, createdAt: "", updatedAt: "" }],
	setAllTags: jest.fn(),
	loadingTags: false,
	budgetedCats: [],
	setBudgetedCats: jest.fn(),
	loadingBudgetedCats: false,
}

function renderCard() {
	return render(
		<QueryClientProvider client={new QueryClient()}>
			<DashboardUserContext.Provider value={context as never}>
				<QuickSpendCard onAdd={jest.fn()} />
			</DashboardUserContext.Provider>
		</QueryClientProvider>,
	)
}

/** With the phone's keyboard open, the card must not move the page under the person's fingers. */
describe("QuickSpendCard on a phone, with the keyboard open", () => {
	const width = window.innerWidth
	beforeAll(() => { Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 }) })
	afterAll(() => { Object.defineProperty(window, "innerWidth", { configurable: true, value: width }) })
	beforeEach(() => scrollIntoView.mockClear())

	it("still brings the next part into view after a category is picked", async () => {
		renderCard()
		await userEvent.setup().click(screen.getByRole("button", { name: "Comida" }))
		expect(scrollIntoView).toHaveBeenCalled()
	})

	it("moves straight to the amount after Enter in the description, without scrolling the page itself", async () => {
		const user = userEvent.setup()
		renderCard()
		await user.click(screen.getByRole("button", { name: "Comida" }))
		await user.type(screen.getByTestId("description-input"), "Café")
		scrollIntoView.mockClear()
		await user.keyboard("{Enter}")
		expect(screen.getByTestId("amount-input")).toHaveFocus()
		expect(scrollIntoView).not.toHaveBeenCalled()
	})

	it("focuses the amount in the same tap that picks a suggestion", async () => {
		const user = userEvent.setup()
		renderCard()
		await user.click(screen.getAllByRole("option", { name: /^Supermercado/ })[0])
		expect(screen.getByTestId("amount-input")).toHaveFocus()
	})

	it("doesn't scroll to the button when the first digit of the amount is typed", async () => {
		const user = userEvent.setup()
		renderCard()
		await user.click(screen.getByRole("button", { name: "Comida" }))
		await user.type(screen.getByTestId("description-input"), "Café{Enter}")
		scrollIntoView.mockClear()
		await user.type(screen.getByTestId("amount-input"), "1500")
		expect(screen.getByTestId("amount-input")).toHaveValue("1.500")
		expect(screen.getByTestId("amount-input")).toHaveFocus()
		expect(scrollIntoView).not.toHaveBeenCalled()
	})
})

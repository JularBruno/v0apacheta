import { checkPatrimonyLoaded, checkReserveMoved, checkThreeAssets } from "@/lib/actions/map-validation"
import { getProfile } from "@/lib/actions/user"
import { getFinancialElementsByUser } from "@/lib/actions/financialElements"
import { getBudgetMonth } from "@/lib/actions/budget-month"

jest.mock("@/lib/actions/user", () => ({ getProfile: jest.fn() }))
jest.mock("@/lib/actions/financialElements", () => ({ getFinancialElementsByUser: jest.fn() }))
jest.mock("@/lib/actions/budget-month", () => ({ getBudgetMonth: jest.fn() }))
jest.mock("@/lib/actions/movements", () => ({ getMovementsByUserAndFilter: jest.fn() }))
jest.mock("@/lib/actions/notifications", () => ({ getSubscriptionNotifications: jest.fn() }))

const RESERVE = "reserve-1"
const asset = (id: string, currentAmount = 0) => ({ id, name: id, type: "asset", currency: "ARS", currentAmount })
const patrimony = (...elements: ReturnType<typeof asset>[]) =>
	(getFinancialElementsByUser as jest.Mock).mockResolvedValue({ elements, netWorth: 0 })

beforeEach(() => {
	jest.clearAllMocks()
	;(getProfile as jest.Mock).mockResolvedValue({ id: "u1", reserveFinancialElementId: RESERVE })
})

describe("the «Mi reserva» every account starts with", () => {
	it("doesn't count as loading Patrimonio while it's empty (1.7)", async () => {
		patrimony(asset(RESERVE))
		await expect(checkPatrimonyLoaded()).resolves.toBe(false)
	})

	it("counts once money reached it, like anything the person loads", async () => {
		patrimony(asset(RESERVE, 50_000))
		await expect(checkPatrimonyLoaded()).resolves.toBe(true)
		patrimony(asset(RESERVE), asset("cuenta"))
		await expect(checkPatrimonyLoaded()).resolves.toBe(true)
	})

	it("isn't one of the three assets of 5.1 while it's empty", async () => {
		patrimony(asset(RESERVE), asset("cuenta"), asset("dolares"))
		await expect(checkThreeAssets()).resolves.toBe(false)
		patrimony(asset(RESERVE, 1), asset("cuenta"), asset("dolares"))
		await expect(checkThreeAssets()).resolves.toBe(true)
	})
})

describe("paying yourself first (3.4)", () => {
	it("needs money moved to the reserve this month, not just stones in the plan", async () => {
		;(getBudgetMonth as jest.Mock).mockResolvedValue({ month: "2026-12", plan: { reserveStones: 10 }, reserveMoved: 0 })
		await expect(checkReserveMoved()).resolves.toBe(false)
		;(getBudgetMonth as jest.Mock).mockResolvedValue({ month: "2026-12", plan: { reserveStones: 10 }, reserveMoved: 150_000 })
		await expect(checkReserveMoved()).resolves.toBe(true)
	})
})

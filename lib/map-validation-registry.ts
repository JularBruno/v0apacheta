import {
	checkFiveExpenses,
	checkHasMoney,
	checkIncomeAndStone,
	checkMonthClosed,
	checkNetWorthAndTime,
	checkNoLiabilities,
	checkNotifications,
	checkOneExpense,
	checkPatrimonyLoaded,
	checkReserveHasMoney,
	checkReserveMoved,
	checkRetirement,
	checkStonesPlaced,
	checkThreeAssets,
} from "@/lib/actions/map-validation"
import { getInstallStatus } from "@/lib/pwa/install-state"

/**
 * The map's checks by name: a step's `confirm.check` in `app/dashboard/mapa/map-context.json`
 * names one. Each says whether the app already sees what the step asks for. All but one ask the
 * API (server actions); "installed" looks at this browser.
 */
export const MAP_CHECKS: Record<string, () => Promise<boolean>> = {
	installed: async () => getInstallStatus() === "installed",
	notifications: checkNotifications,
	hasMoney: checkHasMoney,
	oneExpense: checkOneExpense,
	fiveExpenses: checkFiveExpenses,
	incomeAndStone: checkIncomeAndStone,
	stonesPlaced: checkStonesPlaced,
	monthClosed: checkMonthClosed,
	patrimonyLoaded: checkPatrimonyLoaded,
	noLiabilities: checkNoLiabilities,
	reserveHasMoney: checkReserveHasMoney,
	reserveMoved: checkReserveMoved,
	threeAssets: checkThreeAssets,
	retirement: checkRetirement,
	netWorthAndTime: checkNetWorthAndTime,
}

/**
 * The stone budget of a month, as the API (`/v1/budget-month/:month`) sends and takes it.
 * Months are 'YYYY-MM' in Argentina time.
 */
export type BudgetGroup = 'fixed' | 'flexible';
export type BudgetMonthStatus = 'draft' | 'open' | 'closed';
export type BudgetMonthClosedTo = 'reserve' | 'next';

export type BudgetMonth = {
	id: string;
	userId: string;
	month: string;
	status: BudgetMonthStatus;
	stoneValue: number;
	incomes: Array<{ categoryId: string; amount: number }>;
	incomeTotal: number;
	carriedAmount: number;
	reserveStones: number;
	piles: Array<{ categoryId: string; group: BudgetGroup; stones: number }>;
	leftoverStones: number | null;
	closedTo: BudgetMonthClosedTo | null;
	closedAt: string | null;
	reserveTransferGroupId: string | null;
	reserveFinancialElementId: string | null;
};

/** GET: the plan (null if the month was never set up) and what went to the reserve by hand this month. */
export type BudgetMonthResponse = {
	month: string;
	plan: BudgetMonth | null;
	reserveMoved: number;
};

/** PUT: the whole plan, every time. */
export type UpsertBudgetMonth = {
	stoneValue: number;
	incomes: Array<{ categoryId: string; amount: number }>;
	piles: Array<{ categoryId: string; group: BudgetGroup; stones: number }>;
	reserveStones: number;
	status?: 'draft' | 'open';
};

/** POST /close. transferStones 0 closes without moving money ("ya la aparté"). */
export type CloseBudgetMonth = {
	to: BudgetMonthClosedTo;
	transferStones: number;
	reserveFinancialElementId?: string;
};

export type CloseBudgetMonthResult = {
	plan: BudgetMonth;
	transfer: { transferGroupId: string; amount: number } | null;
	next: BudgetMonth | null;
};

/** The caller's reserve asset: where the Reserva's money goes, by a transfer from the balance. */
export type ReserveAsset = { id: string; name: string; created: boolean };

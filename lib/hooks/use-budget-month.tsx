import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { closeBudgetMonth, ensureReserve, getBudgetMonth, putBudgetMonth, type BudgetMonthResult } from '@/lib/actions/budget-month';
import type { BudgetMonthResponse, CloseBudgetMonth, UpsertBudgetMonth } from '@/lib/schemas/budget-month';
import type { User } from '@/lib/schemas/user';

/** A refusal from the API, with its status and message (see BudgetMonthResult). */
export class BudgetMonthError extends Error {
	constructor(public status: number, message: string) {
		super(message);
		this.name = 'BudgetMonthError';
	}
}

function unwrap<T>(result: BudgetMonthResult<T>): T {
	if ('error' in result) throw new BudgetMonthError(result.error.status, result.error.message);
	return result.data;
}

export const budgetMonthKey = (month: string) => ['budget-month', month] as const;

/** The stone budget of a month: `{ plan, reserveMoved }`, plan null if it was never set up. */
export function useBudgetMonth(month: string, enabled = true) {
	return useQuery({
		queryKey: budgetMonthKey(month),
		queryFn: () => getBudgetMonth(month),
		enabled,
		staleTime: 5 * 60 * 1000,
	});
}

/**
 * Saves a month's whole plan. The cache takes the answer at once, and the profile learns the
 * stone value (and, for a month that's running, the total) without asking again.
 *
 * Nothing is refetched here: while you move stones the page doesn't need the category budgets
 * the API rewrote, and refetching three lists after every save was most of the traffic. A
 * running month marks them stale instead; `refreshSharedBudgets` brings them back when the page
 * is left. A draft never touches them (the API only syncs a month once it's open).
 */
export function useSaveBudgetMonth() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ month, data }: { month: string; data: UpsertBudgetMonth }) => unwrap(await putBudgetMonth(month, data)),
		onSuccess: (plan, { month }) => {
			queryClient.setQueryData<BudgetMonthResponse>(budgetMonthKey(month), (old) => ({ month, reserveMoved: old?.reserveMoved ?? 0, plan }));
			const open = plan.status === 'open';
			queryClient.setQueryData<User>(['user-profile'], (old) =>
				old ? { ...old, stoneValue: plan.stoneValue, ...(open ? { totalBudget: plan.incomeTotal } : {}) } : old,
			);
			if (open) {
				queryClient.invalidateQueries({ queryKey: ['budgeted-categories'], refetchType: 'none' });
				queryClient.invalidateQueries({ queryKey: ['user-categories'], refetchType: 'none' });
			}
		},
	});
}

/** Refetches the budgets a running month rewrote (see useSaveBudgetMonth): once, on the way out. */
export function refreshSharedBudgets(queryClient: QueryClient) {
	queryClient.invalidateQueries({ queryKey: ['budgeted-categories'] });
	queryClient.invalidateQueries({ queryKey: ['user-categories'] });
}

/**
 * Closes a month. A close to the reserve is a real transfer, so movements, patrimony and the
 * balance are refetched too; a close to next month changes next month's plan.
 */
export function useCloseBudgetMonth(month: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (data: CloseBudgetMonth) => unwrap(await closeBudgetMonth(month, data)),
		onSuccess: (result) => {
			queryClient.setQueryData<BudgetMonthResponse>(budgetMonthKey(month), (old) => ({ month, reserveMoved: old?.reserveMoved ?? 0, plan: result.plan }));
			queryClient.invalidateQueries({ queryKey: ['budget-month'] });
			queryClient.invalidateQueries({ queryKey: ['user-movements'] });
			queryClient.invalidateQueries({ queryKey: ['financial-elements-patrimony'] });
			queryClient.invalidateQueries({ queryKey: ['user-profile'] });
			queryClient.invalidateQueries({ queryKey: ['budgeted-categories'] });
			if (result.plan.reserveFinancialElementId) {
				queryClient.invalidateQueries({ queryKey: ['financial-element', result.plan.reserveFinancialElementId] });
			}
		},
	});
}

/**
 * The reserve asset the Reserva's transfers go to («Mi reserva»). Every account gets one at sign
 * up; for an account from before, the first call creates it, and the asset list and the profile
 * are refreshed so the transfer can pick it.
 */
export function useReserve(enabled = true) {
	const queryClient = useQueryClient();
	return useQuery({
		queryKey: ['reserve-asset'],
		queryFn: async () => {
			const reserve = await ensureReserve();
			if (reserve.created) {
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ['financial-elements-patrimony'] }),
					queryClient.invalidateQueries({ queryKey: ['user-profile'] }),
				]);
			}
			return reserve;
		},
		enabled,
		staleTime: Infinity,
	});
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { closeBudgetMonth, getBudgetMonth, putBudgetMonth, type BudgetMonthResult } from '@/lib/actions/budget-month';
import type { BudgetMonthResponse, CloseBudgetMonth, UpsertBudgetMonth } from '@/lib/schemas/budget-month';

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
 * Saves a month's whole plan. The cache takes the answer at once; the numbers the rest of the
 * app reads (category budgets, the user's total) are refetched, since the API rewrote them.
 */
export function useSaveBudgetMonth() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ month, data }: { month: string; data: UpsertBudgetMonth }) => unwrap(await putBudgetMonth(month, data)),
		onSuccess: (plan, { month }) => {
			queryClient.setQueryData<BudgetMonthResponse>(budgetMonthKey(month), (old) => ({ month, reserveMoved: old?.reserveMoved ?? 0, plan }));
			queryClient.invalidateQueries({ queryKey: ['budgeted-categories'] });
			queryClient.invalidateQueries({ queryKey: ['user-categories'] });
			queryClient.invalidateQueries({ queryKey: ['user-profile'] });
		},
	});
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

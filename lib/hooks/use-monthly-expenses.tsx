import { useQuery } from '@tanstack/react-query';
import { getMonthlyExpenses } from '@/lib/actions/movements';

/** Under 'user-movements', so creating or deleting a movement refreshes it too. */
export function useMonthlyExpenses(year: number) {
	return useQuery({
		queryKey: ['user-movements', 'monthly', year],
		queryFn: () => getMonthlyExpenses(year),
	});
}

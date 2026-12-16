import { useQuery } from '@tanstack/react-query';
import { getFinancialElementsByUser } from '@/lib/actions/financialElements';

export function useFinancialElements(enabled = true) {
	return useQuery({
		queryKey: ['financial-elements-patrimony'],
		queryFn: () => getFinancialElementsByUser(),
		enabled,
		staleTime: 60 * 60 * 1000,
	});
}

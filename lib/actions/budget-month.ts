'use server';

import { getMethod, postMethod, sendJsonMethod } from './utils';
import {
	BudgetMonth,
	BudgetMonthResponse,
	CloseBudgetMonth,
	CloseBudgetMonthResult,
	ReserveAsset,
	UpsertBudgetMonth,
} from '../schemas/budget-month';

const url = 'budget-month';
const isMonth = (month: string) => /^\d{4}-\d{2}$/.test(month);

/**
 * What a write gives back. A refusal from the API (400, 404, 409) comes back as data, not as a
 * thrown error: in production Next hides a server action's error message, and the stone budget
 * needs it (the close says how many stones can still move).
 */
export type BudgetMonthResult<T> = { data: T } | { error: { status: number; message: string } };

async function refusalAsData<T>(call: () => Promise<T>): Promise<BudgetMonthResult<T>> {
	try {
		return { data: await call() };
	} catch (error: any) {
		const status = Number(error?.statusCode ?? error?.status);
		if (status >= 400 && status < 500) {
			const message = error?.response?.message ?? error?.message ?? '';
			return { error: { status, message: Array.isArray(message) ? message.join(', ') : String(message) } };
		}
		throw error;
	}
}

/** The caller's plan for a month (the API always answers for the logged-in user). */
export async function getBudgetMonth(month: string): Promise<BudgetMonthResponse> {
	if (!isMonth(month)) throw new Error('month must look like 2026-12');
	return await getMethod<BudgetMonthResponse>(url, month);
}

export async function putBudgetMonth(month: string, data: UpsertBudgetMonth): Promise<BudgetMonthResult<BudgetMonth>> {
	if (!isMonth(month)) throw new Error('month must look like 2026-12');
	return refusalAsData(() => sendJsonMethod<BudgetMonth>('PUT', `${url}/${month}`, data));
}

export async function closeBudgetMonth(month: string, data: CloseBudgetMonth): Promise<BudgetMonthResult<CloseBudgetMonthResult>> {
	if (!isMonth(month)) throw new Error('month must look like 2026-12');
	return refusalAsData(() => postMethod<CloseBudgetMonthResult>(`${url}/${month}/close`, data));
}

/** The caller's reserve asset, created as «Mi reserva» if they have none yet (accounts from before). */
export async function ensureReserve(): Promise<ReserveAsset> {
	return await postMethod<ReserveAsset>(`${url}/reserve`, {});
}

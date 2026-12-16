export type NotificationFrequency = 'daily' | 'weekly' | 'monthly';

/** User interface to reuse in schemas **/
export interface User {
	id: string;
	name: string;
	email: string;
	password: string;
	// role: string;
	balance: number;
	totalBudget: number;
	notificationFrequency: NotificationFrequency;
	mapLevel: string | null;
	/** the side picked at the map's fork: A = Sendero Norte (no debts), B = La cuesta del perro; null until answered */
	mapRoute?: "A" | "B" | null;
	/** which list of map steps mapLevel refers to: 2 = the trail map of 2026-12; null = the first map (translated on read) */
	mapVersion?: number | null;
	preferredCurrency: string;
	/** what one stone is worth in the stone budget; null until the first month is set up */
	stoneValue?: number | null;
	/** the asset the last month close sent the reserve to */
	reserveFinancialElementId?: string | null;
}

/** User State type to reuse in forms **/
export type UserState = {
	errors?: {
		name?: string[];
		email?: string[];
		password?: string[];
	};
	message?: string | null;
	formData?: {
		// Add this property
		name?: string;
		email?: string;
	};
};

/** Initial state for registration form validation and error handling */
export const initialUserState: UserState = {
	message: null,
	errors: {},
	formData: undefined,
};

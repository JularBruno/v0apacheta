'use server';

import { redirect } from 'next/navigation';
import { auth, signOut } from '@/auth';
import type { Session } from 'next-auth';
import { headers } from 'next/headers'

/**
 * @title url for dynamic env, based on how npm run was executed
 * @notes process.env.API_URL retrieves .env API_URL
 */
const urlDev = process.env.API_URL;

// session is auth method way of reaching its callbacks (auth from auth.config.ts) has some ways of retrieving user logged
export async function getSession(): Promise<Session | null> {
	return await auth();
}


/**
 * Error: Cookies can only be modified in a Server Action or Route Handler.
 * Meaning that I attempted to a function for logout but it doesnt work
 * redirecting only in function doesnt work either
 * the current solution was the only working one
 */
/*
async function handleAuthError() {
	// Sign out to clear the session
	await signOut({ redirect: false });
	// Now redirect - this is safe because signOut cleared everything
	redirect('/login?expired=true');
}
*/


/**
 * @title getMethod without session required for unstable_cache 
 * @param url - url to get from
 * @param session - SESSION called from getSession since when use cache cant call await
 * @param id - id to add to url if required
 * @returns response or error
 * removed trycatch wrapping because of next redirect error
 */
export async function getMethodWithoutSession<T>(
	url: string,
	session: Session | null,
	id?: string | number,
): Promise<T> {
	const endpoint = id ? `${urlDev}/${url}/${id}` : `${urlDev}/${url}`;

	// super useful for testing cached endpoints
	// console.log('about to fetch ', endpoint);

	const response = await fetch(endpoint, {
		method: 'GET',
		headers: {
			Authorization: `Bearer ${session?.accessToken}`,
			'Content-Type': 'application/json',
		},
	});

	// not sure about this but middleware does weird validations
	if (response.status === 401) {
		await signOut({ redirect: false });
		redirect('/login?expired=true');
	}

	if (!response.ok) {
		throw new Error(`HTTP error! status: ${response.status}`);
	}

	const data = await response.json();
	return data;
}


/**
 * @title Default getMethod
 * @param url - url to get from
 * @param id - id to add to url if required
 * @returns response or error
 * removed trycatch wrapping because of next redirect error
 */
export async function getMethod<T>(
	url: string,
	id?: string | number,
): Promise<T> {
	const session = await getSession();

	const endpoint = id ? `${urlDev}/${url}/${id}` : `${urlDev}/${url}`;

	console.log('get method ', endpoint);

	const response = await fetch(endpoint, {
		method: 'GET',
		headers: {
			Authorization: `Bearer ${session?.accessToken}`,
			'Content-Type': 'application/json',
		},
	});

	if (response.status === 401) {
		await signOut({ redirect: false });
		redirect('/login?expired=true');
	}

	if (!response.ok) {
		throw new Error(`HTTP error! status: ${response.status}`);
	}

	const data = await response.json();
	return data;
}

/**
 * @title Default postMethod
 * @param url - url to post to
 * @param body - body to post (Remmember to include user id)
 * @param requiresAuth - IF requires authentication, default true but for registering it was required to false
 * @returns response or error
 */
export async function postMethod<T>(
	url: string,
	body?: object,
	requiresAuth: boolean = true, // Add flag for auth requirement
): Promise<T> {
	// Only check session for authenticated endpoints
	if (requiresAuth) {
		const session = await getSession();

		if (!session?.user?.id || !session?.accessToken) {
			await signOut({ redirect: false });
			redirect('/login?expired=true');
		}
	}

	try {
		// Build headers conditionally
		const headers: Record<string, string> = {
			'Content-Type': 'application/json',
		};

		if (requiresAuth) {
			const session = await getSession();
			headers['Authorization'] = `Bearer ${session?.accessToken}`;
		}

		const response = await fetch(`${urlDev}/${url}`, {
			method: 'POST',
			headers,
			body: JSON.stringify(body),
		});

		// response 401 redirect to login when session expired
		if (response.status === 401) {
			await signOut({ redirect: false });
			redirect('/login?expired=true');
		}

		if (!response.ok) {
			const errorData = await response.json();

			// Create proper error object with all data
			const error = new Error(errorData.message || 'API Error') as any;
			error.statusCode = errorData.statusCode || response.status;
			error.status = response.status;
			error.response = errorData;

			throw error;
		}

		return await response.json();
	} catch (error: any) {
		// Don't modify the error, just re-throw it
		throw error;
	}
}

/**
 * @title Default putMethod
 * @param url - url to post to
 * @param body - body to post (Remmember to include user id)
 * @param id - id of object to update
 * @returns response or error
 */
export async function putMethod<T>(
	url: string,
	id: string,
	body?: object,
): Promise<T> {
	try {
		// Only check session for authenticated endpoints
		const session = await getSession();
		if (!session?.user?.id || !session?.accessToken) {
			await signOut({ redirect: false });
			redirect('/login?expired=true');
		}

		console.log(`${urlDev}/${url}/${id}`);
		console.log(body);

		const response = await fetch(`${urlDev}/${url}/${id}`, {
			method: 'PATCH',
			headers: {
				Authorization: `Bearer ${session?.accessToken}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (response.status === 401) {
			await signOut({ redirect: false });
			redirect('/login?expired=true');
		}

		if (!response.ok) {
			const errorData = await response.json();

			// Create proper error object with all data
			const error = new Error(errorData.message || 'API Error') as any;
			error.statusCode = errorData.statusCode || response.status;
			error.status = response.status;
			error.response = errorData;

			throw error;
		}

		return await response.json();
	} catch (error: any) {
		// Don't modify the error, just re-throw it
		throw error;
	}
}

/**
 * @title PUT (or another verb) with a JSON body, to a full path
 * @notes putMethod sends PATCH to url/id; the stone budget saves a whole month with PUT
 * @param method - HTTP verb
 * @param url - path after the API root
 * @param body - JSON body
 * @returns response or error (with statusCode and the API's response, like postMethod)
 */
export async function sendJsonMethod<T>(
	method: 'PUT' | 'POST' | 'PATCH',
	url: string,
	body?: object,
): Promise<T> {
	const session = await getSession();
	if (!session?.user?.id || !session?.accessToken) {
		await signOut({ redirect: false });
		redirect('/login?expired=true');
	}

	const response = await fetch(`${urlDev}/${url}`, {
		method,
		headers: {
			Authorization: `Bearer ${session?.accessToken}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(body),
	});

	if (response.status === 401) {
		await signOut({ redirect: false });
		redirect('/login?expired=true');
	}

	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		const error = new Error(errorData.message || 'API Error') as any;
		error.statusCode = errorData.statusCode || response.status;
		error.status = response.status;
		error.response = errorData;
		throw error;
	}

	return await response.json();
}

/**
 * @title Default deleteMethod
 * @param url - url to object for deletion
 * @param id - id to identify object
 * @returns response or error
 */
export async function deleteMethod<T>(url: string, id: string): Promise<T | null> {
	const session = await getSession();

	if (!session?.user?.id || !session?.accessToken) {
		await signOut({ redirect: false });
		redirect('/login?expired=true');
	}

	try {
		console.log(`${urlDev}/${url}/${id}`);

		const response = await fetch(`${urlDev}/${url}/${id}`, {
			method: 'DELETE',
			headers: {
				Authorization: `Bearer ${session?.accessToken}`,
				'Content-Type': 'application/json',
			},
		});

		if (response.status === 401) {
			await signOut({ redirect: false });
			redirect('/login?expired=true');
		}

		const text = await response.text();
		return text ? JSON.parse(text) : null;
	} catch (error) {
		throw error;
	}
}

import { MonthlyExpenses } from "@/lib/schemas/movement";
import { availableColors } from "@/lib/quick-spend-constants";

/**
 * Shapes `GET /movement/monthly` (a year of expenses summed per UTC month and
 * category) into what the monthly flower chart in Historial draws: 12 months,
 * one series per category, the smallest folded into "Otras".
 */

export const OTHER_SERIES_ID = "otras";
export const NO_CATEGORY_ID = "sin-categoria";

/** More categories than this and the smallest ones fold into "Otras". */
export const MAX_SERIES = 7;

const OTHER_COLOR = "#cbd5e1"; // slate-300: lighter than any category color
const NO_CATEGORY_COLOR = "#9ca3af"; // gray-400

export type CategorySeries = { id: string; name: string; color: string; total: number };

export type MonthBucket = {
	/** 0 = January */
	month: number;
	total: number;
	/** amount per series id; a series with nothing that month is absent */
	values: Record<string, number>;
};

export type MonthlyByCategory = {
	year: number;
	/** biggest yearly total first, "Otras" last */
	series: CategorySeries[];
	/** always 12, January first */
	months: MonthBucket[];
	total: number;
	/** the biggest single month+category amount: the chart's full radius */
	max: number;
};

export function monthlyExpensesByCategory(data: MonthlyExpenses | undefined, year: number, maxSeries = MAX_SERIES): MonthlyByCategory {
	const info = new Map((data?.categories ?? []).map((c) => [c.id, c]));
	const categories = new Map<string, CategorySeries>();
	const perMonth: Array<Map<string, number>> = Array.from({ length: 12 }, () => new Map());

	for (const row of data?.months ?? []) {
		if (!(row.month >= 1 && row.month <= 12) || !(row.total > 0)) continue;
		const id = row.categoryId ?? NO_CATEGORY_ID;
		let series = categories.get(id);
		if (!series) {
			const category = row.categoryId ? info.get(row.categoryId) : undefined;
			series = {
				id,
				name: category ? `${category.name}${category.deletedAt ? " (borrada)" : ""}` : "Sin categoría",
				color: availableColors.find((c) => c.id === category?.color)?.hex ?? NO_CATEGORY_COLOR,
				total: 0,
			};
			categories.set(id, series);
		}
		series.total += row.total;

		const month = perMonth[row.month - 1];
		month.set(id, (month.get(id) ?? 0) + row.total);
	}

	const ranked = [...categories.values()].sort((a, b) => b.total - a.total);

	// fold the tail into "Otras" only when it saves a slot (one leftover keeps its own name)
	let series = ranked;
	let folded = new Set<string>();
	if (ranked.length > maxSeries) {
		const kept = ranked.slice(0, maxSeries - 1);
		const rest = ranked.slice(maxSeries - 1);
		folded = new Set(rest.map((s) => s.id));
		series = [
			...kept,
			{ id: OTHER_SERIES_ID, name: "Otras", color: OTHER_COLOR, total: rest.reduce((sum, s) => sum + s.total, 0) },
		];
	}

	let max = 0;
	const months: MonthBucket[] = perMonth.map((amounts, month) => {
		const values: Record<string, number> = {};
		let total = 0;
		for (const [id, amount] of amounts) {
			const key = folded.has(id) ? OTHER_SERIES_ID : id;
			values[key] = (values[key] ?? 0) + amount;
			total += amount;
		}
		for (const v of Object.values(values)) max = Math.max(max, v);
		return { month, total, values };
	});

	return {
		year,
		series,
		months,
		total: months.reduce((sum, m) => sum + m.total, 0),
		max,
	};
}

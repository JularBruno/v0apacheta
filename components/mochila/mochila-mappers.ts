/**
 * Between the dashboard's data and the Mochila's: categories with this month's budget, tags,
 * and the movement the API takes. Pure, so they're tested without the dashboard around them.
 */
import type { Category, CategoryBudget } from "@/lib/schemas/category"
import type { Movement } from "@/lib/schemas/movement"
import type { Tags } from "@/lib/schemas/tag"

import type { MochilaCategory, MochilaEntry, MochilaTag } from "./mochila-model"

/** Dashboard categories plus this month's budget and total, as the backpack's gear. */
export function toMochilaCategories(cats: Category[], budgeted: CategoryBudget[]): MochilaCategory[] {
	const month = new Map(budgeted.map((b) => [b.id, b]))
	return cats.map((c) => {
		const b = month.get(c.id)
		// Postgres sums and decimals can arrive as strings
		return { id: c.id, name: c.name, icon: c.icon, type: c.type, budget: Number(b?.budget) || 0, spent: Number(b?.totalExpenses) || 0 }
	})
}

export function toMochilaTags(tags: Tags[]): MochilaTag[] {
	return tags
		.filter((t): t is Tags & { id: string } => !!t.id)
		.map((t) => ({ id: t.id, name: t.name, categoryId: t.categoryId, amount: Number(t.amount) || 0, updatedAt: t.updatedAt }))
}

/** What the API takes, from what the backpack hands over. Same shape QuickSpendCard posts. */
export function toMovement(entry: MochilaEntry, financialElementId?: string): Movement {
	return {
		type: entry.type,
		categoryId: entry.categoryId,
		tagId: entry.tagId,
		tagName: entry.tagName,
		description: entry.tagName,
		amount: entry.amount,
		createdAt: entry.date?.toISOString(),
		...(financialElementId ? { financialElementId } : {}),
	}
}

"use client"

import { useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { Map as MapIcon, TrendingDown, TrendingUp, Wallet } from "lucide-react"

import CategoryCard from "@/components/budget/category-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { copy, money } from "@/lib/piedras/copy"
import { TxType } from "@/lib/schemas/definitions"
import { cn } from "@/lib/utils"

import type { PiedrasCategory } from "./piedras-mappers"
import { incomeTotal, looseStones, monthName, stonesOf, type Plan } from "./piedras-model"

/**
 * The budget page as it was before the stones (Total / Gastado / Restante, the incomes and a
 * budget per category), on the same plan: what you type here goes to the piles. A category's
 * budget becomes whole stones (rounded, and never more than the loose stones allow); an income
 * stays exactly as typed. "Volver a las piedras" goes back.
 */
export function Anterior({
	month,
	plan,
	categories,
	spent,
	onSetPile,
	onSetIncome,
	onBack,
	chart,
	reminders,
}: {
	/** 'YYYY-MM' */
	month: string
	plan: Plan
	categories: PiedrasCategory[]
	/** spending per expense category in `month` */
	spent: Record<string, number>
	onSetPile: (categoryId: string, stones: number) => void
	onSetIncome: (categoryId: string, amount: number) => void
	onBack: () => void
	/** the spending chart, where the old page had it */
	chart?: ReactNode
	/** the payment reminders, where the old page had them */
	reminders?: ReactNode
}) {
	const { toast } = useToast()
	const v = plan.stoneValue
	const name = monthName(month)
	// a budget typed again remounts its input, so it shows what was saved (whole stones)
	const [typedAgain, setTypedAgain] = useState<Record<string, number>>({})

	const budgetOf = (c: PiedrasCategory) =>
		c.type === TxType.INCOME ? plan.incomes.find((i) => i.categoryId === c.id)?.amount ?? 0 : stonesOf(plan, c.id) * v
	const rows = categories.map((c) => ({
		id: c.id,
		name: c.name,
		icon: c.icon,
		type: c.type,
		color: c.color ?? "bg-gray-500",
		budget: budgetOf(c),
		totalExpenses: c.type === TxType.INCOME ? c.spent : spent[c.id] ?? 0,
	}))

	// biggest first, as the old page did; the order stays put while you type
	const order = useRef<string[] | null>(null)
	if (!order.current && rows.length) order.current = [...rows].sort((a, b) => b.budget - a.budget).map((r) => r.id)
	const at = new Map((order.current ?? []).map((id, i) => [id, i]))
	const sorted = [...rows].sort((a, b) => (at.get(a.id) ?? 1e9) - (at.get(b.id) ?? 1e9))
	const incomes = sorted.filter((r) => r.type === TxType.INCOME)
	const expenses = sorted.filter((r) => r.type === TxType.EXPENSE)

	const total = incomeTotal(plan)
	const spentTotal = expenses.reduce((sum, r) => sum + r.totalExpenses, 0)
	const left = total - spentTotal
	const distributedStones = plan.piles.reduce((sum, p) => sum + p.stones, 0)

	function save(id: string, value: number) {
		const row = rows.find((r) => r.id === id)
		if (!row) return
		const amount = Math.max(0, Math.round(value || 0))
		if (row.type === TxType.INCOME) {
			if (amount === row.budget) return
			onSetIncome(id, amount)
			toast({ title: copy.anterior.saved, description: copy.anterior.incomeSaved(row.name, amount), variant: "success" })
			return
		}
		const now = stonesOf(plan, id)
		const want = Math.round(amount / v)
		const got = want > now ? now + Math.min(want - now, Math.max(0, looseStones(plan))) : want
		setTypedAgain((m) => ({ ...m, [id]: (m[id] ?? 0) + 1 }))
		if (amount === row.budget) return
		onSetPile(id, want)
		const description =
			got < want
				? copy.anterior.pileCapped(row.name, got, v)
				: got * v !== amount
					? copy.anterior.pileRounded(row.name, got, v)
					: copy.anterior.pileSaved(row.name, got, v)
		toast({ title: copy.anterior.saved, description, variant: "success" })
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
				<p className="text-sm text-gray-700">{copy.anterior.banner}</p>
				<Button type="button" onClick={onBack} className="shrink-0">
					{copy.anterior.back}
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Wallet className="w-5 h-5 text-primary-600" /> {copy.anterior.title(name)}
					</CardTitle>
				</CardHeader>
				<CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
					<div className="text-center">
						<p className="text-sm text-gray-500">{copy.anterior.total}</p>
						<p className="text-2xl font-bold text-gray-900">{money(total)}</p>
					</div>
					<div className="text-center">
						<p className="text-sm text-gray-500">{copy.anterior.spent}</p>
						<p className="text-2xl font-bold text-gray-900">{money(spentTotal)}</p>
					</div>
					<div className="text-center">
						<p className="text-sm text-gray-500">{copy.anterior.left}</p>
						<p className={cn("text-2xl font-bold", left >= 0 ? "text-emerald-700" : "text-amber-700")}>{money(left)}</p>
					</div>
				</CardContent>
			</Card>

			{chart}

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<TrendingUp className="w-5 h-5 text-emerald-600" /> {copy.anterior.incomes}
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					{incomes.map((row) => (
						<CategoryCard key={`${row.id}:${row.budget}:${typedAgain[row.id] ?? 0}`} category={row} kind="income" updateCategoryBudget={save} />
					))}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="flex flex-col gap-1">
						<span className="flex items-center gap-2">
							<TrendingDown className="w-5 h-5 text-gray-600" /> {copy.anterior.expenses(name)}
						</span>
						<span className="text-base font-medium text-gray-600">{copy.anterior.distributed(distributedStones * v, distributedStones)}</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<p className="text-sm text-gray-600">{copy.anterior.inStones(v)}</p>
					{expenses.map((row) => (
						<CategoryCard key={`${row.id}:${row.budget}:${typedAgain[row.id] ?? 0}`} category={row} kind="expense" updateCategoryBudget={save} />
					))}
				</CardContent>
			</Card>

			{reminders}

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>{copy.anterior.historyTitle}</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-gray-600">
							{copy.anterior.history} <Link href="/dashboard/historial" className="font-medium underline">{copy.anterior.historyLink}</Link>
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>{copy.anterior.trailTitle}</CardTitle>
					</CardHeader>
					<CardContent className="flex flex-col items-center text-center">
						<MapIcon className="w-16 h-16 text-primary-600 mb-4" />
						<p className="text-gray-600 mb-4">{copy.anterior.trail}</p>
						<Link href="/dashboard/mapa" className="w-full">
							<Button className="w-full">{copy.anterior.trailLink}</Button>
						</Link>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}

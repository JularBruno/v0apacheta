"use client"

import type { ReactNode } from "react"

import { GearStamp } from "@/components/mochila/gear-icons"
import { mochilaPalette } from "@/components/mochila/palette"
import { copy, GROUP_NAME, money } from "@/lib/piedras/copy"
import { TxType } from "@/lib/schemas/definitions"
import { cn } from "@/lib/utils"

import { stoneClass, tintStyle } from "./heap"
import type { PiedrasCategory } from "./piedras-mappers"
import { GROUPS, incomeTotal, looseStones, pileState, RESERVE, type Plan } from "./piedras-model"
import styles from "./piedras.module.css"

/**
 * "Distribución": the same piles in pesos. What comes in goes first and is typed freely; expense
 * budgets move a whole stone at a time (so there is one truth). `children` goes below (chart,
 * payment reminders).
 */
export function Numeros({
	plan,
	categories,
	spent,
	onStep,
	onIncome,
	children,
}: {
	plan: Plan
	categories: PiedrasCategory[]
	spent: Record<string, number>
	onStep: (id: string, d: 1 | -1) => void
	onIncome: (categoryId: string, amount: number) => void
	children?: ReactNode
}) {
	const v = plan.stoneValue
	const byId = new Map(categories.map((c) => [c.id, c]))
	// every income category, typed or not (setting up the month in pesos starts here)
	const incomeCats = categories.filter((c) => c.type === TxType.INCOME)
	const amountOf = (id: string) => plan.incomes.find((i) => i.categoryId === id)?.amount ?? 0
	const loose = looseStones(plan)
	const spentAll = plan.piles.reduce((sum, p) => sum + (spent[p.categoryId] ?? 0), 0)
	// what's left in the piles plus the loose stones, in exact pesos (the band counts whole stones)
	const left = plan.piles.reduce((sum, p) => sum + Math.max(0, p.stones * v - (spent[p.categoryId] ?? 0)), 0) + Math.max(0, loose) * v

	const row = (id: string, ci: number) => {
		const reserve = id === RESERVE
		const c = byId.get(id)
		const name = reserve ? copy.reserve.name : c?.name ?? ""
		const stones = reserve ? plan.reserveStones : plan.piles.find((p) => p.categoryId === id)?.stones ?? 0
		const budget = stones * v
		const used = reserve ? 0 : spent[id] ?? 0
		const state = pileState(stones, used, v)
		const owe = Math.max(0, used - budget)
		const pct = budget > 0 ? Math.min(100, Math.round((Math.min(used, budget) / budget) * 100)) : 0
		const line = reserve ? copy.numeros.reserved(budget) : owe > 0 ? copy.numeros.asks(owe, used) : copy.numeros.used(used, budget)
		const free = reserve ? stones : state.free
		return (
			<div key={id} className={styles.numRow}>
				<span className={mochilaPalette}>
					<GearStamp icon={reserve ? "PiggyBank" : c?.icon ?? "Wallet"} className={cn(styles.stamp30, reserve && styles.reserveStamp)} />
				</span>
				<div className={styles.numText}>
					<div className={styles.numName}>
						<span className={styles.dot} style={tintStyle(reserve ? null : c?.tint)} aria-hidden="true">
							<span className={cn(stoneClass(ci, ci, reserve ? "reserve" : "whole"), styles.still)} style={{ left: 6, top: 9 }} />
						</span>
						<b className={styles.whoName}>{name}</b>
					</div>
					<span className={cn(styles.mono, owe > 0 && styles.asks)} style={{ fontSize: 12 }}>{line}</span>
					<span className={styles.bar}><i className={owe > 0 ? styles.over : undefined} style={{ width: `${reserve ? 0 : owe > 0 ? 100 : pct}%` }} /></span>
				</div>
				<div className={styles.pms}>
					<button type="button" className={styles.pm} disabled={free <= 0} aria-label={copy.numeros.dec(name)} onClick={() => onStep(id, -1)}>−</button>
					<button type="button" className={styles.pm} disabled={loose <= 0} aria-label={copy.numeros.inc(name)} onClick={() => onStep(id, 1)}>+</button>
				</div>
			</div>
		)
	}

	const segs = plan.piles.filter((p) => (spent[p.categoryId] ?? 0) > 0)
	let ci = 0
	return (
		<>
			<div className={styles.totals}>
				{[
					[copy.numeros.totals.in, incomeTotal(plan), false],
					[copy.numeros.totals.spent, spentAll, false],
					[copy.numeros.totals.left, left, true],
				].map(([label, value, ok]) => (
					<div key={label as string} className={styles.totalCell}>
						<span className={styles.totalLabel}>{label as string}</span>
						<b className={cn(styles.totalValue, ok && styles.ok)}>{money(value as number)}</b>
					</div>
				))}
			</div>
			<div style={{ display: "flex", flexDirection: "column", paddingTop: 14 }}>
				<b style={{ fontSize: 15, paddingBottom: 6 }}>{copy.numeros.incomes}</b>
				{incomeCats.map((c) => (
					<div key={c.id} className={styles.incomeRow} style={{ borderTop: "1px solid var(--line)", borderBottom: 0 }}>
						<span className={mochilaPalette}><GearStamp icon={c.icon} className={styles.stamp30} /></span>
						<span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600 }}>{c.name}</span>
						<AmountInput label={copy.entra.nameLabel(c.name)} value={amountOf(c.id)} onChange={(amount) => onIncome(c.id, amount)} />
					</div>
				))}
			</div>
			{segs.length > 0 && (
				<div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "12px 0 4px" }}>
					<b style={{ fontSize: 15 }}>{copy.numeros.barTitle}</b>
					<div className={styles.segs} aria-hidden="true">
						{segs.map((p) => (
							<span key={p.categoryId} className={styles.seg} style={{ flex: `${spent[p.categoryId]} 1 0`, background: byId.get(p.categoryId)?.tint ?? "#6b4a33" }} />
						))}
					</div>
					<span className={cn(styles.hint, styles.mono)}>{copy.numeros.barHint}</span>
				</div>
			)}
			{GROUPS.map((g) => (
				<div key={g} style={{ display: "flex", flexDirection: "column", paddingTop: 14 }}>
					<b style={{ fontSize: 15, paddingBottom: 6 }}>{GROUP_NAME[g]}</b>
					{plan.piles.filter((p) => p.group === g).map((p) => row(p.categoryId, ci++))}
					{g === "flexible" && row(RESERVE, ci++)}
				</div>
			))}
			{children}
		</>
	)
}

/** "$ 1.200.000": an amount typed with the keyboard's digits, shown with Argentine grouping. */
export function AmountInput({ label, value, onChange }: { label: string; value: number; onChange: (amount: number) => void }) {
	return (
		<label className={styles.money}>
			$
			<input
				className={cn(styles.in, styles.amt)}
				type="text"
				inputMode="numeric"
				aria-label={label}
				value={value ? value.toLocaleString("es-AR") : ""}
				onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 11)) || 0)}
			/>
		</label>
	)
}

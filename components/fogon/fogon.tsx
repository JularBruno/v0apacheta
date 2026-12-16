"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { useDashboard } from "@/app/dashboard/dashboardContext"
import Mochila from "@/components/mochila/mochila"
import { fmt } from "@/components/mochila/mochila-model"
import type { MochilaHandle } from "@/components/mochila/mochila-view"
import { getDateStringsForFilter, getLastNMonths } from "@/lib/dateUtils"
import { fogon } from "@/lib/fogon/fogon-model"
import { useMovements } from "@/lib/hooks/use-movements"
import { TxType } from "@/lib/schemas/definitions"
import type { Movement } from "@/lib/schemas/movement"

import type { FireHandle } from "./fire"
import { FogonView } from "./fogon-view"

/**
 * Visits to the fogón, on this device (a convenience: storage may be missing). A visit lasts
 * 30 minutes, so going to another page and back doesn't count as a new one: "desde tu última
 * visita" compares against the start of the visit before this one.
 */
const VISIT_KEY = "apacheta.fogon.visit"
const PREV_VISIT_KEY = "apacheta.fogon.prevVisit"
const VISIT_MS = 30 * 60 * 1000

function readPreviousVisit(now: Date): Date | undefined {
	const parse = (s: string | null) => (s && !Number.isNaN(Date.parse(s)) ? new Date(s) : undefined)
	const current = parse(window.localStorage.getItem(VISIT_KEY))
	if (current && now.getTime() - current.getTime() < VISIT_MS) return parse(window.localStorage.getItem(PREV_VISIT_KEY))
	// a new visit: the one that just ended becomes the previous one
	if (current) window.localStorage.setItem(PREV_VISIT_KEY, current.toISOString())
	else window.localStorage.removeItem(PREV_VISIT_KEY)
	window.localStorage.setItem(VISIT_KEY, now.toISOString())
	return current
}

/**
 * The fogón wired to the dashboard: the budget and this month's totals from `useDashboard`,
 * the last month of movements for the habit, and the Mochila to log. Logging updates the same
 * caches the page reads, so the fire, the firewood and the forecast follow each movement.
 */
export default function FogonPage() {
	const { user, loadingUser, budgetedCats, budgetLoading } = useDashboard()
	const filters = useMemo(() => {
		const { start, end } = getLastNMonths(1)
		return getDateStringsForFilter(start, end)
	}, [])
	const { data: movements = [], isLoading: loadingMovements } = useMovements(filters)
	const packRef = useRef<MochilaHandle>(null)
	const fireRef = useRef<FireHandle>(null)

	const [lastVisit, setLastVisit] = useState<Date | undefined>()
	useEffect(() => {
		try {
			setLastVisit(readPreviousVisit(new Date()))
		} catch {
			// no storage (private window): no "desde tu última visita"
		}
	}, [])

	// "now" for the page: refreshed every minute so the day, the nights and the habit roll over
	const [now, setNow] = useState(() => new Date())
	useEffect(() => {
		const id = setInterval(() => setNow(new Date()), 60_000)
		return () => clearInterval(id)
	}, [])

	const data = useMemo(() => {
		if (loadingUser || budgetLoading || loadingMovements) return undefined
		const month = budgetedCats.map((c) => ({ name: c.name, type: c.type, budget: Number(c.budget) || 0, spent: Number(c.totalExpenses) || 0 }))
		const sum = (type: TxType) => month.filter((c) => c.type === type).reduce((a, c) => a + c.spent, 0)
		return fogon({
			now,
			budget: Number(user?.totalBudget) || 0,
			monthSpent: sum(TxType.EXPENSE),
			monthIncome: sum(TxType.INCOME),
			movements: movements.map((m) => ({ createdAt: m.createdAt, type: m.type, amount: Number(m.amount) || 0 })),
			categories: month,
			lastVisit,
			money: fmt,
		})
	}, [now, user, loadingUser, budgetedCats, budgetLoading, movements, loadingMovements, lastVisit])

	function onLog(type: TxType) {
		packRef.current?.open(type)
		document.getElementById("fogon-mochila")?.scrollIntoView({ behavior: "smooth", block: "start" })
	}

	// every movement feeds the fire; a gasto throws firewood in, so it flares higher. "now" moves
	// up too, so the habit counts the movement right away and a low fire relights
	function onAdd(movement: Movement) {
		setNow(new Date())
		fireRef.current?.kick(movement.type === TxType.EXPENSE ? 1 : 0.7)
	}
	const pack = <Mochila ref={packRef} onAdd={onAdd} />

	return <FogonView data={data} money={fmt} onLog={onLog} pack={pack} fireRef={fireRef} />
}

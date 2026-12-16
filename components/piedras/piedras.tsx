"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { useDashboard } from "@/app/dashboard/dashboardContext"
import { GearStamp } from "@/components/mochila/gear-icons"
import { mochilaPalette } from "@/components/mochila/palette"
import { QuickSpendCategoryDialogs } from "@/components/movements/quick-spend-category-dialogs"
import { useBudget } from "@/lib/hooks/use-budget"
import { refreshSharedBudgets, useBudgetMonth, useCloseBudgetMonth, useSaveBudgetMonth } from "@/lib/hooks/use-budget-month"
import { useCreateFinancialElement } from "@/lib/hooks/use-create-financial-element"
import { useFinancialElements } from "@/lib/hooks/use-financial-elements"
import { copy } from "@/lib/piedras/copy"
import type { CloseBudgetMonth } from "@/lib/schemas/budget-month"
import { FinancialElementType, TxType } from "@/lib/schemas/definitions"

import { draftPlan, planFromApi, referenceFrom, spentByCategory, toPayload, toPiedrasCategories, withCategories } from "./piedras-mappers"
import { argentinaMonth, isClosable, looseStones, monthRange, shiftMonth, type Group, type Plan } from "./piedras-model"
import { ReservaDialog } from "@/components/reserva/reserva-dialog"
import { PiedrasView, type PiedrasHandle, type PiedrasMode, type Vista } from "./piedras-view"
import styles from "./piedras.module.css"

const SAVE_DELAY = 600

/**
 * The stone budget wired to the dashboard and the API. Which screen it shows:
 * - last month still open: its close first ("Después" sets it aside);
 * - this month never started: the setup (from its draft, last month or today's budgets);
 * - this month running: the piles (or "Distribución"), with the close from its last day on;
 * - this month closed: the way to set up the next one.
 * Must render inside DashboardProvider.
 */
export default function Piedras({
	vista = "piedras",
	onVista,
	numbersExtra,
	chart,
	reminders,
}: {
	vista?: Vista
	onVista?: (vista: Vista) => void
	/** inside "Distribución", after the rows: links to Historial and the trail */
	numbersExtra?: ReactNode
	/** the spending chart: below "Distribución", and in the previous version */
	chart?: ReactNode
	/** the payment reminders: below "Distribución", and in the previous version */
	reminders?: ReactNode
}) {
	const { user, cats, allTags, budgetedCats, loadingCats, budgetLoading } = useDashboard()
	const today = argentinaMonth()
	const [target, setTarget] = useState(today)
	const before = shiftMonth(target, -1)
	const [closing, setClosing] = useState<string | null>(null)
	const [deferred, setDeferred] = useState(false)

	const targetQ = useBudgetMonth(target)
	const beforeQ = useBudgetMonth(before)
	const targetPlan = targetQ.data?.plan ?? null
	const beforePlan = beforeQ.data?.plan ?? null

	// the close of last month comes first, unless set aside
	const closeFor = closing ?? (beforePlan?.status === "open" && !deferred && target === today ? before : null)
	const closeQ = closeFor === before ? beforeQ : targetQ
	const closeRange = closeFor && closeFor !== today ? monthRange(closeFor) : null
	const { data: closeBudget = [] } = useBudget(closeRange?.start.toISOString(), closeRange?.end.toISOString())

	const categories = useMemo(() => toPiedrasCategories(cats, budgetedCats), [cats, budgetedCats])
	const closeCategories = useMemo(
		() => (closeRange ? toPiedrasCategories(cats, closeBudget) : categories),
		[closeRange, cats, closeBudget, categories],
	)

	let mode: PiedrasMode
	if (closeFor) mode = "close"
	else if (targetPlan?.status === "open") mode = "month"
	else if (targetPlan?.status === "closed") mode = "closed"
	else mode = "setup"
	const shownMonth = closeFor ?? target

	// ---------- saving: every change, at most every 600 ms; a pending one is sent on the way out ----------
	// Only real changes go out: the same plan as the last one saved (or the one the screen
	// started from) isn't sent again. A running month's save rewrites the category budgets the
	// rest of the app reads; they're refetched once, when the page is left.
	const queryClient = useQueryClient()
	const save = useSaveBudgetMonth()
	const [saveState, setSaveState] = useState<"idle" | "saving" | "error">("idle")
	const pending = useRef<{ month: string; plan: Plan } | null>(null)
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
	const saveRef = useRef(save)
	saveRef.current = save
	const lastSent = useRef<string | null>(null)
	const sharedStale = useRef(false)
	const alive = useRef(true)
	useEffect(() => {
		alive.current = true
		return () => {
			alive.current = false
			if (sharedStale.current) refreshSharedBudgets(queryClient)
			sharedStale.current = false
		}
	}, [queryClient])

	const saved = useCallback((json: string, status: string) => {
		lastSent.current = json
		if (status !== "open") return
		// left the page before this save came back: refresh now
		if (alive.current) sharedStale.current = true
		else refreshSharedBudgets(queryClient)
	}, [queryClient])

	const flush = useCallback(async () => {
		if (timer.current) clearTimeout(timer.current)
		timer.current = null
		const next = pending.current
		pending.current = null
		if (!next) return
		// sharing out more than there is: the API would refuse it, the view already says so
		if (looseStones(next.plan) < 0) {
			setSaveState("idle")
			return
		}
		const data = toPayload(next.plan)
		const json = JSON.stringify(data)
		if (json === lastSent.current) {
			if (!pending.current) setSaveState("idle")
			return
		}
		try {
			const plan = await saveRef.current.mutateAsync({ month: next.month, data })
			saved(json, plan.status)
			if (!pending.current) setSaveState("idle")
		} catch {
			setSaveState("error")
		}
	}, [saved])

	const onChange = useCallback((plan: Plan) => {
		pending.current = { month: target, plan }
		setSaveState("saving")
		if (timer.current) clearTimeout(timer.current)
		timer.current = setTimeout(() => void flush(), SAVE_DELAY)
	}, [flush, target])

	useEffect(() => () => void flush(), [flush, target])

	const onStart = async (plan: Plan) => {
		pending.current = null
		if (timer.current) clearTimeout(timer.current)
		setSaveState("saving")
		try {
			const data = toPayload(plan, "open")
			const started = await save.mutateAsync({ month: target, data })
			saved(JSON.stringify(toPayload(plan)), started.status)
			setSaveState("idle")
		} catch {
			setSaveState("error")
		}
	}

	// ---------- the close ----------
	const closeMutation = useCloseBudgetMonth(closeFor ?? target)
	const onClose = async (dto: CloseBudgetMonth) => {
		// stay on the close until "Armar …", even once the month reads as closed
		setClosing(closeFor)
		return closeMutation.mutateAsync(dto)
	}
	const onDone = () => {
		const closed = closing ?? closeFor
		setClosing(null)
		setDeferred(false)
		// closing this month (on its last day) leads to setting up the next one
		if (closed === today || mode === "closed") setTarget(shiftMonth(closed ?? target, 1))
	}

	// the assets only matter for the close (where the reserve goes)
	const { data: patrimony } = useFinancialElements(mode === "close")
	const assets = useMemo(
		() => (patrimony?.elements ?? [])
			.filter((e) => e.type === FinancialElementType.ASSET && e.currency === (user?.preferredCurrency ?? "ARS"))
			.map((e) => ({ id: e.id, name: e.name })),
		[patrimony, user?.preferredCurrency],
	)
	const createAsset = useCreateFinancialElement()
	const onCreateAsset = async () => {
		const made = await createAsset.mutateAsync({
			name: copy.apartar.newAssetName,
			type: FinancialElementType.ASSET,
			currency: user?.preferredCurrency ?? "ARS",
		})
		return (made as unknown as { id: string }).id
	}

	// ---------- new categories, from the usual dialog with the Mochila's stamps ----------
	const viewRef = useRef<PiedrasHandle>(null)
	const [reserveOpen, setReserveOpen] = useState(false)
	const [createType, setCreateType] = useState<TxType | null>(null)
	const createGroup = useRef<Group | undefined>(undefined)

	// ---------- the plan the view starts from ----------
	const loading = loadingCats || budgetLoading || targetQ.isLoading || beforeQ.isLoading || !targetQ.data
	const initialPlan = useMemo<Plan | null>(() => {
		if (loading) return null
		if (mode === "close") {
			const plan = closeQ.data?.plan
			return plan ? withCategories(planFromApi(plan), categories) : null
		}
		if (mode === "month" || mode === "closed") return targetPlan ? withCategories(planFromApi(targetPlan), categories) : null
		return draftPlan({ categories, saved: targetPlan, previous: beforePlan, chosenStoneValue: user?.stoneValue })
		// the view keeps its own copy once it starts; only a new screen takes a new plan
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [loading, mode, shownMonth])

	// what the screen starts from counts as saved: opening the page sends nothing
	useEffect(() => {
		lastSent.current = initialPlan ? JSON.stringify(toPayload(initialPlan)) : null
	}, [initialPlan])

	if (targetQ.isError || beforeQ.isError) {
		return <div className={styles.root}><p className={styles.sub} style={{ padding: 20 }}>{copy.loadFailed}</p></div>
	}
	if (!initialPlan) {
		return <div className={styles.root} aria-busy="true"><p className={styles.sub} style={{ padding: 20 }}>{copy.loading}</p></div>
	}

	const reference = mode === "setup" ? referenceFrom(beforePlan, categories) : null
	const spent = spentByCategory(mode === "close" ? closeCategories : categories)

	return (
		<>
			<PiedrasView
				key={`${mode}:${shownMonth}`}
				ref={viewRef}
				month={shownMonth}
				mode={mode}
				categories={mode === "close" ? closeCategories : categories}
				spent={mode === "setup" ? {} : spent}
				initialPlan={initialPlan}
				reference={reference}
				reserveMoved={(mode === "close" ? closeQ.data?.reserveMoved : targetQ.data?.reserveMoved) ?? 0}
				onApartarReserva={() => setReserveOpen(true)}
				assets={assets}
				defaultAssetId={user?.reserveFinancialElementId}
				canClose={mode === "month" && isClosable(target)}
				onLater={closeFor === before && !closing ? () => setDeferred(true) : undefined}
				vista={vista}
				onVista={onVista}
				onChange={onChange}
				onStart={onStart}
				onStartClose={() => setClosing(target)}
				onClose={onClose}
				onCreateAsset={onCreateAsset}
				onCreateCategory={(type, group) => {
					createGroup.current = group
					setCreateType(type)
				}}
				onDone={onDone}
				saveState={saveState}
				numbersExtra={numbersExtra}
				chart={chart}
				reminders={reminders}
			/>
			<ReservaDialog open={reserveOpen} onOpenChange={setReserveOpen} />
			<QuickSpendCategoryDialogs
				allTags={allTags}
				showCreateCategory={createType !== null}
				setShowCreateCategory={(open) => {
					if (!open) setCreateType(null)
				}}
				newCatType={createType ?? TxType.EXPENSE}
				setNewCatType={setCreateType}
				showManageCategories={false}
				setShowManageCategories={() => {}}
				deleteCategory={() => {}}
				onCreated={(category) => {
					if (category.id && category.type === TxType.EXPENSE) viewRef.current?.joined(category.id, createGroup.current ?? "flexible")
				}}
				renderIcon={(icon) => (
					<span className={mochilaPalette}>
						<GearStamp icon={icon} />
					</span>
				)}
			/>
		</>
	)
}

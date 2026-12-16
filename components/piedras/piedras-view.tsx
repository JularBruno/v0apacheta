"use client"

import { Fragment, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref, type RefObject } from "react"
import { History, Pencil } from "lucide-react"

import { GearStamp } from "@/components/mochila/gear-icons"
import { mochilaPalette } from "@/components/mochila/palette"
import { copy, money, piedras } from "@/lib/piedras/copy"
import type { CloseBudgetMonth, CloseBudgetMonthResult } from "@/lib/schemas/budget-month"
import { TxType } from "@/lib/schemas/definitions"
import { cn } from "@/lib/utils"

import { FlightLayer, Heap, type StoneSpec } from "./heap"
import { AmountInput, Numeros } from "./numeros"
import { referenceStones, withCategories, type PiedrasCategory, type Reference } from "./piedras-mappers"
import {
	availableStones, carriedStones, dayOfMonth, incomeStones, incomeTotal, leftoverPreview, LOOSE, looseStones, monthName,
	overInfo, PILE_MAX, PILE_ROWS, pileState, planReducer, RESERVE, reservePending, ROW_MAX, ROW_ROWS, shiftMonth, stonesFor,
	stonesLeft, stonesOf, wholeStones, type Group, type Plan, type PlanAction,
} from "./piedras-model"
import { Anterior } from "./anterior"
import { AddSheet, ApartarSheet, NEW_ASSET, StoneValueField, ValueSheet } from "./sheets"
import styles from "./piedras.module.css"
import { useFlights } from "./use-flights"

export type PiedrasMode = "setup" | "month" | "close" | "closed"
export type Vista = "piedras" | "numeros" | "anterior"
type Step = "entra" | "fijo" | "resto"
type Stage = "end" | "gathered" | "moving" | "apartar" | "done"

export type PiedrasHandle = {
	/** a category was just created for this group: give it a row there */
	joined: (categoryId: string, group: Group) => void
}

export type PiedrasViewProps = {
	/** 'YYYY-MM' */
	month: string
	mode: PiedrasMode
	/** the user's categories (no system ones), with this month's budget and spending */
	categories: PiedrasCategory[]
	/** spending per expense category in `month` */
	spent: Record<string, number>
	initialPlan: Plan
	/** last month's piles (or today's budgets) to outline and copy while setting up */
	reference?: Reference
	/** money moved by hand to the reserve asset this month */
	reserveMoved?: number
	/**
	 * month: "Apartar $X" under the Reserva while its money is still in the balance (the pile is
	 * only a plan); the host opens the transfer to the reserve asset
	 */
	onApartarReserva?: () => void
	/** assets the reserve can go to (in the balance's currency) */
	assets?: Array<{ id: string; name: string }>
	defaultAssetId?: string | null
	/** month: offer the close (from the month's last day on) */
	canClose?: boolean
	/** close: the month after can't wait ("Después" sets this close aside) */
	onLater?: () => void
	vista?: Vista
	onVista?: (vista: Vista) => void
	/** every change of the plan (the host saves it, debounced) */
	onChange?: (plan: Plan) => void
	/** setup: "Empezar diciembre" */
	onStart?: (plan: Plan) => Promise<unknown> | void
	onStartClose?: () => void
	onClose?: (dto: CloseBudgetMonth) => Promise<CloseBudgetMonthResult>
	/** creates «Mi reserva» and gives back its id */
	onCreateAsset?: () => Promise<string>
	onCreateCategory?: (type: TxType, group?: Group) => void
	/** after a close: set up the next month */
	onDone?: () => void
	/** "saving" or "error" from the host's save */
	saveState?: "idle" | "saving" | "error"
	/** goes under the numbers view: the chart, payment reminders */
	numbersExtra?: ReactNode
	/** the spending chart: below "Distribución", and in the previous version */
	chart?: ReactNode
	/** the payment reminders: below "Distribución", and in the previous version */
	reminders?: ReactNode
	ref?: Ref<PiedrasHandle>
}

const STEPS: Step[] = ["entra", "fijo", "resto"]

/** From this width of the page the piles and "Distribución" sit side by side (desktop). */
const SPLIT_MIN = 800

/** Whether the view's host has room for two columns. Without ResizeObserver (jsdom): no. */
function useRoomForTwo(rootRef: RefObject<HTMLElement | null>, away: boolean) {
	const [wide, setWide] = useState(false)
	useEffect(() => {
		// `away`: the view isn't on screen (the previous version is); look again when it comes back
		const host = rootRef.current?.parentElement
		if (away || !host || typeof ResizeObserver === "undefined") return
		const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= SPLIT_MIN))
		observer.observe(host)
		return () => observer.disconnect()
	}, [rootRef, away])
	return wide
}
const STEP_GROUP: Record<Step, Group | null> = { entra: null, fijo: "fixed", resto: "flexible" }

export function PiedrasView({
	month,
	mode,
	categories,
	spent,
	initialPlan,
	reference = null,
	reserveMoved = 0,
	onApartarReserva,
	assets = [],
	defaultAssetId,
	canClose,
	onLater,
	vista = "piedras",
	onVista,
	onChange,
	onStart,
	onStartClose,
	onClose,
	onCreateAsset,
	onCreateCategory,
	onDone,
	saveState = "idle",
	numbersExtra,
	chart,
	reminders,
	ref,
}: PiedrasViewProps) {
	const rootRef = useRef<HTMLDivElement>(null)
	const { register, at, launch, later, flights } = useFlights(rootRef)
	const editableMode = mode === "setup" || mode === "month"
	// the budget page as it was, on the same plan (only while it can be changed)
	const anterior = vista === "anterior" && editableMode
	const wide = useRoomForTwo(rootRef, anterior)

	const [plan, setPlan] = useState(initialPlan)
	const planRef = useRef(plan)
	planRef.current = plan
	const dispatch = useCallback((action: PlanAction) => setPlan((p) => planReducer(p, action)), [])

	const [step, setStep] = useState<Step>("entra")
	const [incoming, setIncoming] = useState<Record<string, number>>({})
	const [back, setBack] = useState(0)
	const [empty, setEmpty] = useState(false)
	const [fresh, setFresh] = useState<string | null>(null)
	const [copied, setCopied] = useState(false)
	const [moved, setMoved] = useState<{ n: number; from: string; to: string } | null>(null)
	const [skip, setSkip] = useState<Record<string, number>>({})
	const [crumble, setCrumble] = useState<Record<string, Record<number, number>>>({})
	const [sheet, setSheet] = useState<{ group: Group } | null>(null)
	const [live, setLive] = useState("")
	const [busy, setBusy] = useState(false)
	const [valueOpen, setValueOpen] = useState(false)
	const [valueNote, setValueNote] = useState(false)

	// the close
	const [stage, setStage] = useState<Stage>("end")
	const [gathered, setGathered] = useState(false)
	const [toReserveN, setToReserveN] = useState(0)
	const [closeTo, setCloseTo] = useState<"reserve" | "next" | null>(null)
	const [apartar, setApartar] = useState({ n: 0, max: 0, asset: defaultAssetId ?? assets[0]?.id ?? NEW_ASSET, error: null as string | null })
	const [result, setResult] = useState<CloseBudgetMonthResult | null>(null)

	const name = monthName(month)
	const next = monthName(shiftMonth(month, 1))
	const prev = monthName(shiftMonth(month, -1))
	const v = plan.stoneValue
	const byId = useMemo(() => new Map(categories.map((c, i) => [c.id, { ...c, ci: i + 1 }])), [categories])
	const nameOf = (id: string) => (id === RESERVE ? copy.reserve.name : id === LOOSE ? copy.month.looseName : byId.get(id)?.name ?? "")
	const tintOf = (id: string) => (id === RESERVE ? null : byId.get(id)?.tint ?? null)
	const ciOf = (id: string) => (id === RESERVE ? 0 : byId.get(id)?.ci ?? 0)
	const refStones = useMemo(() => referenceStones(reference, v), [reference, v])
	const editable = editableMode

	// report every change of the plan (not the first render) so the host can save it
	const onChangeRef = useRef(onChange)
	onChangeRef.current = onChange
	const firstPlan = useRef(true)
	useEffect(() => {
		if (firstPlan.current) {
			firstPlan.current = false
			return
		}
		if (editable) onChangeRef.current?.(plan)
	}, [plan, editable])

	// a category created or deleted elsewhere: rows follow
	useEffect(() => {
		if (editable && categories.length) setPlan((p) => withCategories(p, categories))
	}, [categories, editable])

	useImperativeHandle(ref, () => ({
		joined: (categoryId, group) => {
			dispatch({ type: "join", categoryId, group })
			setFresh(categoryId)
			setSheet(null)
		},
	}), [dispatch])

	const bump = useCallback((id: string, d: number) => setIncoming((m) => ({ ...m, [id]: Math.max(0, (m[id] ?? 0) + d) })), [])

	// where a stone sits in a heap as drawn: heaps stop growing at PILE_MAX / ROW_MAX stones, so
	// past that a stone comes from (or lands on) the top of the drawn heap, never a slot above it
	const bandAt = useCallback((i: number, n: number) => at(LOOSE, Math.min(i, PILE_MAX - 1), Math.min(n, PILE_MAX), PILE_ROWS), [at])
	const rowAt = useCallback((id: string, i: number, n: number) => at(id, Math.min(i, ROW_MAX - 1), Math.min(n, ROW_MAX), ROW_ROWS), [at])

	// ---------- what's on screen ----------
	const loose = looseStones(plan)
	const over = mode === "month" ? overInfo(plan, spent, skip) : null
	const spentAll = useMemo(
		() => Object.fromEntries(categories.filter((c) => c.type === TxType.EXPENSE && (spent[c.id] ?? 0) > 0).map((c) => [c.id, spent[c.id]])),
		[categories, spent],
	)
	const leftover = mode === "close" ? leftoverPreview(plan, spentAll) : 0
	const pending = reservePending(plan, reserveMoved)

	/** the plan as drawn: after the close gathers, each pile keeps only its spent stones */
	const shown = useMemo<Plan>(() => {
		if (mode !== "close") return plan
		return {
			...plan,
			reserveStones: plan.reserveStones + toReserveN,
			piles: gathered ? plan.piles.map((p) => ({ ...p, stones: pileState(p.stones, spent[p.categoryId] ?? 0, v).used })) : plan.piles,
		}
	}, [mode, plan, gathered, toReserveN, spent, v])

	const inSetup = mode === "setup"
	// desktop: the piles on the left, "Distribución" always on the right (no tabs)
	const split = wide && editable
	// "Distribución" in place of the piles: the same plan in pesos (setup or month, on a phone)
	const numbers = vista === "numeros" && editable && !split
	const layoutN = (id: string) => {
		const stones = stonesOf(shown, id)
		if (inSetup) return Math.min(Math.max(stones, refStones[id] ?? 0), ROW_MAX)
		if (id === RESERVE) return Math.min(stones, ROW_MAX)
		return Math.min(Math.max(stones, stonesFor(spent[id] ?? 0, v)), ROW_MAX)
	}

	const rowStones = (id: string): StoneSpec[] => {
		const stones = stonesOf(shown, id)
		const arriving = incoming[id] ?? 0
		const n = layoutN(id)
		const out: StoneSpec[] = []
		const whole = id === RESERVE ? "reserve" : "whole"
		if (inSetup || id === RESERVE) {
			for (let i = 0; i < n; i++) out.push({ kind: i < stones - arriving ? whole : i < stones ? "hidden" : "mold" })
			return out
		}
		const st = pileState(stones, spent[id] ?? 0, v)
		const taken = st.used + st.owe
		for (let i = 0; i < n; i++) {
			if (i < st.free) out.push({ kind: "whole" })
			else if (i < stones) out.push(i >= stones - arriving ? { kind: "owe" } : { kind: "spent", crumble: crumble[id]?.[i] })
			else if (i < taken) out.push({ kind: "owe" })
			else out.push({ kind: "mold" })
		}
		return out
	}

	// ---------- the loose pile on top ----------
	let bandN = Math.max(0, loose)
	let drop = false
	if (inSetup && step === "entra") {
		bandN = availableStones(plan)
		drop = true
	} else if (mode === "close") {
		bandN = stage === "end" ? Math.max(0, loose) : closeTo === "reserve" ? 0 : leftover
	}
	const bandDrawn = Math.min(bandN, PILE_MAX)
	const bandStones: StoneSpec[] = Array.from({ length: bandDrawn }, (_, i) =>
		drop ? { kind: "drop", drop: ((i * 7) % 13) * 18 } : { kind: i >= bandDrawn - back ? "hidden" : "whole" })

	let bandLabel = ""
	let bandSub = ""
	let bandTone: string | undefined
	if (inSetup && step === "entra") {
		const fromIncome = incomeStones(plan)
		const carried = carriedStones(plan)
		const rest = incomeTotal(plan) - fromIncome * v
		bandLabel = copy.pile.fromIncome(bandN, v)
		bandSub = carried > 0 ? copy.pile.carried(carried, prev) : rest > 0 ? copy.pile.remainder(rest) : copy.pile.fromIncomeSub
	} else if (mode === "close") {
		if (stage === "end") {
			bandLabel = copy.pile.toGather
			bandSub = copy.pile.toGatherSub
		} else if (closeTo === "next") {
			bandLabel = copy.pile.toNext(bandN, next)
			bandSub = copy.pile.toNextSub(next)
		} else if (closeTo === "reserve") {
			bandLabel = copy.pile.toReserve
			bandSub = copy.pile.reserveSub(shown.reserveStones * v)
			bandTone = styles.ok
		} else {
			bandLabel = copy.pile.left(bandN)
			bandSub = money(bandN * v)
		}
	} else {
		bandLabel = copy.pile.loose(bandN)
		bandSub = loose < 0 ? copy.pile.overAssigned(-loose) : bandN > 0 ? copy.pile.looseMoney(bandN * v) : copy.pile.allPlaced
		if (loose === 0) bandTone = styles.ok
	}
	const showBand = mode !== "closed" && !numbers && !(mode === "month" && bandN <= 0)

	// ---------- moving stones ----------
	const announce = (text: string) => setLive(text)

	const addOne = useCallback((id: string) => {
		const p = planRef.current
		const L = looseStones(p)
		if (L <= 0) {
			stopRepeat()
			setEmpty(true)
			return
		}
		const stones = stonesOf(p, id)
		const from = bandAt(L - 1, L)
		const to = rowAt(id, stones, Math.max(stones + 1, refStones[id] ?? 0))
		bump(id, 1)
		dispatch({ type: "add", id })
		setEmpty(false)
		announce(copy.live.added(nameOf(id), stones + 1))
		launch(from, to, { look: { i: L - 1, ci: 0 }, onLand: () => bump(id, -1) })
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [bandAt, rowAt, bump, dispatch, launch, refStones])

	const removeOne = (id: string) => {
		const stones = stonesOf(plan, id)
		if (stones <= 0) return
		if (mode === "month" && id !== RESERVE && pileState(stones, spent[id] ?? 0, v).free <= 0) return
		const L = Math.max(0, loose)
		const from = rowAt(id, stones - 1, layoutN(id))
		const to = bandAt(L, L + 1)
		setBack((b) => b + 1)
		dispatch({ type: "remove", id })
		setEmpty(false)
		announce(copy.live.added(nameOf(id), stones - 1))
		launch(from, to, { look: { i: stones - 1, ci: ciOf(id), reserve: id === RESERVE }, tint: tintOf(id), onLand: () => setBack((b) => Math.max(0, b - 1)) })
	}

	// hold a pile (or its +) and stones keep coming
	const repeat = useRef<ReturnType<typeof setTimeout> | null>(null)
	function stopRepeat() {
		if (repeat.current) clearTimeout(repeat.current)
		repeat.current = null
	}
	const startRepeat = (id: string) => {
		stopRepeat()
		const tick = () => {
			if (!repeat.current) return
			addOne(id)
			if (repeat.current) repeat.current = setTimeout(tick, 105)
		}
		repeat.current = setTimeout(tick, 380)
	}
	useEffect(() => stopRepeat, [])

	const copyGroup = (group: Group) => {
		const before = plan
		const after = planReducer(before, { type: "copy", group, reference: refStones })
		const L = looseStones(before)
		const ids = [...after.piles.map((p) => p.categoryId), RESERVE]
		const adds = ids.map((id) => [id, stonesOf(after, id) - stonesOf(before, id)] as const).filter(([, d]) => d > 0)
		setIncoming((m) => {
			const out = { ...m }
			for (const [id, d] of adds) out[id] = (out[id] ?? 0) + d
			return out
		})
		setPlan(after)
		setCopied(true)
		setEmpty(false)
		let k = 0
		for (const [id, d] of adds) {
			const n = Math.max(stonesOf(after, id), refStones[id] ?? 0)
			for (let j = 0; j < d; j++) {
				launch(bandAt(L - 1 - k, L), rowAt(id, stonesOf(before, id) + j, n), {
					delay: k * 22, look: { i: L - 1 - k, ci: 0, reserve: id === RESERVE }, onLand: () => bump(id, -1),
				})
				k++
			}
		}
	}

	const moveFrom = (donor: string) => {
		if (!over) return
		const { id: o, n } = over
		const L = Math.max(0, loose)
		const donorFree = donor === LOOSE ? L : donor === RESERVE ? plan.reserveStones : pileState(stonesOf(plan, donor), spent[donor] ?? 0, v).free
		if (donorFree < n) return
		const oStones = stonesOf(plan, o)
		const oN = layoutN(o)
		bump(o, n)
		dispatch({ type: "move", from: donor, to: o, n })
		setMoved({ n, from: nameOf(donor), to: nameOf(o) })
		setValueNote(false)
		announce(copy.live.moved(n, nameOf(donor), nameOf(o)))
		for (let j = 0; j < n; j++) {
			const from = donor === LOOSE ? bandAt(L - 1 - j, L) : rowAt(donor, donorFree - 1 - j, layoutN(donor))
			const to = rowAt(o, oStones + j, oN)
			launch(from, to && { x: to.x, y: to.y - 5 }, {
				delay: j * 160,
				look: { i: donorFree - 1 - j, ci: donor === LOOSE ? 0 : ciOf(donor), reserve: donor === RESERVE },
				tint: donor === LOOSE ? null : tintOf(donor),
				onLand: () => {
					bump(o, -1)
					setCrumble((c) => ({ ...c, [o]: { ...(c[o] ?? {}), [oStones + j]: 60 } }))
				},
			})
		}
	}

	// ---------- the month: stones spent since you last looked crumble as you arrive ----------
	useEffect(() => {
		if (mode !== "month" || vista !== "piedras") return
		const key = `piedras:seen:${month}`
		const value = planRef.current.stoneValue
		let seen: Record<string, number> | null = null
		// a stone value changed since: every pile was recounted, nothing to crumble
		let recounted = false
		try {
			const stored = JSON.parse(localStorage.getItem(key) ?? "null")
			if (stored && typeof stored.v === "number") {
				if (stored.v === value) seen = stored.used
				else recounted = true
			} else seen = stored
		} catch {
			seen = null
		}
		const cr: Record<string, Record<number, number>> = {}
		const now: Record<string, number> = {}
		let order = 0
		for (const p of planRef.current.piles) {
			const st = pileState(p.stones, spent[p.categoryId] ?? 0, planRef.current.stoneValue)
			now[p.categoryId] = st.used
			const was = recounted ? st.used : Math.min(seen?.[p.categoryId] ?? 0, st.used)
			if (st.used > was) {
				const m: Record<number, number> = {}
				for (let i = st.free; i < st.free + (st.used - was); i++) m[i] = order * 120 + (i - st.free) * 35
				cr[p.categoryId] = m
				order++
			}
		}
		setCrumble(cr)
		try {
			localStorage.setItem(key, JSON.stringify({ v: value, used: now }))
		} catch {
			// private mode: the crumble just plays again next time
		}
	}, [mode, vista, month, spent])

	// ---------- the close ----------
	const gather = () => {
		let k = 0
		const L = Math.max(0, loose)
		const cap = Math.max(0, leftover - L)
		for (const p of plan.piles) {
			const st = pileState(p.stones, spent[p.categoryId] ?? 0, v)
			for (let j = 0; j < st.free && k < cap; j++) {
				const from = rowAt(p.categoryId, st.free - 1 - j, layoutN(p.categoryId))
				const to = bandAt(L + k, L + k + 1)
				setBack((b) => b + 1)
				launch(from, to, { delay: k * 110, look: { i: st.free - 1 - j, ci: ciOf(p.categoryId) }, tint: tintOf(p.categoryId), onLand: () => setBack((b) => Math.max(0, b - 1)) })
				k++
			}
		}
		setGathered(true)
		setStage("gathered")
		setCrumble({})
	}

	const openApartar = (n: number) => {
		setApartar((a) => ({ ...a, n, max: n, error: null }))
		setStage("apartar")
	}

	const submit = async (dto: CloseBudgetMonth) => {
		if (!onClose) return
		setBusy(true)
		try {
			const r = await onClose(dto)
			setResult(r)
			setStage("done")
		} catch (error) {
			const status = (error as { status?: number })?.status
			const limit = /Only (\d+) stones/.exec((error as Error)?.message ?? "")
			if (status === 400 && limit) {
				const max = Number(limit[1])
				setApartar((a) => ({ ...a, max, n: Math.min(a.n, max), error: copy.close.limit(max) }))
			} else {
				setApartar((a) => ({ ...a, error: copy.close.failed }))
			}
		} finally {
			setBusy(false)
		}
	}

	const toReserve = () => {
		setCloseTo("reserve")
		const L = leftover
		if (L <= 0) {
			if (pending > 0) openApartar(pending)
			else void submit({ to: "reserve", transferStones: 0 })
			return
		}
		const base = plan.reserveStones
		let flew = 0
		bump(RESERVE, L)
		setToReserveN(L)
		setStage("moving")
		for (let k = 0; k < L; k++) {
			const f = launch(bandAt(L - 1 - k, L), rowAt(RESERVE, base + k, base + L), {
				delay: k * 120, look: { i: L - 1 - k, ci: 0, reserve: true }, onLand: () => bump(RESERVE, -1),
			})
			if (f) flew++
		}
		later(flew ? (flew - 1) * 120 + 760 : 0, () => openApartar(pending + L))
	}

	const toNext = () => {
		setCloseTo("next")
		if (pending > 0) openApartar(pending)
		else void submit({ to: "next", transferStones: 0 })
	}

	const pass = async () => {
		let asset = apartar.asset
		if (asset === NEW_ASSET) {
			if (!onCreateAsset) return
			setBusy(true)
			try {
				asset = await onCreateAsset()
				setApartar((a) => ({ ...a, asset }))
			} catch {
				setApartar((a) => ({ ...a, error: copy.close.failed }))
				setBusy(false)
				return
			}
		}
		await submit({ to: closeTo ?? "reserve", transferStones: apartar.n, reserveFinancialElementId: asset })
	}

	// ---------- words ----------
	const { day, days } = dayOfMonth(month)
	const leftInMonth = stonesLeft(plan, spent)
	let title = ""
	let sub = ""
	let subTone: string | undefined
	if (inSetup) {
		if (numbers) {
			title = copy.month.titleNumbers(name)
			sub = copy.setup.numbersSub(v)
		} else if (step === "entra") {
			title = copy.entra.title
			sub = copy.entra.sub(name)
		} else if (step === "fijo") {
			title = copy.fijo.title
			sub = copy.fijo.sub
		} else {
			title = copy.resto.title
			sub = copied && reference ? copy.resto.copied(reference.from === "previous" ? prev : copy.setup.todayLabel) : copy.resto.sub
		}
		if ((numbers || step !== "entra") && loose < 0) {
			sub = copy.setup.overAssigned(-loose)
			subTone = styles.asks
		} else if (!numbers && step !== "entra" && empty) {
			sub = copy.setup.empty
			subTone = styles.asks
		}
	} else if (mode === "month") {
		const numbers = vista === "numeros"
		title = numbers ? copy.month.titleNumbers(name) : copy.month.title(name)
		if (over) {
			sub = over.donors.length
				? numbers ? copy.month.asksNumbers(nameOf(over.id), over.n, v) : copy.month.asks(nameOf(over.id), over.n, v)
				: copy.month.asksNoDonor(nameOf(over.id), over.n, v)
			subTone = styles.asks
		} else if (valueNote) {
			sub = copy.value.changed(v)
			subTone = styles.ok
		} else if (moved) {
			sub = copy.month.moved(moved.n, moved.from, moved.to)
			subTone = styles.ok
		} else if (canClose) {
			sub = copy.month.closeHint(name)
		} else {
			sub = numbers ? copy.month.subNumbers(v) : copy.month.sub
		}
	} else if (mode === "close") {
		title = copy.close.title(name)
		if (stage === "end") sub = copy.close.end(leftover, v)
		else if (stage === "gathered") sub = copy.close.gathered(next)
		else if (stage === "moving") {
			sub = copy.close.moving
			subTone = styles.ok
		} else if (stage === "apartar") sub = copy.apartar.sub
		else {
			subTone = styles.ok
			const carried = result?.next ? wholeStones(result.next.carriedAmount, v) : 0
			const assetName = assets.find((a) => a.id === result?.plan.reserveFinancialElementId)?.name ?? copy.apartar.newAssetName
			if (result?.transfer) {
				sub = closeTo === "next"
					? copy.close.doneNextMoved(next, carried, result.transfer.amount, assetName)
					: copy.close.doneMoved(result.transfer.amount, assetName)
			} else if (closeTo === "next") sub = copy.close.doneNext(next, carried)
			else if (plan.reserveStones + toReserveN > 0) sub = copy.close.doneNoted(plan.reserveStones + toReserveN)
			else sub = copy.close.done(name)
		}
	} else {
		title = copy.close.closed(name)
		sub = copy.close.closedWhen(next)
	}

	// ---------- buttons ----------
	let main: { label: string; go: () => void; off?: boolean } | null = null
	let second: { label: string; go: () => void } | null = null
	const total = availableStones(plan)
	const stepIndex = STEPS.indexOf(step)
	const start = {
		label: copy.setup.start(Math.max(0, loose), name),
		off: loose < 0 || total <= 0 || busy,
		go: async () => {
			setBusy(true)
			try {
				await onStart?.(planRef.current)
			} finally {
				setBusy(false)
			}
		},
	}
	if (inSetup) {
		if (numbers) main = start
		else if (step === "entra") main = { label: copy.entra.main(total), off: total <= 0, go: () => setStep("fijo") }
		else if (step === "fijo") {
			second = { label: copy.setup.back, go: () => setStep("entra") }
			main = { label: copy.setup.next, go: () => setStep("resto") }
		} else {
			second = { label: copy.setup.back, go: () => setStep("fijo") }
			main = start
		}
	} else if (mode === "month" && over && vista === "piedras") {
		const d = over.donors[0]
		main = d
			? { label: copy.month.pass(over.n, d === LOOSE ? copy.month.looseName : nameOf(d)), go: () => moveFrom(d) }
			: { label: copy.month.letBe, go: () => setSkip((s) => ({ ...s, [over.id]: over.n })) }
	} else if (mode === "month" && canClose) {
		main = { label: copy.month.close(name), go: () => onStartClose?.() }
	} else if (mode === "close") {
		if (stage === "end") {
			if (onLater) second = { label: copy.close.later, go: onLater }
			main = leftover > 0 ? { label: copy.close.gather, go: gather } : { label: copy.close.next, go: () => { setGathered(true); setStage("gathered") } }
		} else if (stage === "gathered" && back === 0) {
			second = { label: copy.close.toNext(next), go: toNext }
			main = { label: copy.close.toReserve, go: toReserve, off: busy }
		} else if (stage === "done") main = { label: copy.close.setupNext(next), go: () => onDone?.() }
	} else if (mode === "closed") {
		main = { label: copy.close.setupNext(next), go: () => onDone?.() }
	}

	// ---------- rows ----------
	const over_ = over
	const row = (id: string) => {
		const reserve = id === RESERVE
		const c = byId.get(id)
		const stones = stonesOf(shown, id)
		const active = inSetup || (!!over_ && over_.donors.includes(id))
		let rowSub = ""
		let subClass: string | undefined
		let right = ""
		let rightClass: string | undefined
		let state = ""
		let reserveGo = 0
		// the month: what this pile spent so far, under what's left
		const spentLine = mode === "month" && !reserve ? copy.month.rowSpent(spent[id] ?? 0) : null
		if (inSetup) {
			rowSub = stones > 0 ? copy.setup.rowSub(stones, v) : copy.setup.rowEmpty
		} else if (reserve) {
			rowSub = money(stones * v)
			// a plan until the money is moved: only then are the stones "apartadas"
			const toMove = mode === "month" ? Math.max(0, stones * v - reserveMoved) : 0
			right = toMove > 0 ? copy.reserve.planned(stones) : copy.reserve.apartadas(stones)
			if (toMove > 0 && onApartarReserva) reserveGo = toMove
			subClass = rightClass = toMove > 0 ? undefined : styles.ok
			state = right
		} else {
			const st = pileState(stones, spent[id] ?? 0, v)
			if (st.owe > 0 && !gathered) {
				rowSub = copy.month.rowAsks(st.owe, v)
				right = copy.month.rowAsksRight(st.owe)
				subClass = rightClass = styles.asks
			} else {
				rowSub = copy.month.rowFree(st.free, v)
				right = copy.month.rowRight(st.free, stones)
			}
			state = right
		}
		const name = reserve ? copy.reserve.name : c?.name ?? ""
		const aria = inSetup
			? copy.setup.rowAria(name, stones)
			: copy.month.rowAria(name, state) + (active && over_ ? copy.month.rowGive(over_.n, nameOf(over_.id)) : "")
		let rowClass: string | undefined = id === fresh ? styles.enter : undefined
		let heapClass: string | undefined
		if (over_) {
			if (id === over_.id) heapClass = styles.wobble
			else if (active) heapClass = styles.glow
			else rowClass = styles.soft
		}
		const act = () => (inSetup ? addOne(id) : moveFrom(id))
		return (
			<Fragment key={id}>
				<div className={cn(styles.row, rowClass, reserveGo > 0 && styles.rowWithLine)}>
					<div className={styles.who}>
						<span className={mochilaPalette}>
							<GearStamp icon={reserve ? "PiggyBank" : c?.icon ?? "Wallet"} className={cn(styles.stamp30, reserve && styles.reserveStamp)} />
						</span>
						<div className={styles.whoText}>
							<b className={styles.whoName}>{name}</b>
							<span className={cn(styles.whoSub, styles.mono, subClass)}>{rowSub}</span>
							{spentLine && <span className={cn(styles.whoSub, styles.whoSpent, styles.mono)}>{spentLine}</span>}
						</div>
					</div>
					<button
						type="button"
						className={cn(styles.heapBtn, heapClass)}
						disabled={!active}
						aria-label={aria}
						onPointerDown={(e) => {
							if (!active || (e.pointerType === "mouse" && e.button !== 0)) return
							act()
							if (inSetup) startRepeat(id)
						}}
						onPointerUp={stopRepeat}
						onPointerLeave={stopRepeat}
						onPointerCancel={stopRepeat}
						onClick={(e) => {
							// pointers already acted on pointerdown; this is the keyboard
							if (active && e.detail === 0) act()
						}}
					>
						<Heap anchor={id} stones={rowStones(id)} maxR={ROW_ROWS} ci={ciOf(id)} tint={tintOf(id)} register={register} />
					</button>
					{inSetup ? (
						<div className={styles.pms}>
							<button type="button" className={styles.pm} disabled={stones <= 0} aria-label={copy.setup.dec(name)} onClick={() => removeOne(id)}>−</button>
							<button
								type="button"
								className={styles.pm}
								disabled={loose <= 0}
								aria-label={copy.setup.inc(name)}
								onPointerDown={(e) => {
									if (e.pointerType === "mouse" && e.button !== 0) return
									addOne(id)
									startRepeat(id)
								}}
								onPointerUp={stopRepeat}
								onPointerLeave={stopRepeat}
								onPointerCancel={stopRepeat}
								onClick={(e) => {
									if (e.detail === 0) addOne(id)
								}}
							>
								+
							</button>
						</div>
					) : (
						<span className={cn(styles.right, styles.mono, rightClass)}>{right}</span>
					)}
				</div>
				{reserveGo > 0 && (
					<div className={styles.reserveLine}>
						<span>{copy.reserve.planLine}</span>
						<button type="button" className={styles.reserveGo} aria-label={copy.reserve.apartarAria(reserveGo)} onClick={onApartarReserva}>
							{copy.reserve.apartar(reserveGo)}
						</button>
					</div>
				)}
			</Fragment>
		)
	}

	const groupIds = (g: Group) => plan.piles.filter((p) => p.group === g).map((p) => p.categoryId)
	const stepGroup = STEP_GROUP[step]
	// in the month, a pile with no stones and nothing spent has nothing to show ("Distribución" still lists it)
	// (the close keeps the reserve: what's left flies there)
	const worthShowing = (id: string) => stonesOf(plan, id) > 0 || (spent[id] ?? 0) > 0 || (id === RESERVE && mode === "close")
	const visible = inSetup
		? stepGroup ? [...groupIds(stepGroup), ...(stepGroup === "flexible" ? [RESERVE] : [])] : []
		: [...groupIds("fixed"), ...groupIds("flexible"), RESERVE].filter(worthShowing)
	const missing = stepGroup ? visible.some((id) => stonesOf(plan, id) < (refStones[id] ?? 0)) : false
	const incomeCats = categories.filter((c) => c.type === TxType.INCOME)
	const amountOf = (id: string) => plan.incomes.find((i) => i.categoryId === id)?.amount ?? 0
	const pickValue = (value: number) => {
		dispatch({ type: "setStoneValue", value })
		if (mode === "month") {
			setValueNote(true)
			setMoved(null)
		}
		announce(copy.value.changed(value))
	}

	const numerosEl = (
		<Numeros
			plan={plan}
			categories={categories}
			spent={spent}
			onStep={(id, d) => (d > 0 ? dispatch({ type: "add", id }) : removeOneQuiet(id))}
			onIncome={(categoryId, amount) => dispatch({ type: "setIncome", categoryId, amount })}
		>
			{numbersExtra}
		</Numeros>
	)

	if (anterior) {
		return (
			<Anterior
				month={month}
				plan={plan}
				categories={categories}
				spent={spent}
				onSetPile={(categoryId, stones) => dispatch({ type: "setPile", categoryId, stones })}
				onSetIncome={(categoryId, amount) => dispatch({ type: "setIncome", categoryId, amount })}
				onBack={() => onVista?.("piedras")}
				chart={chart}
				reminders={reminders}
			/>
		)
	}

	return (
		<>
		<div ref={rootRef} className={cn(styles.root, split && styles.split)} onPointerUp={stopRepeat} onPointerCancel={stopRepeat}>
			<div className={styles.head}>
				<div className={cn(styles.headTop, styles.mono)}>
					<span>{mode === "close" ? copy.head.close(name) : copy.head.month(name)}</span>
					{editable && (
						<button type="button" className={styles.oldBtn} onClick={() => onVista?.("anterior")}>
							<History aria-hidden="true" />
							{copy.anterior.open}
						</button>
					)}
				</div>
				{inSetup && step === "entra" && !numbers ? null : editable ? (
					<button type="button" className={styles.valueBtn} aria-label={copy.head.valueAria(v)} onClick={() => setValueOpen(true)}>
						<span className={cn(styles.valueStone, styles.s0, styles.t1)} aria-hidden="true" />
						<span className={styles.valueText}>
							<span className={styles.valueAsk}>{copy.head.valueAsk}</span>
							<b className={styles.valueAmt}>{money(v)}</b>
						</span>
						<span className={styles.valueGo} aria-hidden="true">
							<Pencil />
							{copy.head.valueChange}
						</span>
					</button>
				) : (
					<div className={cn(styles.valueBtn, styles.valueStatic)}>
						<span className={cn(styles.valueStone, styles.s0, styles.t1)} aria-hidden="true" />
						<span className={styles.valueText}>
							<span className={styles.valueAsk}>{copy.head.valueIs}</span>
							<b className={styles.valueAmt}>{money(v)}</b>
						</span>
					</div>
				)}
				{editable && !split && (
					<div className={styles.chips} role="group" aria-label={copy.head.tabsLabel}>
						{(["piedras", "numeros"] as const).map((t) => (
							<button key={t} type="button" className={styles.chip} aria-pressed={vista === t} onClick={() => onVista?.(t)}>
								{copy.head.tabs[t]}
							</button>
						))}
					</div>
				)}
				{inSetup && !numbers && (
					<nav className={styles.stepper} aria-label={copy.head.stepsLabel}>
						<ol>
							{STEPS.map((s, i) => {
								const state = i < stepIndex ? "done" : i === stepIndex ? "now" : "next"
								return (
									<li key={s} className={cn(styles.stepItem, i <= stepIndex && styles.stepReached)}>
										<button
											type="button"
											className={cn(styles.stepBtn, state === "done" && styles.stepDone, state === "now" && styles.stepNow)}
											aria-current={state === "now" ? "step" : undefined}
											aria-label={copy.head.stepAria(i + 1, copy.head.stepNames[i], state)}
											disabled={i > 0 && total <= 0}
											onClick={() => {
												setStep(s)
												setEmpty(false)
											}}
										>
											<span className={styles.stepDot} aria-hidden="true">{state === "done" ? "✓" : i + 1}</span>
											<span className={styles.stepName} aria-hidden="true">{copy.head.steps[i]}</span>
										</button>
									</li>
								)
							})}
						</ol>
					</nav>
				)}
				{mode === "month" && <p className={styles.monthLine}>{copy.head.monthLine(day, days, leftInMonth, v)}</p>}
			</div>

			{showBand && (
				<div className={styles.band}>
					<Heap anchor={LOOSE} stones={bandStones} maxR={PILE_ROWS} register={register} className={styles.bandHeap} />
					<div className={styles.bandText}>
						<b className={cn(styles.bandN, bandTone)}>{bandN}</b>
						<span className={cn(styles.bandLabel, bandTone)}>{bandLabel}</span>
						<span className={cn(styles.bandSub, styles.mono)}>{bandSub}</span>
					</div>
				</div>
			)}

			<div className={split ? styles.cols : styles.contents}>
			<div className={styles.body}>
				{mode === "month" ? (
					<div className={styles.titleRow}>
						<h1 className={styles.title}>{title}</h1>
						<MonthTotal
							left={leftInMonth}
							total={Math.max(0, availableStones(plan) - plan.reserveStones)}
							reserve={plan.reserveStones}
							spent={Object.values(spentAll).reduce((sum, amount) => sum + amount, 0)}
						/>
					</div>
				) : (
					<>
						{inSetup && !numbers && (
							<p className={cn(styles.stepOf, styles.mono)}>{copy.head.stepOf(stepIndex + 1, STEPS.length, copy.head.stepNames[stepIndex])}</p>
						)}
						<h1 className={styles.title}>{title}</h1>
					</>
				)}
				<p key={sub} className={cn(styles.sub, styles.fade, subTone)}>{sub}</p>

				{inSetup && !numbers && step === "entra" && (
					<div className={styles.list}>
						{incomeCats.map((c) => (
							<div key={c.id} className={styles.incomeRow}>
								<span className={mochilaPalette}><GearStamp icon={c.icon} className={styles.stamp30} /></span>
								<div className={styles.incomeName}>
									<b className={styles.whoName}>{c.name}</b>
									<span className={cn(styles.whoSub, styles.mono)}>{copy.entra.stones(wholeStones(amountOf(c.id), v))}</span>
								</div>
								<AmountInput label={copy.entra.nameLabel(c.name)} value={amountOf(c.id)} onChange={(amount) => dispatch({ type: "setIncome", categoryId: c.id, amount })} />
							</div>
						))}
						<button type="button" className={styles.link} onClick={() => onCreateCategory?.(TxType.INCOME)}>{copy.entra.addIncome}</button>
						<div className={styles.total}>
							<span>{copy.entra.total}</span>
							<span className={styles.mono}>{money(incomeTotal(plan))}</span>
						</div>
						<div className={styles.values}>
							<b style={{ fontSize: 15 }}>{copy.entra.valueTitle}</b>
							<StoneValueField value={v} income={incomeTotal(plan)} onPick={pickValue} />
							<span className={cn(styles.hint, styles.mono)}>{copy.entra.valueHint}</span>
						</div>
					</div>
				)}

				{((inSetup && !numbers && step !== "entra") || mode === "close" || (mode === "month" && !numbers)) && (
					<div className={styles.list}>
						{visible.map(row)}
						{stepGroup && (
							<button type="button" className={styles.addRow} onClick={() => { setSheet({ group: stepGroup }); setFresh(null) }}>
								<span className={styles.addDot} aria-hidden="true">+</span>
								{copy.setup.addTo(stepGroup)}
							</button>
						)}
						{stepGroup && missing && loose > 0 && reference && (
							<button type="button" className={styles.link} onClick={() => copyGroup(stepGroup)}>
								{reference.from === "previous" ? copy.setup.copy(prev) : copy.setup.copyToday}
							</button>
						)}
					</div>
				)}

				{numbers && numerosEl}
			</div>
			{split && (
				<aside className={styles.side} aria-labelledby={`numeros-${month}`}>
					<h2 id={`numeros-${month}`} className={styles.title}>{copy.month.titleNumbers(name)}</h2>
					<p className={styles.sub}>{inSetup ? copy.setup.numbersSub(v) : copy.month.subNumbers(v)}</p>
					{numerosEl}
				</aside>
			)}
			</div>

			{(main || second || saveState !== "idle") && (
				<div className={styles.foot}>
					<div className={styles.footRow}>
						{second && <button type="button" className={styles.btn2} onClick={second.go}>{second.label}</button>}
						{main && <button type="button" className={styles.btn} disabled={main.off} onClick={main.go}>{main.label}</button>}
					</div>
					{saveState !== "idle" && (
						<span className={cn(styles.status, styles.mono, saveState === "error" && styles.asks)} role={saveState === "error" ? "alert" : undefined}>
							{saveState === "saving" ? copy.setup.saving : copy.setup.saveFailed}
						</span>
					)}
				</div>
			)}

			<FlightLayer flights={flights} />
			<span className={styles.srOnly} aria-live="polite">{live}</span>

			{sheet && (
				<AddSheet
					group={sheet.group}
					others={groupIds(sheet.group === "fixed" ? "flexible" : "fixed").map((id) => ({ id, name: nameOf(id), icon: byId.get(id)?.icon ?? "Wallet" }))}
					onMove={(id) => {
						dispatch({ type: "join", categoryId: id, group: sheet.group })
						setFresh(id)
						setSheet(null)
					}}
					onCreate={() => onCreateCategory?.(TxType.EXPENSE, sheet.group)}
					onClose={() => setSheet(null)}
				/>
			)}

			{valueOpen && (
				<ValueSheet
					value={v}
					income={incomeTotal(plan)}
					running={mode === "month"}
					onPick={(value) => {
						pickValue(value)
						setValueOpen(false)
					}}
					onClose={() => setValueOpen(false)}
				/>
			)}

			{mode === "close" && stage === "apartar" && (
				<ApartarSheet
					assets={assets}
					asset={apartar.asset}
					onAsset={(asset) => setApartar((a) => ({ ...a, asset, error: null }))}
					n={apartar.n}
					max={apartar.max}
					stoneValue={v}
					reserveMoved={reserveMoved}
					onN={(n) => setApartar((a) => ({ ...a, n: Math.max(1, Math.min(a.max, n)) }))}
					onNoted={() => void submit({ to: closeTo ?? "reserve", transferStones: 0 })}
					onPass={() => void pass()}
					busy={busy}
					error={apartar.error}
				/>
			)}
		</div>
		{(numbers || split) && (
			<>
				{chart}
				{reminders}
			</>
		)}
		</>
	)

	function removeOneQuiet(id: string) {
		const stones = stonesOf(plan, id)
		if (stones <= 0) return
		if (id !== RESERVE && pileState(stones, spent[id] ?? 0, v).free <= 0) return
		dispatch({ type: "remove", id })
	}
}

/** At most this many stones are drawn in the month's total; the numbers say the rest. */
const TOTAL_MAX = 45
const TOTAL_ROWS = 7

/**
 * Next to "Tus pilas de diciembre": all the month's stones in one small heap, the ones still whole
 * and the spent ones as outlines, with "Te quedan 85 de 100 piedras" and what was spent so far (in
 * pesos, every expense category, with a pile or not). Past TOTAL_MAX the heap keeps the same share
 * of outlines.
 */
function MonthTotal({ left, total, reserve, spent }: { left: number; total: number; reserve: number; spent: number }) {
	const drawn = Math.min(total, TOTAL_MAX)
	const whole = total > 0 ? Math.round((Math.min(left, total) / total) * drawn) : 0
	const stones: StoneSpec[] = Array.from({ length: drawn }, (_, i) => ({ kind: i < whole ? "whole" : "spent" }))
	return (
		<div className={styles.monthTotal}>
			<span className={styles.monthTotalHeap}>
				<Heap anchor="month-total" stones={stones} maxR={TOTAL_ROWS} />
			</span>
			<p className={styles.monthTotalText}>
				<span>{copy.month.totalLeft}</span> <b>{left}</b> <span>{copy.month.totalOf(total)}</span>
				{reserve > 0 && <span className={styles.monthTotalReserve}> {copy.month.totalReserve(reserve)}</span>}
			</p>
			<p className={styles.monthTotalSpent}>{copy.month.totalSpent(spent)}</p>
		</div>
	)
}

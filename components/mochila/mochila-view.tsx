"use client"

import { useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type Ref } from "react"

import { TxType } from "@/lib/schemas/definitions"

import { GearStamp } from "./gear-icons"
import { Keypad } from "./keypad"
import {
	amountFontSize,
	budgetLine,
	buildEntry,
	fmt,
	gearMeta,
	missingFields,
	missingHint,
	pocketTags,
	pressKey,
	suggestionsFor,
	type MochilaCategory,
	type MochilaEntry,
	type MochilaTag,
	type When,
} from "./mochila-model"
import { anim, instant, springs, wait } from "./motion"
import { PackClosed, type PackClosedHandle } from "./pack-closed"
import { TypeSign } from "./type-sign"
import { Watch } from "./watch"
import { Zipper } from "./zipper"
import styles from "./mochila.module.css"

/** What `onSave` resolves with. Without an id the movement can't be undone from the ticket. */
export type SavedMovement = { id?: string }

export type MochilaViewProps = {
	categories: MochilaCategory[]
	tags: MochilaTag[]
	/** categories or tags still loading: the lid pocket says so and the pulls wait */
	loading?: boolean
	/** saves the movement; reject to keep the form as it is and show an error */
	onSave: (entry: MochilaEntry) => Promise<SavedMovement>
	/** deletes a movement logged in this visit to the pack ("Deshacer" on the ticket) */
	onUndo?: (saved: { id: string }, entry: MochilaEntry) => Promise<void>
	/** shows "Cerrar" on the closed pack, and runs after "Cerrar mochila" zips it up */
	onClose?: () => void
	/** adds "Nueva categoría" (and a "Nueva" piece of gear) that ask the host to create a category of that type */
	onCreateCategory?: (type: TxType) => void
	/**
	 * adds the Reserva to the expenses' gear: not a category but a transfer from the balance to the
	 * reserve asset, so the host opens it (the Reserva of the stone budget is only a plan until then)
	 */
	onReserve?: () => void
	/** lets the host open the pack on Gastos or Ingresos (e.g. the fogón's "+ Anotar gasto") */
	ref?: Ref<MochilaHandle>
}

export type MochilaHandle = {
	/** opens the pack on that type, or switches to it if the pack is already open */
	open: (type: TxType) => void
	/**
	 * Picks a category in the open pack (switching to its type) as soon as it's among
	 * `categories`: the host calls it with a category it just created, so you can log in it.
	 */
	pick: (categoryId: string) => void
}

/**
 * A movement on the ticket. It goes on as soon as the coin lands, "saving" until the API answers
 * (that can take a while in production), then "saved" with its id, or "failed" with Reintentar.
 */
type LineStatus = "saving" | "saved" | "failed"
type Line = { key: string; saved: SavedMovement; entry: MochilaEntry; fresh: boolean; undoing: boolean; status: LineStatus }

const TYPE_WORD = { [TxType.EXPENSE]: "Gastos", [TxType.INCOME]: "Ingresos" } as const

const ROTATE = (deg: number) => `perspective(900px) rotateX(${deg}deg)`

/**
 * The Mochila: a backpack for logging movements.
 *
 * Closed, it lies on the ground seen from above: the lid pocket holds the usual tags (a tap
 * goes straight to the form, prefilled) and two big buttons under it open it on Gastos or
 * Ingresos. Open, it's a clamshell pack: a switch on top changes between Gastos and
 * Ingresos; pick a piece of gear (a category) inside the main compartment, then the front
 * panel folds down with its pockets: description, amount, the watch for the date, the keypad
 * and "Anotar". After saving you stay inside, and what you
 * logged rides on a ticket under the inner strap, each with "Deshacer". "Cerrar mochila"
 * zips it up again.
 *
 * Presentational: it knows nothing about the API. See `mochila.tsx` for the dashboard wiring.
 */
export function MochilaView({ categories, tags, loading, onSave, onUndo, onClose, onCreateCategory, onReserve, ref }: MochilaViewProps) {
	const [view, setView] = useState<"closed" | "open">("closed")
	const [type, setType] = useState<TxType>(TxType.EXPENSE)
	const [selId, setSelId] = useState<string | null>(null)
	const [panelOpen, setPanelOpen] = useState(false)
	const [desc, setDesc] = useState("")
	const [amount, setAmount] = useState("")
	const [when, setWhen] = useState<When>({ mode: "now" })
	const [lines, setLines] = useState<Line[]>([])
	const lineSeq = useRef(0)
	/** answers that came back before their line was on the ticket (a fast API beats the coin) */
	const early = useRef(new Map<string, Pick<Line, "saved" | "status">>())
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [said, setSaid] = useState("")
	const [popKey, setPopKey] = useState(0)
	const [pendingPick, setPendingPick] = useState<string | null>(null)

	const rootRef = useRef<HTMLElement>(null)
	const closedRef = useRef<PackClosedHandle>(null)
	const s2Ref = useRef<HTMLDivElement>(null)
	const interiorRef = useRef<HTMLDivElement>(null)
	const hingeRef = useRef<HTMLDivElement>(null)
	const gridRef = useRef<HTMLDivElement>(null)
	const panelRef = useRef<HTMLDivElement>(null)
	const amountCardRef = useRef<HTMLDivElement>(null)
	const amountRef = useRef<HTMLOutputElement>(null)
	const descRef = useRef<HTMLInputElement>(null)
	const ghostRef = useRef<HTMLDivElement>(null)
	const ticketRef = useRef<HTMLDivElement>(null)
	const saveRef = useRef<HTMLButtonElement>(null)

	/** one step of the flow at a time: opening, folding, saving and closing don't overlap */
	const busy = useRef(false)
	/** grid item rects captured before the grid packs into a row (or unpacks), for FLIP */
	const flipFirst = useRef<Map<string, DOMRect> | null>(null)
	const popDelay = useRef(0)
	/** latest committed state, for code that resumes after an await */
	const live = useRef({ panelOpen, selId })
	useLayoutEffect(() => {
		live.current = { panelOpen, selId }
	})

	/**
	 * Where keyboard focus goes once the next commit renders it. The button you pressed (a lid
	 * tag, Gastos, Anotar, the category chip) leaves the DOM with its step, and focus would fall
	 * to the page: it moves to what the next step asks for instead, without scrolling.
	 */
	const focusNext = useRef<(() => HTMLElement | null | undefined) | null>(null)
	useLayoutEffect(() => {
		const target = focusNext.current?.()
		if (!target) return
		focusNext.current = null
		target.focus({ preventScroll: true })
	})
	const gearButton = (id: string) => Array.from(gridRef.current?.children ?? []).find((n) => (n as HTMLElement).dataset.id === id) as HTMLElement | undefined
	/** after a save: the ticket comes into view, so you see it was logged and can undo it */
	const [savedTick, setSavedTick] = useState(0)

	const descId = useId()
	const hintId = useId()

	const byId = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
	const shown = useMemo(() => categories.filter((c) => c.type === type), [categories, type])
	const pocket = useMemo(() => pocketTags(tags, categories), [tags, categories])
	const sel = selId ? byId.get(selId) : undefined
	const packed = selId !== null
	const amountN = Number(amount) || 0
	const missing = missingFields(desc, amountN)
	const hint = missingHint(missing)
	const suggestions = sel ? suggestionsFor(tags, sel.id, desc) : []
	const budget = sel ? budgetLine(sel, amountN) : null

	/* ---------- motion that follows a commit ---------- */

	// the pack opens (interior springs in) or closes (lid drops back on)
	const prevView = useRef(view)
	useLayoutEffect(() => {
		if (prevView.current === view) return
		prevView.current = view
		if (view === "open") {
			anim(interiorRef.current, [{ transform: "translateY(26px) scale(.94)", opacity: 0 }, { transform: "none", opacity: 1 }], springs().SPRING)
			anim(hingeRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 80 })
		} else {
			closedRef.current?.drop()
		}
	}, [view])

	// the gear pops in, one piece after another
	useLayoutEffect(() => {
		if (!popKey) return
		const { SPRING } = springs()
		Array.from(gridRef.current?.children ?? []).forEach((g, i) =>
			anim(g, [{ transform: "translateY(14px) scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { ...SPRING, delay: popDelay.current + i * 30 }),
		)
	}, [popKey])

	// FLIP: the gear slides from the grid into one row once something is chosen, and back
	useLayoutEffect(() => {
		const first = flipFirst.current
		if (!first) return
		flipFirst.current = null
		const { SPRING } = springs()
		Array.from(gridRef.current?.children ?? []).forEach((n, i) => {
			const el = n as HTMLElement
			const f = first.get(el.dataset.id ?? "")
			const l = el.getBoundingClientRect()
			if (!f || !l.width || !f.width) return
			anim(el, [{ transform: `translate(${f.left - l.left}px, ${f.top - l.top}px) scale(${f.width / l.width})` }, { transform: "none" }], { ...SPRING, delay: i * 10 })
		})
	}, [packed])

	// the front panel folds down from the fold and scrolls into view while it does. When it fits
	// on the screen, all of it shows, "Anotar" included: a lid tag arrives ready to save, and a
	// sticky button can't be trusted (a host's scroll wrapper may not be the one that scrolls).
	// Taller than the screen, its top shows under the packed gear, as long as it opened low.
	// Measured before the fold starts, while the panel has no transform.
	const prevPanel = useRef(false)
	useLayoutEffect(() => {
		const was = prevPanel.current
		prevPanel.current = panelOpen
		const panel = panelRef.current
		if (!panelOpen || was || !panel) return
		const behavior = instant() ? "auto" : "smooth"
		if (panel.offsetHeight + 24 <= window.innerHeight) panel.scrollIntoView?.({ block: "nearest", behavior })
		else if (panel.getBoundingClientRect().top > window.innerHeight * 0.55) hingeRef.current?.scrollIntoView?.({ block: "start", behavior })
		anim(panel, [{ transform: ROTATE(-88), opacity: 0.3 }, { transform: ROTATE(0), opacity: 1 }], { ...springs().SPRING, delay: 120 })
	}, [panelOpen])

	// after each save the panel is folded up and the gear unpacked: the ticket comes into view
	useEffect(() => {
		if (!savedTick) return
		ticketRef.current?.scrollIntoView?.({ block: "nearest", behavior: instant() ? "auto" : "smooth" })
	}, [savedTick])

	// the chosen piece of gear is centered in the packed row
	useEffect(() => {
		const grid = gridRef.current
		const el = Array.from(grid?.children ?? []).find((n) => (n as HTMLElement).dataset.id === selId) as HTMLElement | undefined
		if (!grid || !el) return
		const id = setTimeout(() => {
			const left = el.offsetLeft - grid.offsetLeft - (grid.clientWidth - el.offsetWidth) / 2
			grid.scrollTo?.({ left: Math.max(0, left), behavior: instant() ? "auto" : "smooth" })
		}, 80)
		return () => clearTimeout(id)
	}, [selId])

	// the ticket slides out from under the strap with the first movement
	const prevLines = useRef(0)
	useLayoutEffect(() => {
		if (prevLines.current === 0 && lines.length > 0) {
			anim(ticketRef.current, [{ transform: "translateY(-12px)", opacity: 0 }, { transform: "none", opacity: 1 }], springs().SPRING)
		}
		prevLines.current = lines.length
	}, [lines.length])

	/* ---------- steps ---------- */

	function captureGrid() {
		const items = Array.from(gridRef.current?.children ?? []) as HTMLElement[]
		items.forEach((n) => n.getAnimations?.().forEach((a) => a.cancel()))
		flipFirst.current = new Map(items.map((n) => [n.dataset.id ?? "", n.getBoundingClientRect()]))
	}

	function clearForm() {
		setSelId(null)
		setPanelOpen(false)
		setDesc("")
		setAmount("")
		setError(null)
	}

	function foldPanel(): Promise<void> {
		if (!live.current.panelOpen) return Promise.resolve()
		return anim(panelRef.current, [{ transform: ROTATE(0), opacity: 1 }, { transform: ROTATE(-90), opacity: 0 }], {
			duration: 240,
			easing: "cubic-bezier(.5, 0, .75, 0)",
		}).finished
	}

	async function openPack(t: TxType, tag?: MochilaTag) {
		if (busy.current) return
		busy.current = true
		setType(t)
		await closedRef.current?.lift()
		popDelay.current = 120
		setView("open")
		setPopKey((k) => k + 1)
		setSaid(`Mochila abierta: ${TYPE_WORD[t]}`)
		focusNext.current = () => s2Ref.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
		if (tag) {
			await wait(170)
			const cat = byId.get(tag.categoryId)
			if (cat) {
				selectCat(cat, tag)
				// description and amount came with the tag: Enter (or a tap) saves it
				if (tag.amount > 0) focusNext.current = () => saveRef.current
			}
		}
		busy.current = false
	}

	function selectCat(cat: MochilaCategory, tag?: MochilaTag) {
		const { panelOpen: wasOpen, selId: prev } = live.current
		if (!prev) captureGrid()
		setSelId(cat.id)
		setDesc(tag ? tag.name : "")
		setAmount(tag && tag.amount > 0 ? String(Math.round(tag.amount)) : "")
		setError(null)
		if (!wasOpen) setPanelOpen(true)
		setSaid(tag ? `${tag.name}, ${cat.name}, ${fmt(tag.amount)}` : `${cat.name}: completá la descripción y el monto`)
	}

	async function unselect() {
		const prev = live.current.selId
		if (busy.current || !prev) return
		busy.current = true
		await foldPanel()
		captureGrid()
		clearForm()
		focusNext.current = () => gearButton(prev)
		busy.current = false
	}

	async function switchType(t: TxType) {
		if (t === type || busy.current) return
		busy.current = true
		await foldPanel()
		clearForm()
		setType(t)
		popDelay.current = 0
		setPopKey((k) => k + 1)
		setSaid(TYPE_WORD[t])
		busy.current = false
	}

	useImperativeHandle(ref, () => ({
		open(t: TxType) {
			if (view === "closed") openPack(t)
			else switchType(t)
		},
		pick(categoryId: string) {
			setPendingPick(categoryId)
		},
	}))

	// the category the host asked for (one just created) is picked once it arrives in `categories`
	useEffect(() => {
		if (!pendingPick || view !== "open" || busy.current) return
		const cat = byId.get(pendingPick)
		if (!cat) return
		setPendingPick(null)
		if (cat.type !== type) {
			setType(cat.type)
			popDelay.current = 0
			setPopKey((k) => k + 1)
		}
		selectCat(cat)
	})

	function onKey(k: string) {
		setAmount((a) => pressKey(a, k))
		if (k === "DEL") anim(amountRef.current, [{ transform: "translateY(8px)", opacity: 0.15 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "ease-out" })
		else anim(amountRef.current, [{ transform: "scale(1.04)" }, { transform: "none" }], { duration: 140, easing: "ease-out" })
	}

	function pointAtMissing() {
		if (missing[0] === "description") descRef.current?.focus()
		else anim(amountCardRef.current, [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 260 })
		if (hint) setSaid(hint)
	}

	/** A coin: a gasto's flies up out of the pack, an ingreso's drops into the chosen gear. */
	function flyCoin(t: TxType): Promise<void> {
		const root = rootRef.current
		const layer = ghostRef.current
		if (!root || !layer || instant()) return Promise.resolve()
		const box = root.getBoundingClientRect()
		const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
		const amt = amountRef.current ? mid(amountRef.current.getBoundingClientRect()) : mid(box)
		const stamp = gridRef.current?.querySelector('[aria-pressed="true"]')?.firstElementChild as HTMLElement | null | undefined
		const item = stamp ? mid(stamp.getBoundingClientRect()) : amt
		const from = t === TxType.EXPENSE ? amt : { x: item.x + 20, y: box.top - 30 }
		const to = t === TxType.EXPENSE ? { x: amt.x + 40, y: box.top - 40 } : item
		const coin = document.createElement("span")
		coin.className = styles.coin
		coin.textContent = "$"
		coin.style.left = `${from.x - box.left}px`
		coin.style.top = `${from.y - box.top}px`
		layer.appendChild(coin)
		const dx = to.x - from.x
		const dy = to.y - from.y
		const frames: Keyframe[] = t === TxType.EXPENSE
			? [{ transform: "translate(0, 0) scale(.6)", opacity: 0 }, { transform: "translate(0, -24px) scale(1.1)", opacity: 1, offset: 0.2 }, { transform: `translate(${dx}px, ${dy}px) rotate(220deg) scale(.8)`, opacity: 0.2 }]
			: [{ transform: "translate(0, 0) scale(.9)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${dx}px, ${dy}px) scale(.4)`, opacity: 0 }]
		return anim(coin, frames, { duration: 620, easing: "cubic-bezier(.45, 0, .55, 1)" }).finished.then(() => {
			coin.remove()
			if (stamp) anim(stamp, [{ transform: "scale(1.15)" }, { transform: "none" }], springs().SPRING)
		})
	}

	/** sends a line's movement and puts the answer on that line */
	function send(key: string, entry: MochilaEntry) {
		const settle = (patch: Pick<Line, "saved" | "status">) => {
			early.current.set(key, patch)
			setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)))
		}
		onSave(entry).then(
			(saved) => {
				settle({ saved, status: "saved" })
				setSaid(`Anotado: ${entry.tagName}, ${fmt(entry.amount)}`)
			},
			() => {
				settle({ saved: {}, status: "failed" })
				setSaid(`No se pudo anotar ${entry.tagName}. Podés reintentar.`)
			},
		)
	}

	/**
	 * Anotar doesn't wait for the API: the coin flies, the line goes on the ticket as "Anotando…",
	 * and the pack is ready for the next one. The answer lands on the line later.
	 */
	async function save() {
		if (busy.current || !sel) return
		const entry = buildEntry(sel, desc, amountN, when, tags)
		if (!entry) {
			pointAtMissing()
			return
		}
		busy.current = true
		setSaving(true)
		setError(null)
		try {
			navigator.vibrate?.(18)
		} catch {
			// no vibration: fine
		}
		const key = `line-${++lineSeq.current}`
		send(key, entry)
		await flyCoin(entry.type)
		const answer = early.current.get(key)
		early.current.delete(key)
		setLines((ls) => [
			{ key, saved: {}, status: "saving", ...answer, entry, fresh: true, undoing: false },
			...ls.map((l) => ({ ...l, fresh: false })),
		])
		if (!answer) setSaid(`Anotando: ${entry.tagName}, ${fmt(entry.amount)}. Seguís en la mochila.`)
		// you stay inside: the front panel folds back up and the gear unpacks for the next one
		await foldPanel()
		captureGrid()
		clearForm()
		setWhen({ mode: "now" })
		setSaving(false)
		setSavedTick((n) => n + 1)
		focusNext.current = () => gearButton(entry.categoryId)
		busy.current = false
	}

	function retry(line: Line) {
		if (line.status !== "failed") return
		setLines((ls) => ls.map((l) => (l.key === line.key ? { ...l, status: "saving" } : l)))
		setSaid(`Anotando de nuevo: ${line.entry.tagName}`)
		send(line.key, line.entry)
	}

	function drop(line: Line) {
		setLines((ls) => ls.filter((l) => l.key !== line.key))
		setSaid(`Quitado: ${line.entry.tagName}`)
	}

	async function undo(line: Line) {
		const id = line.saved.id
		if (!onUndo || !id || line.undoing) return
		setLines((ls) => ls.map((l) => (l.key === line.key ? { ...l, undoing: true } : l)))
		try {
			await onUndo({ id }, line.entry)
			setLines((ls) => ls.filter((l) => l.key !== line.key))
			setSaid(`Deshecho: ${line.entry.tagName}`)
		} catch {
			setLines((ls) => ls.map((l) => (l.key === line.key ? { ...l, undoing: false } : l)))
			setError("No se pudo deshacer. Probá de nuevo.")
		}
	}

	async function closePack() {
		if (busy.current) return
		busy.current = true
		await foldPanel()
		await anim(s2Ref.current, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 180 }).finished
		clearForm()
		setWhen({ mode: "now" })
		// what's still on its way, or failed, stays on the ticket for the next time you open it
		setLines((ls) => ls.filter((l) => l.status !== "saved").map((l) => ({ ...l, fresh: false })))
		focusNext.current = null
		setView("closed")
		setSaid("Mochila cerrada")
		await wait(460)
		busy.current = false
		onClose?.()
	}

	function onRootKey(e: KeyboardEvent<HTMLElement>) {
		if (view !== "open") return
		if (e.key === "Escape") {
			e.preventDefault()
			closePack()
			return
		}
		const target = e.target as HTMLElement
		if (!panelOpen || target === descRef.current || target.getAttribute("role") === "slider") return
		if (/^[0-9]$/.test(e.key)) {
			e.preventDefault()
			onKey(e.key)
		} else if (e.key === "Backspace") {
			e.preventDefault()
			onKey("⌫")
		} else if (e.key === "Delete") {
			e.preventDefault()
			onKey("DEL")
		} else if (e.key === "Enter" && target.tagName !== "BUTTON") {
			e.preventDefault()
			save()
		}
	}

	const errorLine = error ? <p role="alert" className={styles.error}>{error}</p> : null

	return (
		<section ref={rootRef} className={`${styles.palette} ${styles.root}`} aria-label="Anotar un movimiento" onKeyDown={onRootKey}>
			<div className={styles.head}>
				<h2 className={styles.title}>Anotar</h2>
				{view === "open" ? (
					<button type="button" className={styles.link} onClick={closePack}>Cerrar mochila</button>
				) : onClose ? (
					<button type="button" className={styles.link} onClick={onClose}>Cerrar</button>
				) : null}
			</div>

			{view === "closed" ? (
				<PackClosed
					ref={closedRef}
					tags={pocket}
					categoriesById={byId}
					loading={loading}
					onTag={(tag) => {
						const cat = byId.get(tag.categoryId)
						if (cat) openPack(cat.type, tag)
					}}
					onPull={(t) => openPack(t)}
				/>
			) : (
				<div ref={s2Ref} className={styles.s2}>
					{/* the main compartment */}
					<div ref={interiorRef} className={`${styles.half} ${styles.back}`}>
						<svg className={styles.haul} viewBox="0 0 76 30" aria-hidden="true">
							<path d="M16 30 C18 4 58 4 60 30" fill="none" stroke="#2d1a0e" strokeWidth="10" strokeLinecap="round" />
							<path d="M16 30 C18 4 58 4 60 30" fill="none" stroke="#3b3424" strokeWidth="7" strokeLinecap="round" />
							<rect x="8" y="22" width="16" height="10" rx="2" fill="#3b3424" stroke="#2d1a0e" strokeWidth="1.6" />
							<rect x="52" y="22" width="16" height="10" rx="2" fill="#3b3424" stroke="#2d1a0e" strokeWidth="1.6" />
						</svg>
						<span className={`${styles.sideStrap} ${styles.sideL}`} aria-hidden="true" />
						<span className={`${styles.sideStrap} ${styles.sideR}`} aria-hidden="true" />
						<Zipper openAt="bottom" />
						<div className={styles.lining}>
							<div className={styles.inStrap} aria-hidden="true"><span className={styles.buckle} /></div>
							{lines.length > 0 && (
								<div ref={ticketRef} className={styles.ticket}>
									<div className={styles.ticketTitle}>Anotado en esta vuelta</div>
									<ul>
										{lines.map((l) => (
											<li key={l.key} className={l.fresh ? styles.fresh : undefined} data-status={l.status}>
												<b>{l.entry.tagName}</b>
												<span>{l.entry.type === TxType.INCOME ? "+" : "−"}{fmt(l.entry.amount)}</span>
												{l.status === "saving" && <span className={styles.lineSaving}>Anotando…</span>}
												{l.status === "saved" && onUndo && l.saved.id && (
													<button type="button" className={styles.link} disabled={l.undoing} aria-label={`Deshacer ${l.entry.tagName}`} onClick={() => undo(l)}>
														{l.undoing ? "Deshaciendo…" : "Deshacer"}
													</button>
												)}
												{l.status === "failed" && (
													<span className={styles.lineFailed}>
														<span>No se pudo anotar</span>
														<button type="button" className={styles.link} aria-label={`Reintentar ${l.entry.tagName}`} onClick={() => retry(l)}>Reintentar</button>
														<button type="button" className={styles.link} aria-label={`Quitar ${l.entry.tagName}`} onClick={() => drop(l)}>Quitar</button>
													</span>
												)}
											</li>
										))}
									</ul>
								</div>
							)}
							{!panelOpen && errorLine}
							<div className={styles.typeSwitch} role="group" aria-label="Qué vas a anotar">
								{([TxType.EXPENSE, TxType.INCOME] as const).map((t) => (
									<button
										key={t}
										type="button"
										aria-pressed={type === t}
										className={`${styles.typeBtn} ${t === TxType.EXPENSE ? styles.typeG : styles.typeI}`}
										onClick={() => switchType(t)}
									>
										<TypeSign type={t} />
										{TYPE_WORD[t]}
									</button>
								))}
							</div>
							<div className={styles.interiorHead}>
								<span>{packed ? "Tocá otra para cambiar" : "Elegí la categoría"}</span>
								{onCreateCategory && !packed && (
									<button type="button" className={styles.newCat} onClick={() => onCreateCategory(type)}>
										+ Nueva categoría
									</button>
								)}
							</div>
							<div ref={gridRef} className={packed ? `${styles.gearGrid} ${styles.packed}` : styles.gearGrid}>
								{shown.map((cat) => {
									const meta = gearMeta(cat)
									const isSel = cat.id === selId
									return (
										<button
											key={cat.id}
											type="button"
											data-id={cat.id}
											aria-pressed={isSel}
											className={isSel ? `${styles.gear} ${styles.gearSel}` : styles.gear}
											onClick={() => {
												if (!isSel && !busy.current) selectCat(cat)
											}}
										>
											<GearStamp icon={cat.icon} />
											<span className={styles.gearName}>{cat.name}</span>
											{meta && <span className={styles.gearMeta}>{meta}</span>}
										</button>
									)
								})}
								{onReserve && type === TxType.EXPENSE && !packed && (
									<button type="button" data-id="__reserve" className={styles.gear} onClick={onReserve}>
										<GearStamp icon="PiggyBank" />
										<span className={styles.gearName}>Reserva</span>
										<span className={styles.gearMeta}>transferencia</span>
									</button>
								)}
								{onCreateCategory && (
									<button type="button" data-id="__new" className={`${styles.gear} ${styles.gearNew}`} onClick={() => onCreateCategory(type)}>
										<span className={styles.stamp} aria-hidden="true">
											<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12" /></svg>
										</span>
										<span className={styles.gearName}>Nueva</span>
									</button>
								)}
							</div>
							{shown.length === 0 && (
								<p className={styles.emptyGear}>Todavía no tenés categorías de {type === TxType.EXPENSE ? "gastos" : "ingresos"}.</p>
							)}
						</div>
					</div>

					{/* the fold: the pack's bottom panel, with the zipper's two sliders at its corners (drawn: the switch on top changes the type) */}
					<div ref={hingeRef} className={styles.hinge} aria-hidden="true">
						<span className={styles.hpull}>
							<span className={styles.slider} />
							<span className={styles.cord} />
						</span>
						<span className={styles.brand}>APACHETA</span>
						<span className={styles.hpull}>
							<span className={styles.cord} />
							<span className={styles.slider} />
						</span>
					</div>

					{/* the front panel, folded down, with the form in its pockets */}
					{panelOpen && sel && budget && (
						<div ref={panelRef} className={`${styles.half} ${styles.front}`}>
							<span className={`${styles.sideStrap} ${styles.sideL}`} aria-hidden="true" />
							<span className={`${styles.sideStrap} ${styles.sideR}`} aria-hidden="true" />
							<Zipper openAt="top" />
							<div className={styles.lining}>
								<div className={styles.panelHead}>
									<button type="button" className={styles.catChip} aria-label={`${sel.name}, elegir otra categoría`} onClick={unselect}>
										<GearStamp icon={sel.icon} />
										<span>{sel.name}</span>
										<span className={styles.chipType}>{sel.type === TxType.EXPENSE ? "Gasto" : "Ingreso"} ▾</span>
									</button>
								</div>

								<div className={`${styles.pocket} ${styles.mesh}`}>
									<span className={styles.pocketZip} aria-hidden="true" />
									<div className={`${styles.card} ${styles.tagCard}`}>
										<label className={styles.fieldLabel} htmlFor={descId}>¿En qué?</label>
										<input
											ref={descRef}
											id={descId}
											className={styles.desc}
											type="text"
											autoComplete="off"
											enterKeyHint="done"
											placeholder="Descripción"
											maxLength={60}
											value={desc}
											onChange={(e) => setDesc(e.target.value)}
											onKeyDown={(e) => {
												if (e.key !== "Enter") return
												e.preventDefault()
												if (amountN > 0) save()
												else e.currentTarget.blur()
											}}
										/>
									</div>
									{suggestions.length > 0 && (
										<div className={styles.suggest} role="group" aria-label="Sugerencias">
											{suggestions.map((t) => (
												<button
													key={t.id}
													type="button"
													className={styles.sug}
													onClick={() => {
														setDesc(t.name)
														setAmount(t.amount > 0 ? String(Math.round(t.amount)) : "")
													}}
												>
													{t.name} {fmt(t.amount)}
												</button>
											))}
										</div>
									)}
								</div>

								<div className={`${styles.pocket} ${styles.window}`}>
									<div ref={amountCardRef} className={`${styles.card} ${styles.amountCard}`}>
										<output
											ref={amountRef}
											className={amountN ? styles.amount : `${styles.amount} ${styles.amountEmpty}`}
											style={{ fontSize: amountFontSize(amount.length) }}
											aria-live="polite"
										>
											{fmt(amountN)}
										</output>
										<div className={budget.warn ? `${styles.budget} ${styles.budgetWarn}` : styles.budget}>{budget.text}</div>
									</div>
								</div>

								<Watch when={when} onChange={setWhen} />
								<Keypad amount={amount} onKey={onKey} />
								{errorLine}

								<div className={styles.saveWrap}>
									{/* aria-disabled, not disabled: a click on it points at what's missing */}
									<button
										ref={saveRef}
										type="button"
										className={styles.save}
										aria-disabled={hint ? true : undefined}
										aria-describedby={hint ? hintId : undefined}
										disabled={saving}
										onClick={save}
									>
										{saving ? "Anotando…" : "Anotar"}
									</button>
									{hint && <p id={hintId} className={styles.saveHint}>{hint}</p>}
								</div>
							</div>
						</div>
					)}
				</div>
			)}

			<div ref={ghostRef} className={styles.ghost} aria-hidden="true" />
			<p className="sr-only" aria-live="polite">{said}</p>
		</section>
	)
}

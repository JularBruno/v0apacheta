"use client"

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { Caveat } from "next/font/google"

import { GearStamp } from "@/components/mochila/gear-icons"
import { Keypad } from "@/components/mochila/keypad"
import {
	amountString,
	budgetLine,
	buildEntry,
	dayLabel,
	fmt,
	hhmm,
	missingFields,
	missingHint,
	pressKey,
	suggestionsFor,
	type MochilaCategory,
	type MochilaEntry,
	type MochilaTag,
	type When,
} from "@/components/mochila/mochila-model"
import { anim, springs } from "@/components/mochila/motion"
import { mochilaPalette } from "@/components/mochila/palette"
import { Watch } from "@/components/mochila/watch"
import { merchantKey, suggest, type Memory } from "@/lib/carga-masiva/match"
import { TxType } from "@/lib/schemas/definitions"

import styles from "./pizarron.module.css"
import { TrailMap, hasPlaces } from "./trail-map"

const caveat = Caveat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-chalk" })

/** One movement from the bank, as a paper slip on the board. `id` is its index in the load. */
export type Slip = {
	id: number
	titulo: string
	comercio?: string
	bankCategory?: string
	medio?: string
	amount: number
	type: TxType
	date: Date
	lugar?: string
	direccion?: string
	lat?: number
	lng?: number
	/** what the bank's AI picked from the person's own lists */
	etiqueta?: string
	categoriaApacheta?: string
	/** "dup": repeats an earlier one exactly; "card": paying the card statement */
	flag?: "dup" | "card"
}

export type PizarronViewProps = {
	slips: Slip[]
	categories: MochilaCategory[]
	tags: MochilaTag[]
	/** chalk heading, e.g. "Resumen del banco · 18 al 29 de nov" */
	title: string
	onSave: (entry: MochilaEntry) => Promise<{ id?: string }>
	onUndo?: (saved: { id: string }, entry: MochilaEntry) => Promise<void>
	/** "Cargar otro lote", once the board is clean */
	onReset: () => void
}

type Status = "pending" | "added" | "discarded"
type Draft = { desc: string; type: TxType; amount: string; when: When; cat: string | null; why: string }
type Done = { key: string; slipId: number; saved: { id?: string }; entry: MochilaEntry; fresh: boolean; undoing: boolean }

const FLAGS = {
	card: { short: "pago de tarjeta", long: "Es el pago del resumen de tu tarjeta: si anotás las compras una por una, esto las contaría dos veces." },
	dup: { short: "¿repetido?", long: "Igual a otro de esta carga: mismo título, monto, día y hora. Puede ser un duplicado del resumen." },
}
const PIN_ICON = "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
const clean = (name: string) => name.replace(/­/g, "")
/** the place in a few words: the barrio if the AI sent one, else the address's street and number */
const shortPlace = (s: Slip) => s.lugar?.split(",")[0]?.trim() || s.direccion?.split(",")[0]?.trim() || undefined

/** Tally marks in chalk: four strokes and a diagonal per five. */
function Tally({ n }: { n: number }) {
	const groups = Math.max(1, Math.ceil(n / 5))
	return (
		<svg viewBox={`0 0 ${groups * 30} 34`} style={{ width: groups * 30 }} aria-hidden="true">
			{Array.from({ length: n }, (_, i) => {
				const x = Math.floor(i / 5) * 30
				const k = i % 5
				return k < 4 ? <line key={i} x1={x + 3 + k * 6} y1={4 + (k % 2)} x2={x + 2 + k * 6} y2={30 - (k % 2)} /> : <line key={i} x1={x - 1} y1={26} x2={x + 25} y2={7} />
			})}
		</svg>
	)
}

/**
 * The pizarrón for "Carga masiva con IA": the bank's movements pinned as slips, one at a time on
 * the table. What the person's tags (or the bank's AI) suggest comes prefilled with the reason;
 * they stick a category magnet, fix the description, amount or date if needed, and log it. Then
 * the next slip comes to the table. Repeats and card payments come flagged; "Saltar" sends a slip
 * to the end and "Descartar" sets it aside (recoverable). Logged ones go on the ticket with
 * "Deshacer". The watch and the map tell when and where each one happened.
 */
export function PizarronView({ slips, categories, tags, title, onSave, onUndo, onReset }: PizarronViewProps) {
	const memory = useRef<Memory>(new Map())
	const matchTags = useMemo(() => tags.map((t) => ({ id: t.id, name: t.name, categoryId: t.categoryId, updatedAt: t.updatedAt })), [tags])

	function makeDraft(s: Slip): Draft {
		const sug = suggest({ titulo: s.titulo, comercio: s.comercio, tipo: s.type, etiqueta: s.etiqueta, categoriaApacheta: s.categoriaApacheta }, matchTags, categories, memory.current)
		return { desc: sug?.tagName ?? "", type: s.type, amount: amountString(s.amount), when: { mode: "custom", date: new Date(s.date) }, cat: sug?.categoryId ?? null, why: sug?.why ?? "" }
	}

	const [status, setStatus] = useState<Status[]>(() => slips.map(() => "pending"))
	const [order, setOrder] = useState<number[]>(() => slips.map((s) => s.id))
	const [currentId, setCurrentId] = useState<number | null>(slips.length ? slips[0].id : null)
	const [drafts, setDrafts] = useState<Record<number, Draft>>(() => (slips.length ? { [slips[0].id]: makeDraft(slips[0]) } : {}))
	const [done, setDone] = useState<Done[]>([])
	const [same, setSame] = useState(false)
	const [keypadOpen, setKeypadOpen] = useState(false)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [said, setSaid] = useState("")

	const cardRef = useRef<HTMLElement>(null)
	const queueRef = useRef<HTMLOListElement>(null)
	const descRef = useRef<HTMLInputElement>(null)
	const magnetsRef = useRef<HTMLDivElement>(null)
	const slotRef = useRef<HTMLButtonElement>(null)
	const descId = useId()
	const hintId = useId()

	const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
	const cur = currentId === null ? null : slips[currentId]
	const draft = cur ? drafts[cur.id] : null
	const sel = draft?.cat ? catById.get(draft.cat) : undefined
	const amountN = draft ? Number(draft.amount) || 0 : 0
	const missing = draft ? [...(sel ? [] : (["category"] as const)), ...missingFields(draft.desc, amountN)] : []
	const hint = missing.length ? `Falta ${missing.map((m) => (m === "category" ? "la categoría" : m === "description" ? "la descripción" : "el monto")).join(" y ")}` : null
	const pending = order.filter((id) => status[id] === "pending")
	const added = status.filter((s) => s === "added").length
	const total = status.filter((s) => s !== "discarded").length
	const magnets = categories.filter((c) => c.type === (draft?.type ?? TxType.EXPENSE))
	const others = cur ? pending.filter((id) => id !== cur.id && slips[id].type === cur.type && !slips[id].flag && merchantKey(slips[id]) === merchantKey(cur)) : []
	const mapSlips = useMemo(() => slips.map((s) => ({ id: s.id, lat: s.lat, lng: s.lng, label: shortPlace(s) ?? s.comercio, date: s.date, status: status[s.id] })), [slips, status])
	const showMap = hasPlaces(mapSlips)

	/* ---------- motion ---------- */

	// the slip comes down to the table
	useLayoutEffect(() => {
		if (currentId === null) return
		anim(cardRef.current, [{ transform: "translateY(-18px) rotate(-1.5deg)", opacity: 0 }, { transform: "none", opacity: 1 }], springs().SPRING)
	}, [currentId])

	// in the sideways strip, the slip on the table sits at the left edge
	useEffect(() => {
		const ol = queueRef.current
		const el = ol?.querySelector<HTMLElement>("[aria-current='true']")
		if (!ol || !el || getComputedStyle(ol).flexDirection !== "row") return
		ol.scrollLeft += el.getBoundingClientRect().left - ol.getBoundingClientRect().left - 4
	}, [currentId, status])

	/* ---------- steps ---------- */

	function goTo(id: number | null) {
		setKeypadOpen(false)
		setSame(false)
		setError(null)
		if (id !== null) setDrafts((d) => (d[id] ? d : { ...d, [id]: makeDraft(slips[id]) }))
		setCurrentId(id)
		if (id !== null) {
			const s = slips[id]
			setSaid(`En la mesa: ${s.comercio ?? s.titulo}, ${fmt(s.amount)}, ${dayLabel(s.date)} ${hhmm(s.date)}`)
		}
	}

	/** The next slip to log after `fromId`, in order, wrapping around; null when none is left. */
	function nextAfter(fromId: number, st: Status[], ord: number[]) {
		const i = ord.indexOf(fromId)
		const rest = [...ord.slice(i + 1), ...ord.slice(0, i + 1)]
		return rest.find((id) => st[id] === "pending" && id !== fromId) ?? null
	}

	function update(patch: Partial<Draft>) {
		if (currentId === null) return
		setDrafts((d) => ({ ...d, [currentId]: { ...d[currentId], ...patch } }))
	}

	function pickCat(id: string) {
		if (!draft || draft.cat === id) return
		update({ cat: id, why: "elegido por vos" })
		anim(slotRef.current, [{ transform: "scale(1.15)" }, { transform: "none" }], springs().SOFT)
		setSaid(`Categoría: ${clean(catById.get(id)?.name ?? "")}`)
	}

	function setType(t: TxType) {
		if (!draft || draft.type === t) return
		const keep = draft.cat && catById.get(draft.cat)?.type === t
		update({ type: t, ...(keep ? {} : { cat: null, why: "" }) })
	}

	function onKey(k: string) {
		if (!draft) return
		update({ amount: pressKey(draft.amount, k) })
	}

	async function save() {
		if (!cur || !draft || saving) return
		if (!sel || missing.length) {
			if (!sel) anim(magnetsRef.current, [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 280 })
			else if (!draft.desc.trim()) descRef.current?.focus()
			if (hint) setSaid(hint)
			return
		}
		const entry = buildEntry({ ...sel, type: draft.type }, draft.desc, amountN, draft.when, tags)
		if (!entry) return
		const group = same ? others : []
		setSaving(true)
		setError(null)
		const saved: Done[] = []
		try {
			saved.push({ key: `${cur.id}`, slipId: cur.id, saved: await onSave(entry), entry, fresh: true, undoing: false })
			for (const id of group) {
				const o = slips[id]
				const e: MochilaEntry = { ...entry, amount: o.amount, date: new Date(o.date) }
				saved.push({ key: `${id}`, slipId: id, saved: await onSave(e), entry: e, fresh: true, undoing: false })
			}
		} catch {
			setError(saved.length ? `Se anotaron ${saved.length}, pero falló el resto. Probá de nuevo.` : "No se pudo anotar. Revisá la conexión y probá de nuevo.")
		}
		setSaving(false)
		if (!saved.length) return
		memory.current.set(merchantKey(cur), { categoryId: entry.categoryId, tagId: entry.tagId, tagName: entry.tagName })
		const ids = new Set(saved.map((s) => s.slipId))
		const st = status.map((s, i) => (ids.has(i) ? "added" : s))
		setStatus(st)
		setDone((d) => [...saved.reverse(), ...d.map((x) => ({ ...x, fresh: false }))])
		setSaid(`Anotado: ${entry.tagName}${saved.length > 1 ? ` y ${saved.length - 1} más iguales` : ""}`)
		if (ids.has(cur.id)) goTo(nextAfter(cur.id, st, order))
	}

	function skip() {
		if (!cur || saving) return
		const ord = [...order.filter((id) => id !== cur.id), cur.id]
		setOrder(ord)
		const next = nextAfter(cur.id, status, ord)
		setSaid(`Saltado: ${cur.comercio ?? cur.titulo}. Queda al final.`)
		if (next !== null) goTo(next)
	}

	function discard() {
		if (!cur || saving) return
		const st = status.map((s, i) => (i === cur.id ? "discarded" : s))
		setStatus(st)
		setSaid(`Descartado: ${cur.comercio ?? cur.titulo}`)
		goTo(nextAfter(cur.id, st, order))
	}

	function restore(id: number) {
		setStatus((st) => st.map((s, i) => (i === id ? "pending" : s)))
		if (currentId === null) goTo(id)
	}

	async function undo(item: Done) {
		const id = item.saved.id
		if (!onUndo || !id || item.undoing) return
		setDone((d) => d.map((x) => (x.key === item.key ? { ...x, undoing: true } : x)))
		try {
			await onUndo({ id }, item.entry)
			setDone((d) => d.filter((x) => x.key !== item.key))
			setStatus((st) => st.map((s, i) => (i === item.slipId ? "pending" : s)))
			setSaid(`Deshecho: ${item.entry.tagName}. Volvió a “Por anotar”.`)
			if (currentId === null) goTo(item.slipId)
		} catch {
			setDone((d) => d.map((x) => (x.key === item.key ? { ...x, undoing: false } : x)))
			setError("No se pudo deshacer. Probá de nuevo.")
		}
	}

	function onBoardKey(e: KeyboardEvent<HTMLElement>) {
		if (!draft || e.metaKey || e.ctrlKey || e.altKey) return
		const target = e.target as HTMLElement
		const inText = target instanceof HTMLInputElement && target.type === "text"
		if (e.key === "Enter") {
			if (inText || target.tagName !== "BUTTON") {
				e.preventDefault()
				save()
			}
			return
		}
		if (inText || target instanceof HTMLInputElement || target.getAttribute("role") === "slider") return
		if (keypadOpen) {
			if (/^[0-9]$/.test(e.key)) onKey(e.key)
			else if (e.key === "Backspace") onKey("⌫")
			else if (e.key === "Delete") onKey("DEL")
			else if (e.key === "Escape") setKeypadOpen(false)
			else return
			e.preventDefault()
			return
		}
		// with the keypad closed, a number sticks that magnet (1 is the first, 0 the tenth)
		if (/^[0-9]$/.test(e.key)) {
			const c = magnets[(Number(e.key) + 9) % 10]
			if (c) {
				e.preventDefault()
				pickCat(c.id)
			}
		}
	}

	const discardedSlips = slips.filter((s) => status[s.id] === "discarded")
	const suggestions = draft && sel ? suggestionsFor(tags, sel.id, draft.desc, 4).map((t) => t.name) : []
	const chips = cur && draft ? [cur.comercio, ...suggestions].filter((x, i, a): x is string => !!x && a.indexOf(x) === i && x.toLowerCase() !== draft.desc.trim().toLowerCase()) : []
	const budget = sel ? budgetLine({ ...sel, name: clean(sel.name), type: draft!.type }, amountN) : null

	return (
		<section className={`${mochilaPalette} ${caveat.variable} ${styles.board}`} aria-label="Pizarrón de carga" onKeyDown={onBoardKey}>
			<div className={styles.slate}>
				<div className={styles.head}>
					<div>
						<h2 className={`${styles.chalk} ${styles.title}`}>{title}</h2>
						<p className={styles.sub}>De a uno: elegí la categoría, revisá y anotá. Lo que ya conocés viene con el imán puesto.</p>
					</div>
					<div className={styles.tally} aria-live="polite">
						{added > 0 && <Tally n={added} />}
						<span className={`${styles.chalk} ${styles.tallyText}`}>{added} de {total} anotados</span>
					</div>
				</div>

				<div className={styles.cols}>
					{/* slips still to log */}
					<section className={styles.queue} aria-labelledby={`${descId}-q`}>
						<h3 className={`${styles.chalk} ${styles.colHead}`} id={`${descId}-q`}>
							Por anotar {pending.length > 0 && <span>quedan {pending.length}</span>}
						</h3>
						<ol ref={queueRef} className={styles.slips}>
							{pending.map((id) => {
								const s = slips[id]
								const onTable = id === currentId
								const where = shortPlace(s) ?? (s.lat !== undefined ? "con lugar" : "sin lugar")
								return (
									<li key={id}>
										<button
											type="button"
											className={onTable ? `${styles.slip} ${styles.onTable}` : styles.slip}
											style={{ "--r": `${(((id * 37) % 5) - 2) * 0.6}deg` } as CSSProperties}
											aria-current={onTable ? "true" : undefined}
											aria-label={`${s.comercio ?? s.titulo}, ${fmt(s.amount)}, ${dayLabel(s.date)} ${hhmm(s.date)}${onTable ? ", en la mesa" : ""}`}
											onClick={() => !onTable && !saving && goTo(id)}
										>
											<span className={styles.slipWhen}>{dayLabel(s.date)} · {hhmm(s.date)} · {where}</span>
											<span className={styles.slipName}>{s.comercio ?? s.titulo}</span>
											<span className={s.type === TxType.INCOME ? `${styles.slipAmt} ${styles.in}` : styles.slipAmt}>
												{s.type === TxType.INCOME ? "+" : "−"}{fmt(s.amount)}
											</span>
											<span className={styles.slipRaw}>{s.titulo}</span>
											{s.flag && <span className={styles.slipFlag}>{FLAGS[s.flag].short}</span>}
										</button>
									</li>
								)
							})}
						</ol>
						{discardedSlips.length > 0 && (
							<details className={styles.discarded}>
								<summary>Descartados ({discardedSlips.length})</summary>
								<ul>
									{discardedSlips.map((s) => (
										<li key={s.id}>
											<b>{s.comercio ?? s.titulo} {fmt(s.amount)}</b>
											<button type="button" className={styles.lnk} onClick={() => restore(s.id)}>Recuperar</button>
										</li>
									))}
								</ul>
							</details>
						)}
					</section>

					{/* the slip on the table */}
					<section className={styles.work} aria-label="Movimiento en la mesa">
						{cur && draft ? (
							<>
								<article ref={cardRef} className={styles.card}>
									<span className={`${styles.tack} ${styles.tackL}`} aria-hidden="true" />
									<span className={`${styles.tack} ${styles.tackR}`} aria-hidden="true" />
									<div className={styles.cardTop}>
										<div className={styles.rawBox}>
											<div className={styles.raw}>{cur.titulo}</div>
											<div className={styles.bank}>
												{[cur.bankCategory && `Categoría del banco: ${cur.bankCategory}`, cur.medio].filter(Boolean).join(" · ")}
											</div>
										</div>
										<button
											ref={slotRef}
											type="button"
											className={styles.slot}
											aria-label={sel ? `Categoría: ${clean(sel.name)}. Tocá para sacarla` : "Sin categoría: elegí un imán"}
											onClick={() => (sel ? update({ cat: null, why: "" }) : magnetsRef.current?.querySelector("button")?.focus())}
										>
											{sel ? (
												<>
													<GearStamp icon={sel.icon} className={styles.slotStamp} />
													<span className={styles.slotName}>{clean(sel.name)}</span>
													<span className={styles.slotWhy}>{draft.why || "tocalo para sacarlo"}</span>
												</>
											) : (
												<span className={styles.slotRing}>Pegá un imán</span>
											)}
										</button>
									</div>

									{cur.flag && (
										<div className={styles.flag}>
											<span>{FLAGS[cur.flag].long}</span>
											<button type="button" onClick={discard}>Descartar</button>
										</div>
									)}

									<label className={styles.fieldLabel} htmlFor={descId}>¿En qué?</label>
									<input
										ref={descRef}
										id={descId}
										className={styles.desc}
										type="text"
										autoComplete="off"
										maxLength={60}
										placeholder="Elegí o escribí la descripción"
										value={draft.desc}
										onChange={(e) => update({ desc: e.target.value })}
									/>
									{chips.length > 0 && (
										<div className={styles.suggest} role="group" aria-label="Descripciones posibles">
											{chips.map((c) => (
												<button key={c} type="button" className={styles.sug} onClick={() => update({ desc: c })}>{c}</button>
											))}
										</div>
									)}

									<div className={styles.amountRow}>
										<div className={styles.typeToggle} role="group" aria-label="Tipo">
											<button type="button" aria-pressed={draft.type === TxType.EXPENSE} onClick={() => setType(TxType.EXPENSE)}>Gasto</button>
											<button type="button" aria-pressed={draft.type === TxType.INCOME} onClick={() => setType(TxType.INCOME)}>Ingreso</button>
										</div>
										<button type="button" className={styles.amount} aria-expanded={keypadOpen} onClick={() => setKeypadOpen((o) => !o)}>
											<span>{draft.type === TxType.INCOME ? "+" : ""}{fmt(amountN)}</span>
											<small>{keypadOpen ? "listo" : "corregir"}</small>
										</button>
									</div>
									{keypadOpen && (
										<div className={styles.cardKeys}>
											<Keypad amount={draft.amount} onKey={onKey} />
										</div>
									)}
									<div className={budget?.warn ? `${styles.budget} ${styles.warn}` : styles.budget}>{budget?.text}</div>
									<div className={styles.placeLine}>
										<svg viewBox="0 0 24 24" aria-hidden="true"><path d={PIN_ICON} /></svg>
										{cur.lugar || cur.direccion
											? [cur.lugar, cur.direccion].filter(Boolean).join(" · ")
											: "Sin lugar: compra en línea, transferencia, o el banco no lo dice"}
									</div>
									{error && <p role="alert" className={styles.error}>{error}</p>}
								</article>

								<h3 className={`${styles.chalk} ${styles.magnetsHead}`} id={`${descId}-m`}>
									Pegá un imán <span>{sel ? "tocá otro para cambiar" : draft.type === TxType.EXPENSE ? "de gastos" : "de ingresos"}</span>
								</h3>
								<div ref={magnetsRef} className={styles.magnets} role="group" aria-labelledby={`${descId}-m`}>
									{magnets.map((c, i) => (
										<button
											key={c.id}
											type="button"
											className={draft.cat === c.id ? `${styles.magnet} ${styles.onCard}` : styles.magnet}
											aria-pressed={draft.cat === c.id}
											onClick={() => pickCat(c.id)}
										>
											<GearStamp icon={c.icon} className={styles.magnetStamp} />
											<span className={styles.magnetName}>{c.name}</span>
											{i < 10 && <span className={styles.keyHint} aria-hidden="true">{(i + 1) % 10}</span>}
										</button>
									))}
								</div>

								<div className={styles.actions}>
									{others.length > 0 && (
										<label className={styles.same}>
											<input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} />
											<span>
												Anotar también {others.length === 1 ? "el otro" : `los otros ${others.length}`} de {cur.comercio ?? cur.titulo} con esta categoría y descripción
											</span>
										</label>
									)}
									<button type="button" className={styles.btnChalk} onClick={skip} disabled={pending.length < 2}>Saltar</button>
									<button type="button" className={styles.btnChalk} onClick={discard}>Descartar</button>
									<div className={styles.saveBox}>
										{/* aria-disabled, not disabled: a click on it points at what's missing */}
										<button
											type="button"
											className={styles.btnSave}
											aria-disabled={hint ? true : undefined}
											aria-describedby={hint ? hintId : undefined}
											disabled={saving}
											onClick={save}
										>
											{saving ? "Anotando…" : "Anotar"}
										</button>
										<span className={styles.saveHint} id={hintId}>{hint ?? "Enter también anota"}</span>
									</div>
								</div>
							</>
						) : (
							<div className={styles.finish}>
								<h3 className={styles.chalk}>¡Pizarrón limpio!</h3>
								<p>
									Anotaste {added} {added === 1 ? "movimiento" : "movimientos"}
									{discardedSlips.length ? `. ${discardedSlips.length} quedaron descartados, por si querés recuperarlos.` : "."}
								</p>
								<button type="button" className={styles.btnSave} onClick={onReset}>Cargar otro lote</button>
							</div>
						)}
					</section>

					{/* when and where, and what's logged */}
					<section className={styles.side} aria-label="Cuándo, dónde y anotados">
						{cur && draft && (
							<div className={styles.hang}>
								<svg className={styles.wire} viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
									<path d="M2 36 L50 4 L98 36" fill="none" stroke="#9c9486" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
								</svg>
								<Watch when={draft.when} onChange={(w) => update({ when: w })} original={cur.date} className={styles.hangStrap} />
							</div>
						)}
						{showMap && (
							<figure className={styles.mapPaper}>
								<span className={`${styles.tack} ${styles.tackL}`} aria-hidden="true" />
								<span className={`${styles.tack} ${styles.tackR}`} aria-hidden="true" />
								<TrailMap slips={mapSlips} currentId={currentId} onPick={(id) => !saving && goTo(id)} />
								{cur && (
									<figcaption className={styles.mapCap}>
										<b>{shortPlace(cur) ?? (cur.lat !== undefined ? cur.comercio ?? "Con lugar" : "Sin lugar")}</b>
										{cur.lat !== undefined ? ` · ${[cur.direccion, `${dayLabel(cur.date)}, ${hhmm(cur.date)}`].filter(Boolean).join(" · ")}` : " · el banco no dice dónde fue"}
									</figcaption>
								)}
							</figure>
						)}
						<div className={styles.ticket}>
							<span className={`${styles.tack} ${styles.tackC}`} aria-hidden="true" />
							<div className={styles.ticketTitle}>
								<span>Anotado en esta carga</span>
								<span>{done.length || ""}</span>
							</div>
							{done.length === 0 ? (
								<p className={styles.ticketEmpty}>Todavía nada. Lo que anotes baja acá, con “Deshacer”.</p>
							) : (
								<ul>
									{done.map((d) => (
										<li key={d.key} className={d.fresh ? styles.fresh : undefined}>
											<span className={styles.tName}>
												{d.entry.tagName}
												<small>{clean(catById.get(d.entry.categoryId)?.name ?? "")} · {d.entry.date ? dayLabel(d.entry.date) : ""}</small>
											</span>
											<span className={d.entry.type === TxType.INCOME ? `${styles.tAmt} ${styles.in}` : styles.tAmt}>
												{d.entry.type === TxType.INCOME ? "+" : "−"}{fmt(d.entry.amount)}
											</span>
											{onUndo && d.saved.id && (
												<button type="button" className={styles.lnk} disabled={d.undoing} aria-label={`Deshacer ${d.entry.tagName} ${fmt(d.entry.amount)}`} onClick={() => undo(d)}>
													{d.undoing ? "Deshaciendo…" : "Deshacer"}
												</button>
											)}
										</li>
									))}
								</ul>
							)}
						</div>
					</section>
				</div>

				<div className={styles.tray} aria-hidden="true">
					<span className={styles.chalkStick} />
					<span className={`${styles.chalkStick} ${styles.chalkStickB}`} />
					<span className={styles.eraser} />
				</div>
			</div>
			<p className="sr-only" aria-live="polite">{said}</p>
		</section>
	)
}

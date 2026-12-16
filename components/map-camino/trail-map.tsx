"use client"

import { Fragment, useEffect, useMemo, useRef, useState } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import ApachetaCairn from "@/components/apacheta-cairn"
import Scenery from "@/components/camino/scenery"
import { FORK, type Art } from "@/lib/trail/chapters"
import {
	FORK_STEP,
	MAP_FINISHED,
	MAP_LAYOUT,
	MAP_VERSION,
	QUESTION,
	TRAIL_END_ART,
	isDebt,
	nextNode,
	progress,
	routeFor,
	sequence,
	stageArt,
	switchRoute,
	type MapRoute,
	type MapStage,
} from "@/lib/trail/map-route"
import { useFinancialElements } from "@/lib/hooks/use-financial-elements"
import { useUpdateMapLevel } from "@/lib/hooks/use-update-map-level"
import StepSheet, { type SheetState, type SheetStep } from "./step-sheet"
import { useMapTrail } from "./use-map-trail"
import styles from "./trail-map.module.css"

export type TrailMapStep = SheetStep
/** A node of the map before the user's progress is known. */
export type MapNode = Omit<TrailMapStep, "status">

const SIZE: Record<TrailMapStep["type"], string> = {
	minor: styles.minor,
	major: styles.major,
	chapter: styles.chapter,
	question: "",
}
const STATE: Record<TrailMapStep["status"], string> = {
	completed: styles.completed,
	unlocked: styles.current,
	locked: styles.locked,
}

/** Dismissing "Cargaste una deuda…" is remembered in this browser. */
const DEBT_NOTICE_KEY = "apacheta.map.debtNotice"

/** A place's drawing, feathered into the map like the landing's. */
function Drawing({ art, start }: { art: Art; start?: boolean }) {
	return (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			data-clear
			data-trail-start={start || undefined}
			src={art.src}
			width={art.w}
			height={art.h}
			alt=""
			className={styles.art}
			style={{ ["--aw" as string]: `${art.width}px` }}
		/>
	)
}

/**
 * On Sendero Norte with a debt loaded later in Patrimonio: the map says La cuesta del perro is
 * there whenever they want it. It never moves them by itself.
 */
function useDebtNotice(route: MapRoute | null, elements: Array<{ type: string; currentAmount: number }> | undefined) {
	const [dismissed, setDismissed] = useState(true)
	useEffect(() => setDismissed(localStorage.getItem(DEBT_NOTICE_KEY) === "off"), [])
	const hasDebt = !!elements?.some(isDebt)
	return {
		show: route === "A" && hasDebt && !dismissed,
		dismiss: () => {
			localStorage.setItem(DEBT_NOTICE_KEY, "off")
			setDismissed(true)
		},
	}
}

interface Props {
	/** every node by id: stage headers, the question and the steps */
	nodes: Record<string, MapNode>
	/** the user's saved place on the map, side of the fork, and which ids the place is in */
	initialLevel: string | null
	initialRoute: MapRoute | null
	initialVersion: number | null
}

/**
 * The dashboard map: the landing's trail (Casas nuevas, the fork "¿Tenés deudas?" into Sendero
 * Norte or La cuesta del perro, La vertiente, El bosque de tabaquillos, La cumbre), with every step
 * of the method as a cairn. Each stage opens with its drawing and its cairn at the drawing's foot.
 * The side comes from Patrimonio when Casas nuevas' last step is done; from then on only that side
 * is on the map, full width, so its drawing shows whole (the fork's sign still lets you switch).
 */
export default function TrailMap({ nodes, initialLevel, initialRoute, initialVersion }: Props) {
	const [saved, setSaved] = useState({ level: initialLevel, route: initialRoute, version: initialVersion })
	const prog = useMemo(() => progress(saved.level, saved.route, saved.version), [saved])
	const route = prog.route
	const finished = prog.level === MAP_FINISHED
	const currentId = finished ? sequence(route ?? "A").at(-1)! : prog.level

	/** A stage's header is reached once its first step is. */
	const headStatus = useMemo(() => {
		const out: Record<string, TrailMapStep["status"]> = {}
		for (const stage of [...MAP_LAYOUT.before, MAP_LAYOUT.fork.A, MAP_LAYOUT.fork.B, ...MAP_LAYOUT.after]) {
			out[stage.chapter.id] = prog.status[stage.steps[0].id] === "locked" ? "locked" : "completed"
		}
		return out
	}, [prog])
	const forkPlaces = { A: MAP_LAYOUT.fork.A.chapter.place, B: MAP_LAYOUT.fork.B.chapter.place }
	const node = (id: string): TrailMapStep => {
		if (id === QUESTION) {
			// the sign at the fork: what the data picked, once it has
			const lead = !route
				? nodes[id].lead
				: route === "B"
					? `Tenés una deuda cargada en Patrimonio, así que el camino sigue por ${forkPlaces.B}.`
					: `No tenés deudas cargadas en Patrimonio, así que el camino sigue por el ${forkPlaces.A}.`
			return { ...nodes[id], lead, status: route ? "completed" : "locked" }
		}
		return { ...nodes[id], status: prog.status[id] ?? headStatus[id] ?? "locked" }
	}
	const currentStep = node(currentId)

	const frameRef = useRef<HTMLDivElement>(null)
	const scrollRef = useRef<HTMLDivElement>(null)
	const contentRef = useRef<HTMLDivElement>(null)
	const trailRef = useRef<HTMLDivElement>(null)
	const fullRef = useRef<SVGPathElement>(null)
	const walkedRef = useRef<SVGPathElement>(null)
	const branchRef = useRef<SVGPathElement>(null)

	const [sheetId, setSheetId] = useState(currentId)
	const [sheetState, setSheetState] = useState<SheetState>("peek")
	const [selectedId, setSelectedId] = useState(currentId)
	const [toast, setToast] = useState<string | null>(null)
	const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

	const { mutate: saveProgress } = useUpdateMapLevel()
	const { geometry } = useMapTrail({ trailRef, fullRef, walkedRef, branchFullRef: branchRef, currentId, route })
	// Patrimonio: read at the fork (it picks the side) and on Sendero Norte (a debt loaded later)
	const patrimony = useFinancialElements(currentId === FORK_STEP || route === "A")
	const debtNotice = useDebtNotice(route, patrimony.data?.elements)
	const [deciding, setDeciding] = useState(false)

	const sheetStep = node(sheetId)
	const mode = sheetStep.status === "unlocked" ? "current" : "review"

	function flashToast(msg: string) {
		setToast(msg)
		clearTimeout(toastTimer.current)
		toastTimer.current = setTimeout(() => setToast(null), 2600)
	}

	function goTo(id: string, state: SheetState) {
		setSheetId(id)
		setSelectedId(id)
		setSheetState(state)
	}

	const backToCurrent = () => goTo(currentId, "peek")

	function toggleSheet() {
		if (sheetState !== "open") setSheetState("open")
		else if (mode === "review") backToCurrent()
		else setSheetState("peek")
	}

	function handleCairn(step: TrailMapStep) {
		if (step.status === "locked") {
			flashToast(`Todavía no. Estás en: ${currentStep.title}`)
			return
		}
		if (step.status === "unlocked") goTo(step.id, sheetState === "open" ? "peek" : "open")
		else goTo(step.id, "open")
	}

	function save(level: string, nextRoute: MapRoute | null) {
		setSaved({ level, route: nextRoute, version: MAP_VERSION })
		saveProgress({ mapLevel: level, mapRoute: nextRoute })
	}

	/** Done with a step. At the fork, what's in Patrimonio now picks the side. */
	async function handleComplete(stepId: string) {
		let nextRoute = route
		if (stepId === FORK_STEP) {
			setDeciding(true)
			const { data, isError } = await patrimony.refetch()
			setDeciding(false)
			if (isError || !data) {
				flashToast("No pudimos leer tu Patrimonio. Probá de nuevo.")
				return
			}
			nextRoute = routeFor(data.elements)
			flashToast(nextRoute === "B" ? `Tenés una deuda cargada: seguís por ${forkPlaces.B}.` : `Seguís por el ${forkPlaces.A}.`)
		}
		const next = nextNode(stepId, nextRoute ?? "A") ?? MAP_FINISHED
		save(next, nextRoute)
		if (next !== MAP_FINISHED) goTo(next, "peek")
		else setSheetState("peek")
	}

	function handleSwitch(to: MapRoute) {
		const moved = switchRoute(prog.level, to)
		save(moved.level, moved.route)
		goTo(moved.level, "peek")
	}

	// render helpers (plain functions, not components, so the drawings aren't remounted on every render)

	/** A step's cairn, on its side of the trail. */
	function renderStation(id: string, side: "left" | "right") {
		const step = node(id)
		const showLabel = step.status !== "locked" && (step.status === "unlocked" || selectedId === id)
		return (
			<section
				key={id}
				className={cn(
					styles.station,
					SIZE[step.type],
					STATE[step.status],
					styles[side],
					selectedId === id && styles.isSelected,
				)}
			>
				<button
					data-cairn
					data-step-id={id}
					type="button"
					className={styles.cairn}
					disabled={step.status === "locked"}
					aria-label={step.status === "locked" ? "Paso bloqueado" : step.title}
					onClick={() => handleCairn(step)}
				>
					<span className={styles.halo} aria-hidden="true" />
					<ApachetaCairn />
				</button>
				{showLabel && <span className={styles.label}>{step.title}</span>}
			</section>
		)
	}

	/** A stage: its drawing with the cairn at its foot and the place's name, then its steps. */
	function renderStage(stage: MapStage, first = false) {
		const { chapter } = stage
		const head = node(chapter.id)
		const art = stageArt(chapter.id)
		return (
			<Fragment key={chapter.id}>
				<section
					className={cn(styles.stageHead, STATE[head.status], selectedId === chapter.id && styles.isSelected)}
				>
					{art && <Drawing art={art} start={first} />}
					<button
						data-cairn
						data-step-id={chapter.id}
						type="button"
						className={styles.cairn}
						disabled={head.status === "locked"}
						aria-label={head.status === "locked" ? `${chapter.place} (bloqueado)` : chapter.place}
						onClick={() => handleCairn(head)}
					>
						<span className={styles.halo} aria-hidden="true" />
						<ApachetaCairn />
					</button>
					<span data-clear className={styles.place}>
						{chapter.place}
						<small>{chapter.title}</small>
					</span>
				</section>
				{stage.steps.map((step, i) => renderStation(step.id, i % 2 === 0 ? "left" : "right"))}
			</Fragment>
		)
	}

	/** The sign where the trail splits: "¿Tenés deudas?". */
	function renderQuestion() {
		const q = node(QUESTION)
		return (
			<div className={styles.askRow}>
				<button
					data-cairn
					data-step-id={QUESTION}
					type="button"
					className={cn(styles.ask, STATE[q.status], selectedId === QUESTION && styles.isSelected)}
					disabled={q.status === "locked"}
					onClick={() => handleCairn(q)}
				>
					{FORK.question}
				</button>
			</div>
		)
	}

	return (
		<div ref={frameRef} className={styles.frame}>
			<span className={styles.pill}>
				{prog.done}/{prog.total}
			</span>

			{debtNotice.show && (
				<div className={styles.notice} role="status">
					<p>Cargaste una deuda. {forkPlaces.B} está disponible cuando quieras.</p>
					<button type="button" className={styles.noticeGo} onClick={() => handleSwitch("B")}>
						Ir a {forkPlaces.B}
					</button>
					<button type="button" className={styles.noticeClose} onClick={debtNotice.dismiss} aria-label="Cerrar aviso">
						<X size={16} />
					</button>
				</div>
			)}

			<div ref={scrollRef} className={styles.page}>
				<div ref={contentRef} className={styles.content}>
					<Scenery pageRef={contentRef} scrollHost={scrollRef} geometry={geometry} />

					<div ref={trailRef} data-trail className={styles.trail}>
						<svg className={styles.svg} aria-hidden="true">
							<path ref={fullRef} className={styles.full} />
							<path ref={walkedRef} className={styles.walked} />
							{/* the other side of the fork, drawn only while neither is picked */}
							<path ref={branchRef} className={styles.full} />
						</svg>

						{MAP_LAYOUT.before.map((stage, i) => renderStage(stage, i === 0))}

						{renderQuestion()}

						{/* both sides until Patrimonio picks one; then only the one you walk */}
						<div data-fork className={cn(styles.fork, route && styles.forkPicked)}>
							{(["A", "B"] as const)
								.filter((r) => !route || route === r)
								.map((r) => (
									<div key={r} data-lane={r} className={styles.lane}>
										{renderStage(MAP_LAYOUT.fork[r])}
									</div>
								))}
						</div>

						{MAP_LAYOUT.after.map((stage) => renderStage(stage))}

						{/* the summit: the trail climbs into it and ends there */}
						<div data-trail-end className={styles.trailEnd}>
							<Drawing art={TRAIL_END_ART} />
						</div>
					</div>
				</div>
			</div>

			{toast && <div className={styles.toast}>{toast}</div>}

			<StepSheet
				step={sheetStep}
				state={sheetState}
				mode={mode}
				onToggle={toggleSheet}
				onBack={backToCurrent}
				onComplete={(id) => void handleComplete(id)}
				busy={deciding}
				fork={sheetStep.id === QUESTION ? { route, places: forkPlaces, onSwitch: handleSwitch } : undefined}
			/>
		</div>
	)
}

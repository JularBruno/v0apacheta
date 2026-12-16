"use client"

import Link from "next/link"
import { ArrowRight, Check, X } from "lucide-react"
import { useEffect, useLayoutEffect, useRef, type MouseEvent } from "react"
import { cn } from "@/lib/utils"
import SubscriptionButtonNotification from "@/components/notifications/subscription-notification-button"
import { InstallAppButton } from "@/components/pwa/install-app-button"
import PortfolioLink from "@/components/content/portfolio-link"
import { useStepValidation } from "@/lib/hooks/use-step-validation"
import { renderBold } from "@/components/map/step-content-registry"
import type { MapRoute, StepConfirm, StepKind, StepTool } from "@/lib/trail/map-route"
import styles from "./step-sheet.module.css"

export type SheetState = "closed" | "peek" | "open"

/** What the sheet shows: a step, a stage (its header cairn) or the question at the fork. */
export interface SheetStep {
	id: string
	/** the step's number ("1.4"); none on a stage or the question */
	number?: string
	title: string
	/** under the title: what you do (a step), the stage's phrase, or the question's line */
	lead: string
	/** the lesson (a step) or the stage's copy; paragraphs split by a blank line */
	body?: string
	ifStuck?: string
	tools?: StepTool[]
	kind?: StepKind
	confirm?: StepConfirm
	component?: "install-app" | "notification-button"
	status: "completed" | "unlocked" | "locked"
	type: "chapter" | "question" | "major" | "minor"
}

const KIND_LABEL: Record<StepKind, string> = {
	hacer: "Hacer",
	"usar la app": "Usar la app",
	principio: "Principio",
	radar: "Radar",
	cierre: "Cierre",
}

/** The sign at the fork ("¿Tenés deudas?"): the side Patrimonio picked, and the way to switch. */
export interface ForkChoice {
	/** the side, null before the fork */
	route: MapRoute | null
	/** each side's place name */
	places: Record<MapRoute, string>
	onSwitch: (route: MapRoute) => void
}

interface Props {
	step: SheetStep
	state: SheetState
	/** review = looking back at a completed step */
	mode: "current" | "review"
	onToggle: () => void
	onBack: () => void
	onComplete: (stepId: string) => void
	/** completing is under way (the fork reading Patrimonio) */
	busy?: boolean
	/** only on the sign at the fork */
	fork?: ForkChoice
}

function BackButton({ onBack }: { onBack: () => void }) {
	return (
		<button type="button" className={styles.backBtn} onClick={onBack}>
			← Volver al paso actual
		</button>
	)
}

function ForkFooter({ mode, fork, onBack }: { mode: Props["mode"]; fork: ForkChoice; onBack: () => void }) {
	if (!fork.route) return mode === "review" ? <BackButton onBack={onBack} /> : null
	const other: MapRoute = fork.route === "A" ? "B" : "A"
	return (
		<>
			<span className={styles.doneRow}>
				<Check size={16} /> Vas por {fork.places[fork.route]}
			</span>
			<button type="button" className={styles.ghostBtn} onClick={() => fork.onSwitch(other)}>
				Cambiar a {fork.places[other]}
			</button>
			{mode === "review" && <BackButton onBack={onBack} />}
		</>
	)
}

/**
 * How a step is completed: a button that waits until the app sees it (with a line saying what
 * it waits for), buttons for the person to say so, or both.
 */
function Footer({ step, mode, onBack, onComplete, busy }: Omit<Props, "state" | "onToggle" | "fork">) {
	const confirm = step.confirm ?? {}
	const check = step.status === "unlocked" ? confirm.check : undefined
	const { valid, isLoading: checking } = useStepValidation(check, { poll: !!step.component })

	if (step.type === "chapter") return mode === "review" ? <BackButton onBack={onBack} /> : null

	if (step.status === "completed") {
		return (
			<>
				<span className={styles.doneRow}>
					<Check size={16} /> Completado
				</span>
				{mode === "review" && <BackButton onBack={onBack} />}
			</>
		)
	}

	const buttons = confirm.buttons ?? []
	const waits = !!confirm.check
	// until the app sees it done, the step's widget (install, turn on the notices) is the main
	// thing to do: no "Continuar" that waits next to it, and no hint competing with it
	const widgetFirst = !!step.component && !checking && !valid
	return (
		<>
			{step.component === "notification-button" && <SubscriptionButtonNotification />}
			{step.component === "install-app" && widgetFirst && <InstallAppButton className={styles.installBtn} />}
			{(waits || buttons.length === 0) && !widgetFirst && (
				<button
					type="button"
					className={styles.primaryBtn}
					disabled={checking || !valid || busy}
					onClick={() => onComplete(step.id)}
				>
					{busy ? "Mirando tu Patrimonio…" : checking ? "Verificando…" : (confirm.primary ?? "Continuar")}
					{!checking && !busy && valid && <ArrowRight size={16} />}
				</button>
			)}
			{waits && !checking && !valid && !widgetFirst && confirm.hint && <p className={styles.subNote}>{confirm.hint}</p>}
			{buttons.map((label, i) => (
				<button
					key={label}
					type="button"
					className={!waits && i === 0 ? styles.primaryBtn : styles.ghostBtn}
					disabled={busy}
					onClick={() => onComplete(step.id)}
				>
					{label}
				</button>
			))}
		</>
	)
}

/** Links to the screens the step uses, right under what to do. */
function Tools({ tools }: { tools: StepTool[] }) {
	return (
		<div className={styles.tools}>
			{tools.map((tool) =>
				tool.portfolio ? (
					<PortfolioLink key={tool.href} place="map-end" className={styles.tool}>
						{tool.label} <ArrowRight size={13} />
					</PortfolioLink>
				) : (
					<Link key={tool.href} href={tool.href} className={styles.tool}>
						{tool.label} <ArrowRight size={13} />
					</Link>
				),
			)}
		</div>
	)
}

function statusChip(step: SheetStep) {
	// The sign isn't answered: Patrimonio picks the side, and its lead says which.
	if (step.type === "chapter" || step.type === "question") return null
	if (step.status === "completed") {
		return <span className={cn(styles.chip, styles.chipDone)}>✓ Completado</span>
	}
	return <span className={cn(styles.chip, styles.chipCurrent)}>En curso</span>
}

export default function StepSheet({ step, state, mode, onToggle, onBack, onComplete, busy, fork }: Props) {
	const isStep = step.type === "major" || step.type === "minor"
	const paras = step.body?.split(/\n\n+/) ?? []
	const sheetRef = useRef<HTMLElement>(null)
	const scrollRef = useRef<HTMLDivElement>(null)
	const topRef = useRef<HTMLDivElement>(null)

	// Half-open (entering the map, after Continuar) the card is almost hidden: only the step's
	// number and title show, as tall as they are. A tap opens it with what to do and the buttons.
	useLayoutEffect(() => {
		const top = topRef.current
		const sheet = sheetRef.current
		if (!top || !sheet) return
		const fit = () => sheet.style.setProperty("--top", `${Math.ceil(top.getBoundingClientRect().height)}px`)
		fit()
		if (typeof ResizeObserver === "undefined") return
		const observer = new ResizeObserver(fit)
		observer.observe(top)
		return () => observer.disconnect()
	}, [step.id])

	// back to the top whenever the card isn't open, or shows another step
	useEffect(() => {
		if (state !== "open" && scrollRef.current) scrollRef.current.scrollTop = 0
	}, [state, step.id])

	// half-open on a phone: a tap anywhere on what shows (not on a link or a button) opens it all
	function openFromPeek(e: MouseEvent) {
		if (state !== "peek") return
		if ((e.target as HTMLElement).closest("a, button")) return
		onToggle()
	}

	return (
		<>
			<div className={styles.backdrop} data-show={state === "open"} onClick={onToggle} aria-hidden="true" />

			<aside
				ref={sheetRef}
				className={styles.sheet}
				data-state={state}
				role="dialog"
				aria-modal={state === "open" ? "true" : undefined}
				aria-label={step.title}
			>
				<button type="button" className={styles.handle} onClick={onToggle} aria-label={state === "open" ? "Achicar" : "Ver todo el paso"} aria-expanded={state === "open"}>
					<span className={styles.grip} />
				</button>

				{mode === "review" && (
					<button type="button" className={styles.close} onClick={onBack} aria-label="Volver al paso actual">
						<X size={18} />
					</button>
				)}

				{/* the whole card scrolls: on top what to do and the buttons, under them the rest */}
				<div ref={scrollRef} className={styles.scroll} onClick={openFromPeek} data-testid="sheet-scroll">
					<div className={styles.head}>
						<div ref={topRef}>
							<div className={styles.meta}>
								<span className={styles.paso}>
									{step.number ? `Paso ${step.number}` : step.type === "question" ? "Bifurcación" : "Etapa"}
								</span>
								{step.kind && <span className={cn(styles.chip, styles.chipType)}>{KIND_LABEL[step.kind]}</span>}
								{statusChip(step)}
							</div>

							<h2 className={styles.title}>{step.title}</h2>
						</div>
						<p className={cn(styles.lead, isStep && styles.leadAction)}>{renderBold(step.lead)}</p>
						{step.tools && step.tools.length > 0 && <Tools tools={step.tools} />}

						<div className={styles.action}>
							{fork ? (
								<ForkFooter mode={mode} fork={fork} onBack={onBack} />
							) : (
								<Footer step={step} mode={mode} onBack={onBack} onComplete={onComplete} busy={busy} />
							)}
						</div>
					</div>

					{(paras.length > 0 || step.ifStuck) && (
						<div className={styles.body}>
							{isStep && paras.length > 0 && <p className={styles.label}>Para entender</p>}
							{paras.map((para, i) => (
								<p key={i} className={styles.long}>
									{renderBold(para)}
								</p>
							))}
							{step.ifStuck && (
								<div className={styles.appBox}>
									<p className={styles.appLabel}>Si no sale</p>
									<p className={styles.appPara}>{renderBold(step.ifStuck)}</p>
								</div>
							)}
						</div>
					)}
				</div>
			</aside>
		</>
	)
}

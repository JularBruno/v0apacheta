/**
 * The app map (`/dashboard/mapa`), laid out like the landing: Casas nuevas, then the fork
 * ("¿Tenés deudas?") into Sendero Norte (A, no debts) or La cuesta del perro (B), then La
 * vertiente, El bosque de tabaquillos and La cumbre.
 *
 * The steps come from `app/dashboard/mapa/map-context.json`, which brings down
 * `docs/communication/map-steps.md`: each stage is one of the landing's chapters
 * (`lib/trail/chapters.ts`) and the two with a `route` are the sides of the fork. The side comes
 * from the person's own data: Casas nuevas ends with loading what they have and what they owe
 * (`FORK_STEP`), and a debt or a negative balance there leads to La cuesta del perro (`routeFor`).
 *
 * Progress is a `mapLevel` (the node the user is on), a `mapRoute` (the side of the fork) and a
 * `mapVersion`, all saved on the user. The ids of this map reuse numbers of the first one with
 * other meanings (3.2 was "¿Tenés deudas?"), so a level saved without `mapVersion` 2 is read as an
 * id of the first map and translated (`fromLegacy`).
 */
import mapContext from "@/app/dashboard/mapa/map-context.json"
import { CHAPTERS, CLOSING, MILESTONES, type Art, type Chapter } from "./chapters"

export type MapRoute = "A" | "B"
export const MAP_ROUTES: readonly MapRoute[] = ["A", "B"]

/** What a step is: an action, learning a screen by using it, a lesson, something to keep in mind, or closing a loop. */
export type StepKind = "hacer" | "usar la app" | "principio" | "radar" | "cierre"

export interface StepTool {
	label: string
	href: string
	/** the link to Bruno's portfolio (goes through `PortfolioLink`) */
	portfolio?: boolean
}

/** How a step is completed. */
export interface StepConfirm {
	/** the app sees it: a check in `lib/map-validation-registry.ts` */
	check?: string
	/** while the check doesn't pass: what the app waits for */
	hint?: string
	/** the button that waits for the check (default "Continuar") */
	primary?: string
	/** the person says so: each one completes the step */
	buttons?: string[]
	/** the check map-steps.md asks for that the app can't see yet (not shown) */
	later?: string
}

export interface MapStep {
	id: string
	kind: StepKind
	title: string
	/** what the person understands after the step */
	lesson: string
	/** what they do, in the app */
	action: string
	confirm: StepConfirm
	/** when to change course: the method, never the goal */
	ifStuck?: string
	tools?: StepTool[]
	/** a widget the step shows: the install button or the notifications switch */
	component?: "install-app" | "notification-button"
	/** ids of the first map whose content lives here */
	replaces: string[]
}

/** A stage of the map: a landing chapter and its steps. */
export interface MapStage {
	chapter: Chapter
	/** only on the two sides of the fork */
	route?: MapRoute
	/** what the stage's card on the map adds to the landing chapter's copy (map only) */
	note?: string
	steps: MapStep[]
}

interface RawStage {
	chapter: string
	route?: MapRoute
	note?: string
	steps: MapStep[]
}

function toStage(raw: RawStage): MapStage {
	const chapter = CHAPTERS.find((c) => c.id === raw.chapter)
	if (!chapter) throw new Error(`map-route: no landing chapter "${raw.chapter}"`)
	return { chapter, route: raw.route, note: raw.note, steps: raw.steps }
}

const STAGES = (mapContext as unknown as { stages: RawStage[] }).stages.map(toStage)

function layout(stages: MapStage[]) {
	const lanes = stages.flatMap((s, i) => (s.route ? [i] : []))
	const [a, b] = lanes.map((i) => stages[i])
	if (lanes.length !== 2 || lanes[1] !== lanes[0] + 1 || a.route !== "A" || b.route !== "B") {
		throw new Error("map-route: the map needs two stages side by side, route A then route B")
	}
	return {
		before: stages.slice(0, lanes[0]),
		fork: { A: a, B: b },
		after: stages.slice(lanes[1] + 1),
	}
}

export const MAP_LAYOUT = layout(STAGES)

/** The sign at the fork, "¿Tenés deudas?": not a step, it shows which side the data picked. */
export const QUESTION = "pregunta"

/** The last step before the fork: what the person loads there in Patrimonio picks the side. */
export const FORK_STEP = MAP_LAYOUT.before.at(-1)!.steps.at(-1)!.id

/** What `routeFor` needs of a Patrimonio element. */
export interface PatrimonyElement {
	type: string
	currentAmount: number
}

/** A debt with a balance, or an asset below zero (an overdrawn account). */
export const isDebt = (e: PatrimonyElement) =>
	(e.type === "liability" && Math.abs(e.currentAmount) > 0) || (e.type === "asset" && e.currentAmount < 0)

/** The side of the fork for what's in Patrimonio: La cuesta del perro with a debt, Sendero Norte without. */
export const routeFor = (elements: readonly PatrimonyElement[]): MapRoute => (elements.some(isDebt) ? "B" : "A")

/** Where the user is once the last step is done. */
export const MAP_FINISHED = "fin"

/** The version of the step ids saved with progress. */
export const MAP_VERSION = 2

/** Every step by id. */
export const STEPS: Record<string, MapStep> = Object.fromEntries(STAGES.flatMap((s) => s.steps.map((step) => [step.id, step])))

const ids = (s: MapStage) => s.steps.map((step) => step.id)
const laneIds = (route: MapRoute) => ids(MAP_LAYOUT.fork[route])

/** Every step in unlock order on a route. */
export function sequence(route: MapRoute): string[] {
	return [...MAP_LAYOUT.before.flatMap(ids), ...laneIds(route), ...MAP_LAYOUT.after.flatMap(ids)]
}

/** Every step on the map, both sides of the fork included. */
export const ALL_NODES: string[] = [
	...MAP_LAYOUT.before.flatMap(ids),
	...laneIds("A"),
	...laneIds("B"),
	...MAP_LAYOUT.after.flatMap(ids),
]

/** The drawing at the top of a stage, the cairn standing at its foot. La cumbre has none: its
 * drawing ends the trail (`CLOSING.art`). */
export function stageArt(chapterId: string): Art | undefined {
	if (chapterId === "la-cumbre") return undefined
	const chapter = CHAPTERS.find((c) => c.id === chapterId)
	if (chapter?.art) return chapter.art
	const m = MILESTONES.find((x) => x.at === chapterId)
	return m?.w && m.h ? { src: m.src, width: m.width, w: m.w, h: m.h } : undefined
}
export const TRAIL_END_ART = CLOSING.art

export type NodeStatus = "completed" | "unlocked" | "locked"

export interface MapProgress {
	/** the node the user is on (in this map's ids) */
	level: string
	/** the side of the fork: the saved one, or the side the user stands on. Null before the fork. */
	route: MapRoute | null
	status: Record<string, NodeStatus>
	/** how many steps of the route are done, out of how many */
	done: number
	total: number
}

// ---------- the first map ----------

/** The first map's nodes in unlock order (stage headers included). */
const OLD_ORDER = [
	"stage-1", "1.0", "1.1", "1.1.1", "1.1.2", "1.1.3", "1.2",
	"stage-2", "2.0", "2.1", "2.2", "2.3", "2.4",
	"stage-3", "3.0", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6",
	"stage-4", "4.0", "4.1", "4.2", "4.3",
	"stage-5", "5.0", "5.1", "5.2", "5.3",
]

const replacesOf = (id: string) => STEPS[id]?.replaces ?? []

/**
 * Where a level of the first map lands on this one. The user has done every old step before it,
 * and stands where their old step's content lives now ("home"). They land on the first step up to
 * there whose old content they haven't done yet; a new step with no old content, before home,
 * counts as passed. Past the fork with no route saved, they go on route A (the map offers La
 * cuesta del perro if Patrimonio holds a debt).
 */
export function fromLegacy(oldLevel: string | null | undefined, savedRoute: MapRoute | null | undefined): { level: string; route: MapRoute | null } {
	const first = sequence("A")[0]
	let at = OLD_ORDER.indexOf(oldLevel ?? "")
	if (at === -1) return { level: first, route: savedRoute ?? null }
	const done = new Set(OLD_ORDER.slice(0, at))
	// a stage header stands for the stage's first step
	while (OLD_ORDER[at].startsWith("stage-")) at++
	const oldId = OLD_ORDER[at]

	const passed = (id: string) => {
		const r = replacesOf(id)
		return r.length > 0 && r.every((x) => done.has(x))
	}
	const route = savedRoute ?? (passed(FORK_STEP) ? "A" : null)
	const seq = sequence(route ?? "A")
	const home = seq.findIndex((id) => replacesOf(id).includes(oldId))
	const upTo = home === -1 ? seq.length - 1 : home
	const fork = seq.indexOf(FORK_STEP)
	// a route only counts once the user stands past the fork
	const landOn = (i: number) => ({ level: seq[i], route: i > fork ? route : (savedRoute ?? null) })
	for (let i = 0; i <= upTo; i++) {
		if (replacesOf(seq[i]).length === 0) continue
		if (!passed(seq[i])) return landOn(i)
	}
	return landOn(upTo)
}

// ---------- progress ----------

/**
 * Where a user stands on the map. Nodes before `level` on the route are completed, `level` is
 * unlocked, the rest locked; the side of the fork not taken stays locked. A user already past
 * the fork with no saved route is put on route A.
 */
export function progress(
	savedLevel: string | null | undefined,
	savedRoute: MapRoute | null | undefined,
	savedVersion?: number | null,
): MapProgress {
	const translated = savedVersion === MAP_VERSION ? { level: savedLevel ?? "", route: savedRoute ?? null } : fromLegacy(savedLevel, savedRoute)
	const level = translated.level
	const onLane = MAP_ROUTES.find((r) => laneIds(r).includes(level))
	const pastFork = MAP_LAYOUT.after.some((s) => ids(s).includes(level)) || level === MAP_FINISHED
	const route: MapRoute | null = onLane ?? translated.route ?? (pastFork ? "A" : null)

	const seq = sequence(route ?? "A")
	const at = level === MAP_FINISHED ? seq.length : seq.indexOf(level)
	const current = at === -1 ? 0 : at
	const status: Record<string, NodeStatus> = {}
	for (const id of ALL_NODES) status[id] = "locked"
	seq.forEach((id, i) => {
		status[id] = i < current ? "completed" : i === current ? "unlocked" : "locked"
	})
	return { level: seq[current] ?? MAP_FINISHED, route, status, done: current, total: seq.length }
}

/** The node after `id` on a route (undefined after the last one). */
export function nextNode(id: string, route: MapRoute): string | undefined {
	const seq = sequence(route)
	const i = seq.indexOf(id)
	return i === -1 ? undefined : seq[i + 1]
}

/**
 * Switching sides, any time after the fork: the new route, and where the user lands. Someone on
 * a side or past the fork goes to the start of the new side (switching means crossing it);
 * someone who hasn't reached the fork stays where they are.
 */
export function switchRoute(level: string, to: MapRoute): { level: string; route: MapRoute } {
	const onLane = MAP_ROUTES.some((r) => laneIds(r).includes(level))
	const pastFork = MAP_LAYOUT.after.some((s) => ids(s).includes(level)) || level === MAP_FINISHED
	return { level: onLane || pastFork ? laneIds(to)[0] : level, route: to }
}

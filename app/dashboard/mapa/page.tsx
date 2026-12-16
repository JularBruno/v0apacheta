"use client"

import TrailMap, { type MapNode } from "@/components/map-camino/trail-map"
import { useProfile } from "@/lib/hooks/use-profile"
import { FORK } from "@/lib/trail/chapters"
import { MAP_LAYOUT, QUESTION, STEPS, type StepKind } from "@/lib/trail/map-route"

/** Actions and loops closed get the bigger cairns. */
const BIG: StepKind[] = ["hacer", "cierre"]

/**
 * Every node of the map by id: each stage's header (the landing's chapter: place, phrase and
 * copy), the question at the fork, and the steps from map-context.json (map-steps.md). Where each
 * one sits, and the user's progress, come from `lib/trail/map-route.ts`.
 */
function buildNodes(): Record<string, MapNode> {
	const nodes: Record<string, MapNode> = {}

	for (const { chapter, note } of [...MAP_LAYOUT.before, MAP_LAYOUT.fork.A, MAP_LAYOUT.fork.B, ...MAP_LAYOUT.after]) {
		nodes[chapter.id] = {
			id: chapter.id,
			title: chapter.place,
			lead: chapter.title,
			body: [chapter.tagline, chapter.desc, note].filter(Boolean).join("\n\n"),
			type: "chapter",
		}
	}

	nodes[QUESTION] = {
		id: QUESTION,
		title: FORK.question,
		lead: "El camino sigue según lo que cargaste en Patrimonio.",
		type: "question",
	}

	for (const step of Object.values(STEPS)) {
		nodes[step.id] = {
			id: step.id,
			number: step.id,
			title: step.title,
			lead: step.action,
			body: step.lesson,
			ifStuck: step.ifStuck,
			tools: step.tools,
			kind: step.kind,
			confirm: step.confirm,
			component: step.component,
			type: BIG.includes(step.kind) ? "major" : "minor",
		}
	}

	return nodes
}

const NODES = buildNodes()

export default function MapaPage() {
	const { data: user, isLoading } = useProfile()

	if (isLoading) {
		return (
			<div className="flex h-[calc(100dvh-6rem)] items-center justify-center text-sm text-muted-foreground">
				Cargando mapa…
			</div>
		)
	}

	return (
		<TrailMap
			nodes={NODES}
			initialLevel={user?.mapLevel ?? null}
			initialRoute={user?.mapRoute ?? null}
			initialVersion={user?.mapVersion ?? null}
		/>
	)
}

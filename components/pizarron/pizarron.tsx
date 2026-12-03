"use client"

import { useMemo } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { useDashboard } from "@/app/dashboard/dashboardContext"
import { toMochilaCategories, toMochilaTags, toMovement } from "@/components/mochila/mochila-mappers"
import type { MochilaEntry } from "@/components/mochila/mochila-model"
import type { ParsedMovement } from "@/lib/carga-masiva/parse"
import { useCreateMovement } from "@/lib/hooks/use-create-movements"
import { useDeleteMovement } from "@/lib/hooks/use-delete-movement"
import type { Movement } from "@/lib/schemas/movement"

import { PizarronView } from "./pizarron-view"
import { boardTitle, toSlips } from "./slips"

/**
 * The pizarrón wired to the dashboard: the person's categories (with this month's budget) and
 * tags from `useDashboard`, saving through `useCreateMovement`, "Deshacer" through
 * `useDeleteMovement`. Remount it (a new `key`) for each new load.
 */
export default function Pizarron({ movements, onReset }: { movements: ParsedMovement[]; onReset: () => void }) {
	const { cats, allTags, budgetedCats } = useDashboard()
	const createMovement = useCreateMovement()
	const deleteMovement = useDeleteMovement()
	const queryClient = useQueryClient()

	const slips = useMemo(() => toSlips(movements), [movements])
	const categories = useMemo(() => toMochilaCategories(cats, budgetedCats), [cats, budgetedCats])
	const tags = useMemo(() => toMochilaTags(allTags), [allTags])

	async function onSave(entry: MochilaEntry) {
		const movement = await createMovement.mutateAsync(toMovement(entry))
		// useCreateMovement refreshes balance, movements and tags; "te quedan" needs the month too
		queryClient.invalidateQueries({ queryKey: ["budgeted-categories"] })
		return { id: (movement as Movement & { id?: string }).id }
	}

	async function onUndo(saved: { id: string }, entry: MochilaEntry) {
		await deleteMovement.mutateAsync({ id: saved.id, type: entry.type, amount: entry.amount })
	}

	return (
		<PizarronView
			slips={slips}
			categories={categories}
			tags={tags}
			title={boardTitle(slips)}
			onSave={onSave}
			onUndo={onUndo}
			onReset={onReset}
		/>
	)
}

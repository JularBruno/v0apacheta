"use client"

import { useImperativeHandle, useMemo, useRef, useState, type Ref } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { useDashboard } from "@/app/dashboard/dashboardContext"
import { QuickSpendCategoryDialogs } from "@/components/movements/quick-spend-category-dialogs"
import { ReservaDialog } from "@/components/reserva/reserva-dialog"
import { useCreateMovement } from "@/lib/hooks/use-create-movements"
import { useDeleteMovement } from "@/lib/hooks/use-delete-movement"
import { TxType } from "@/lib/schemas/definitions"
import type { Movement } from "@/lib/schemas/movement"

import { GearStamp } from "./gear-icons"
import { toMochilaCategories, toMochilaTags, toMovement } from "./mochila-mappers"
import type { MochilaEntry } from "./mochila-model"
import { MochilaView, type MochilaHandle } from "./mochila-view"
import { mochilaPalette } from "./palette"

/**
 * The Mochila wired to the dashboard: categories, tags and this month's budgets from
 * `useDashboard`, saving through `useCreateMovement`, "Deshacer" through `useDeleteMovement`.
 * Same props as QuickSpendCard where they overlap (`onAdd`, `financialElementId`), so it
 * can take its place. Must render inside DashboardProvider.
 */
export default function Mochila({
	onAdd,
	financialElementId,
	onClose,
	ref,
}: {
	/** runs after each movement is saved */
	onAdd?: (movement: Movement) => void
	/** logs the movements on this asset instead of the main balance */
	financialElementId?: string
	/** for a host sheet or dialog: "Cerrar" on the closed pack, and after "Cerrar mochila" */
	onClose?: () => void
	/** open the pack from outside: `ref.current.open(TxType.EXPENSE)` */
	ref?: Ref<MochilaHandle>
}) {
	const { cats, allTags, budgetedCats, loadingCats, loadingTags } = useDashboard()
	const createMovement = useCreateMovement()
	const deleteMovement = useDeleteMovement()
	const queryClient = useQueryClient()
	const [createType, setCreateType] = useState<TxType | null>(null)
	const [reserveOpen, setReserveOpen] = useState(false)
	const viewRef = useRef<MochilaHandle>(null)
	useImperativeHandle(ref, () => ({
		open: (type) => viewRef.current?.open(type),
		pick: (categoryId) => viewRef.current?.pick(categoryId),
	}), [])

	const categories = useMemo(() => toMochilaCategories(cats, budgetedCats), [cats, budgetedCats])
	const tags = useMemo(() => toMochilaTags(allTags), [allTags])

	async function onSave(entry: MochilaEntry) {
		const movement = await createMovement.mutateAsync(toMovement(entry, financialElementId))
		// useCreateMovement refreshes balance, movements and tags; the gear's "te quedan" needs the month too
		queryClient.invalidateQueries({ queryKey: ["budgeted-categories"] })
		onAdd?.(movement)
		return { id: (movement as Movement & { id?: string }).id }
	}

	async function onUndo(saved: { id: string }, entry: MochilaEntry) {
		await deleteMovement.mutateAsync({ id: saved.id, type: entry.type, amount: entry.amount, financialElementId })
	}

	return (
		<>
			<MochilaView
				ref={viewRef}
				categories={categories}
				tags={tags}
				loading={loadingCats || loadingTags}
				onSave={onSave}
				onUndo={onUndo}
				onClose={onClose}
				onCreateCategory={setCreateType}
				// the Reserva moves money out of the main balance: not offered on an asset's pack
				onReserve={financialElementId ? undefined : () => setReserveOpen(true)}
			/>
			{!financialElementId && <ReservaDialog open={reserveOpen} onOpenChange={setReserveOpen} />}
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
				// the new category opens right away, ready to log in it
				onCreated={(category) => {
					if (category.id) viewRef.current?.pick(category.id)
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

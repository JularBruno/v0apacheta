"use client"

import QuickSpendCard from "@/components/movements/quick-spend-card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { argentinaMonth } from "@/components/piedras/piedras-model"
import { useBudgetMonth, useReserve } from "@/lib/hooks/use-budget-month"
import { copy } from "@/lib/piedras/copy"

/**
 * The Reserva's transfer. The Reserva of the stone budget is only a plan: its stones are set
 * aside, the money stays in the balance. This says so, and opens the quick-spend card on
 * "Transferencia" from the balance to the reserve asset («Mi reserva»), with what this month's
 * Reserva still has to move already typed. Used from the Mochila's Reserva gear and from the
 * stones' Reserva pile.
 */
export function ReservaDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
	const reserve = useReserve(open)
	const month = useBudgetMonth(argentinaMonth(), open)
	const plan = month.data?.plan
	const pending =
		plan && plan.status === "open" ? Math.max(0, plan.reserveStones * plan.stoneValue - (month.data?.reserveMoved ?? 0)) : 0
	const ready = reserve.data && !month.isLoading

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] grid-cols-[minmax(0,1fr)] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>{copy.reserva.title}</DialogTitle>
					<DialogDescription>
						{copy.reserva.plan(reserve.data?.name ?? copy.reserva.assetName)}
						{pending > 0 && <> {copy.reserva.pending(pending)}</>}
					</DialogDescription>
				</DialogHeader>
				{reserve.isError ? (
					<p role="alert" className="text-sm text-muted-foreground">{copy.reserva.failed}</p>
				) : !ready ? (
					<p role="status" className="text-sm text-muted-foreground">{copy.reserva.loading}</p>
				) : (
					<QuickSpendCard
						key={`${reserve.data!.id}-${pending}`}
						transferTo={{ id: reserve.data!.id, amount: pending || undefined }}
						onAdd={() => onOpenChange(false)}
						onTransfer={() => onOpenChange(false)}
					/>
				)}
			</DialogContent>
		</Dialog>
	)
}

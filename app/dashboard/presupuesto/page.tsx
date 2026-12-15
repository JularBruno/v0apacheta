"use client"

import { Suspense } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { useDashboard } from "@/app/dashboard/dashboardContext"
import TransactionChart from "@/components/dashboard/transaction-chart"
import PaymentReminder from "@/components/payment-reminder/payment-reminder-card"
import Piedras from "@/components/piedras/piedras"
import type { Vista } from "@/components/piedras/piedras-view"
import styles from "@/components/piedras/piedras.module.css"
import { copy } from "@/lib/piedras/copy"

/**
 * El presupuesto: the month in stones. "En números" (`?vista=numeros`) shows the same piles in
 * pesos, with the chart and the payment reminders that lived on this page before.
 */
function Presupuesto() {
	const params = useSearchParams()
	const router = useRouter()
	const pathname = usePathname()
	const { budgetedCats } = useDashboard()
	const vista: Vista = params.get("vista") === "numeros" ? "numeros" : "piedras"

	return (
		<div className="space-y-6">
			<Piedras
				vista={vista}
				onVista={(next) => router.replace(next === "numeros" ? `${pathname}?vista=numeros` : pathname, { scroll: false })}
				numbersExtra={
					<div className={styles.extras}>
						<Link href="/dashboard/historial">{copy.numeros.history}</Link>
						<span>
							{copy.numeros.trail} <Link href="/dashboard/mapa">{copy.numeros.trailLink}</Link>
						</span>
					</div>
				}
			/>
			{vista === "numeros" && (
				<>
					<TransactionChart />
					<PaymentReminder cats={budgetedCats} />
				</>
			)}
		</div>
	)
}

export default function PresupuestoPage() {
	return (
		<Suspense>
			<Presupuesto />
		</Suspense>
	)
}

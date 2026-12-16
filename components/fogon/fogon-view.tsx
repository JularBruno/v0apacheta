"use client"

import type { ReactNode, Ref } from "react"

import { mochilaPalette } from "@/components/mochila/palette"
import { logsText, type Fogon } from "@/lib/fogon/fogon-model"
import { TxType } from "@/lib/schemas/definitions"

import { Fire, type FireHandle } from "./fire"
import styles from "./fogon.module.css"

const FireIcon = () => (
	<svg viewBox="0 0 34 34" aria-hidden="true">
		<path d="M17 4c3 6 9 9 9 17a9 9 0 0 1-18 0c0-5 3-7 4-11 2 3 3 4 5 4 0-4-1-7 0-10z" fill="#f0a24a" stroke="#2d1a0e" strokeWidth="1.4" strokeLinejoin="round" />
		<path d="M17 17c2 3 4 4 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7z" fill="#ffd889" />
	</svg>
)
const LogIcon = () => (
	<svg viewBox="0 0 34 34" aria-hidden="true">
		<path d="M8 20 L20 12 A6 6 0 0 1 26 22 L14 30 Z" fill="#5b3b26" stroke="#2d1a0e" strokeWidth="1.4" strokeLinejoin="round" />
		<circle cx="11" cy="25" r="6.5" fill="#d6ab72" stroke="#2d1a0e" strokeWidth="1.4" />
		<circle cx="11" cy="25" r="3.6" fill="none" stroke="#a77b4a" />
		<circle cx="11" cy="25" r="1.2" fill="#8a5f38" />
	</svg>
)
const StarIcon = () => (
	<svg viewBox="0 0 34 34" aria-hidden="true">
		<path d="M17 4 L20.5 13.5 L30 17 L20.5 20.5 L17 30 L13.5 20.5 L4 17 L13.5 13.5 Z" fill="#2d1a0e" />
	</svg>
)

export type FogonViewProps = {
	/** what to show; undefined while the month's numbers load */
	data?: Fogon
	money: (n: number) => string
	/** "+ Anotar gasto" and "Ingreso": open the Mochila on that type */
	onLog: (type: TxType) => void
	/** the Mochila: beside the band on wide screens, under it on narrow ones */
	pack: ReactNode
	/** the fire, to make it flare when a movement is logged */
	fireRef?: Ref<FireHandle>
}

/**
 * The fogón page: the month, the fire (habit) and the firewood (money) in a night band; the
 * Mochila to log; and "Junto al fuego" with the notes and what each element means.
 *
 * Wide, the Mochila stands beside the band and the notes go under the band, so the month and
 * the pack share the first screen. Narrow, they stack (band, Mochila, notes) and the band
 * keeps two quick actions that open the pack below it; wide, those hide, since the pack's own
 * Gastos and Ingresos are right there. Draws only: the numbers come from lib/fogon/fogon-model.
 */
export function FogonView({ data, money, onLog, pack, fireRef }: FogonViewProps) {
	const loading = !data
	const nights = data ? Array.from({ length: data.daysInMonth }, (_, i) => i + 1) : []
	const baseWord = data?.base === "income" ? "de lo que entró este mes" : data?.base === "budget" ? "de tu presupuesto del mes" : ""

	return (
		<div className={`${mochilaPalette} ${styles.root}`}>
			<div className={styles.page}>
				<section className={styles.sky} aria-labelledby="fogon-left">
					<div className={styles.month}>
						<div className={styles.eyebrow}>{data ? `${data.monthName} · día ${data.day} de ${data.daysInMonth}` : "Este mes"}</div>
						<div className={styles.label} id="fogon-left">{data && data.remaining < 0 ? "Te pasaste por" : "Te quedan"}</div>
						<div className={data && data.remaining < 0 ? `${styles.big} ${styles.over}` : styles.big}>
							{loading ? "—" : money(Math.abs(data.remaining))}
						</div>
						{baseWord && <div className={styles.nightsCap}>{baseWord}</div>}
						{data && data.base !== "none" && (
							<div className={styles.per}>
								≈ <b>{money(data.perDay)}</b> por día hasta el {data.daysInMonth}
							</div>
						)}
						{data && (
							<>
								<div className={styles.nights} aria-hidden="true">
									{nights.map((d) => (
										<span key={d} className={`${styles.night} ${d < data.day ? styles.past : d === data.day ? styles.tonight : ""}`} />
									))}
								</div>
								<div className={styles.nightsCap}>
									Quedan {data.nightsLeft} {data.nightsLeft === 1 ? "noche" : "noches"} de {data.monthName}
								</div>
								<div className={data.forecast.tone === "warn" ? `${styles.forecast} ${styles.warn}` : styles.forecast} role="status">
									<span className={styles.dot} aria-hidden="true" />
									<span>{data.forecast.text}</span>
								</div>
							</>
						)}
					</div>

					{/* the camp: the fire between its two cards, the habit on one side and the firewood on the other */}
					<div className={styles.scene} data-slot="escena" data-level={data?.habit.level}>
						<div className={`${styles.status} ${styles.fire}`}>
							<div className={styles.statusTitle}>{data?.habit.title ?? "El fuego"}</div>
							<div className={styles.statusSub}>{data?.habit.sub ?? "Cada vez que anotás, lo alimentás"}</div>
						</div>
						<div className={styles.fireArt}>
							<Fire ref={fireRef} level={data?.habit.level} />
						</div>
						<div className={`${styles.status} ${styles.wood}`}>
							<div className={styles.statusTitle}>{data ? logsText(data.logs) : "La leña"}</div>
							<div className={styles.statusSub}>1 leño = {money(data?.logUnit ?? 150000)}</div>
						</div>
					</div>

					<div className={styles.actions}>
						<button type="button" className={`${styles.btn} ${styles.primary}`} onClick={() => onLog(TxType.EXPENSE)}>+ Anotar gasto</button>
						<button type="button" className={`${styles.btn} ${styles.ghost}`} onClick={() => onLog(TxType.INCOME)}>Ingreso</button>
					</div>
				</section>

				<div className={styles.pack} id="fogon-mochila">{pack}</div>

				<section className={styles.side} aria-labelledby="fogon-notes">
					<h2 className={styles.notesHead} id="fogon-notes">Junto al fuego</h2>
					<div className={styles.notes}>
						{data?.tightest && (
							<article className={styles.note}>
								<div className={styles.noteKicker}>La categoría más justa</div>
								<div className={styles.noteMain}>{data.tightest.text}</div>
								<div className={styles.noteDetail}>{data.tightest.detail}</div>
								<div className={styles.bar} aria-hidden="true">
									<i style={{ width: `${Math.min(100, 100 - data.tightest.leftPct)}%` }} />
								</div>
							</article>
						)}
						{data?.sinceVisit && (
							<article className={styles.note}>
								<div className={styles.noteKicker}>Desde tu última visita</div>
								<div className={styles.noteMain}>
									{data.sinceVisit.count === 0 ? "Nada nuevo" : `${data.sinceVisit.count} ${data.sinceVisit.count === 1 ? "movimiento" : "movimientos"}`}
								</div>
								{data.sinceVisit.count > 0 && <div className={styles.noteDetail}>{money(data.sinceVisit.total)} en gastos</div>}
							</article>
						)}
						{/* "Mañana vence": payment reminders have no data source yet; the note goes here when they do */}
						{data && !data.tightest && !data.sinceVisit && (
							<article className={styles.note}>
								<div className={styles.noteKicker}>Para empezar</div>
								<div className={styles.noteMain}>Poné presupuesto a tus categorías</div>
								<div className={styles.noteDetail}>Así el fogón te avisa cuál está más justa.</div>
							</article>
						)}
					</div>

					<div className={styles.legend}>
						<div className={styles.legendItem}>
							<FireIcon />
							<div><b>El fuego es tu hábito</b>Cada vez que anotás, lo alimentás. Si pasan días, baja a brasas.</div>
						</div>
						<div className={styles.legendItem}>
							<LogIcon />
							<div><b>La leña es tu plata</b>Cada leño vale {money(data?.logUnit ?? 150000)}. Cuando gastás, va al fuego.</div>
						</div>
						<div className={styles.legendItem}>
							<StarIcon />
							<div><b>Las estrellas son noches</b>Las que quedan en el mes. Leña contra estrellas: ¿te alcanza?</div>
						</div>
					</div>
				</section>
			</div>
		</div>
	)
}

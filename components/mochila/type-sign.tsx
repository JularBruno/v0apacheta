import { TxType } from "@/lib/schemas/definitions"

import styles from "./mochila.module.css"

/** The − or + badge on the Gastos and Ingresos buttons. Decorative: the word is always next to it. */
export function TypeSign({ type }: { type: TxType }) {
	return (
		<span className={styles.sign} aria-hidden="true">
			<svg viewBox="0 0 16 16">
				<path d={type === TxType.INCOME ? "M3 8h10M8 3v10" : "M3 8h10"} />
			</svg>
		</span>
	)
}

"use client"

import { useRef, type MouseEvent } from "react"

import styles from "./mochila.module.css"

function viaKeyboard(el: Element) {
	try {
		return el.matches(":focus-visible")
	} catch {
		return false
	}
}

/**
 * The amount keypad. 1–9 in three columns, 000 and a wide 0 underneath. A fourth column holds
 * the two erase keys: DEL (empties the amount) on top and ⌫ (last digit) at the bottom right,
 * where the thumb expects it. DOM order follows reading order, so Tab goes row by row.
 */
const KEYS = ["1", "2", "3", "DEL", "4", "5", "6", "7", "8", "9", "⌫", "000", "0"]

const LABELS: Record<string, string> = { DEL: "DEL, borrar todo el monto", "⌫": "Borrar el último número" }
const EXTRA: Record<string, string> = { DEL: `${styles.keyFn} ${styles.keyDel}`, "⌫": `${styles.keyFn} ${styles.keyBack}`, "0": styles.keyZero }

export function Keypad({ amount, onKey }: { amount: string; onKey: (key: string) => void }) {
	const padRef = useRef<HTMLDivElement>(null)

	function press(k: string, e: MouseEvent<HTMLButtonElement>) {
		// an erase key that empties the amount disables itself; keep keyboard focus on the keypad
		const emptying = k === "DEL" || (k === "⌫" && amount.length === 1)
		const keyboard = emptying && viaKeyboard(e.currentTarget)
		onKey(k)
		if (keyboard) padRef.current?.querySelector("button")?.focus()
	}

	return (
		<div ref={padRef} className={styles.keypad} role="group" aria-label="Teclado del monto">
			{KEYS.map((k) => (
				<button
					key={k}
					type="button"
					className={EXTRA[k] ? `${styles.key} ${EXTRA[k]}` : styles.key}
					aria-label={LABELS[k]}
					disabled={(k === "DEL" || k === "⌫") && !amount}
					onClick={(e) => press(k, e)}
				>
					{k}
				</button>
			))}
		</div>
	)
}

/**
 * From what the bank's AI returned to slips on the board. Pure, so it's tested on its own.
 */
import { findDuplicates } from "@/lib/carga-masiva/match"
import type { ParsedMovement } from "@/lib/carga-masiva/parse"
import { TxType } from "@/lib/schemas/definitions"

import type { Slip } from "./pizarron-view"

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

/**
 * One slip per movement, in the bank's order. A movement with no type is taken as a gasto,
 * one with no amount comes with $0 (to fill on the keypad), one with no date gets `now`.
 * Card-statement payments and exact repeats come flagged.
 */
export function toSlips(movements: ParsedMovement[], now = new Date()): Slip[] {
	const dups = findDuplicates(movements)
	return movements.map((m, i) => {
		const d = m.fecha ? new Date(m.fecha) : now
		return {
			id: i,
			titulo: m.titulo ?? m.comercio ?? `Movimiento ${i + 1}`,
			comercio: m.comercio,
			bankCategory: m.categoria,
			medio: m.medio,
			amount: m.monto ?? 0,
			type: m.tipo ?? TxType.EXPENSE,
			date: Number.isNaN(d.getTime()) ? now : d,
			lugar: m.lugar,
			direccion: m.direccion,
			lat: m.lat,
			lng: m.lng,
			etiqueta: m.etiqueta,
			categoriaApacheta: m.categoriaApacheta,
			flag: m.pagoTarjeta ? "card" : dups.has(i) ? "dup" : undefined,
		}
	})
}

/** "Resumen del banco · 18 al 29 de nov", from the dates on the slips. */
export function boardTitle(slips: Slip[]): string {
	if (!slips.length) return "Resumen del banco"
	const times = slips.map((s) => s.date.getTime())
	const a = new Date(Math.min(...times))
	const b = new Date(Math.max(...times))
	const day = (d: Date) => `${d.getDate()} de ${MONTHS[d.getMonth()]}`
	if (a.toDateString() === b.toDateString()) return `Resumen del banco · ${day(a)}`
	if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `Resumen del banco · ${a.getDate()} al ${day(b)}`
	return `Resumen del banco · ${day(a)} al ${day(b)}`
}

/**
 * Pure logic behind the Mochila (the backpack card for logging a movement): what the lid
 * pocket shows, what each piece of gear says, how the keypad edits the amount, how the
 * watch moves the date, and what a finished entry looks like. No React, no DOM, so it's
 * all unit-tested on its own.
 */
import { TxType } from "@/lib/schemas/definitions"

/** A category as the backpack shows it: one piece of gear, with how its month is going. */
export type MochilaCategory = {
	id: string
	name: string
	/** lucide icon name saved in the API (e.g. "Home"); mapped to camping gear when there is one */
	icon: string
	type: TxType
	/** monthly budget; 0 means none set */
	budget: number
	/** spent (expense) or received (income) this month */
	spent: number
}

export type MochilaTag = {
	id: string
	name: string
	categoryId: string
	amount: number
	updatedAt: string
}

/** When the movement happened: right now (the API stamps it) or a date set on the watch. */
export type When = { mode: "now" } | { mode: "custom"; date: Date }

/** What the backpack hands over when you tap "Anotar". */
export type MochilaEntry = {
	type: TxType
	categoryId: string
	/** set when the description is exactly one of this category's tags */
	tagId?: string
	tagName: string
	amount: number
	/** only when the watch was moved off "now" */
	date?: Date
}

/** Amounts are whole pesos typed on the keypad, at most this many digits. */
export const MAX_DIGITS = 9

// whole pesos show no decimals; amounts from a bank statement can carry cents ($12.430,50)
const nf = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 })
const nfCents = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fmt = (n: number) => `$${Number.isInteger(Math.round(n * 100) / 100) ? nf.format(n) : nfCents.format(n)}`

const DAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]
export const LCD_DAYS = ["DOM", "LUN", "MAR", "MIE", "JUE", "VIE", "SAB"]

const byRecent = (a: MochilaTag, b: MochilaTag) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)

/** The lid pocket: the most recently used tags of either type whose category still exists. */
export function pocketTags(tags: MochilaTag[], categories: MochilaCategory[], n = 6): MochilaTag[] {
	const ids = new Set(categories.map((c) => c.id))
	return tags.filter((t) => ids.has(t.categoryId)).sort(byRecent).slice(0, n)
}

/** The suggestions under the description: this category's tags, most recent first, minus the one already typed. */
export function suggestionsFor(tags: MochilaTag[], categoryId: string, typed: string, n = 6): MochilaTag[] {
	const current = typed.trim().toLowerCase()
	return tags
		.filter((t) => t.categoryId === categoryId && t.name.toLowerCase() !== current)
		.sort(byRecent)
		.slice(0, n)
}

/** The existing tag a description refers to, if any: same category, same name ignoring case and edges. */
export function matchTag(tags: MochilaTag[], categoryId: string, name: string): MochilaTag | undefined {
	const wanted = name.trim().toLowerCase()
	if (!wanted) return undefined
	return tags.find((t) => t.categoryId === categoryId && t.name.trim().toLowerCase() === wanted)
}

/** The line under each piece of gear. Says nothing when the category has no budget. */
export function gearMeta(cat: MochilaCategory): string {
	if (!cat.budget) return ""
	if (cat.type === TxType.EXPENSE) return `te quedan ${fmt(Math.max(0, cat.budget - cat.spent))}`
	return cat.spent >= cat.budget ? "completo" : `faltan ${fmt(cat.budget - cat.spent)}`
}

/** The line under the amount: where this movement leaves the category's month. */
export function budgetLine(cat: MochilaCategory, amount: number): { text: string; warn: boolean } {
	if (cat.type === TxType.EXPENSE) {
		if (!cat.budget) {
			return { text: `${cat.name}: llevás ${fmt(cat.spent)} este mes${amount ? ` → ${fmt(cat.spent + amount)}` : ""}`, warn: false }
		}
		const left = cat.budget - cat.spent
		const after = left - amount
		let text = `${cat.name}: te quedan ${fmt(Math.max(0, left))}`
		if (amount) text += after >= 0 ? ` → ${fmt(after)}` : ` → te pasarías por ${fmt(-after)}`
		return { text, warn: amount > 0 && after < 0 }
	}
	const of = cat.budget ? ` de ${fmt(cat.budget)}` : ""
	return { text: `${cat.name}: recibiste ${fmt(cat.spent)}${of}${amount ? ` → ${fmt(cat.spent + amount)}` : ""}`, warn: false }
}

/** One keypad press. DEL empties the amount, ⌫ drops the last digit; leading zeros never stick. */
export function pressKey(amount: string, key: string): string {
	if (key === "DEL") return ""
	// an amount with cents came prefilled (a bank statement): ⌫ drops the cents, a digit starts over
	if (amount.includes(".")) {
		if (key === "⌫") return amount.split(".")[0]
		amount = ""
	}
	if (key === "⌫") return amount.slice(0, -1)
	if (!/^\d+$/.test(key)) return amount
	const next = (amount + key).replace(/^0+/, "")
	return next.length > MAX_DIGITS ? amount : next
}

/** The keypad's amount string for a number: whole pesos, or with its cents. */
export const amountString = (n: number | undefined) => (n && n > 0 ? String(Math.round(n * 100) / 100) : "")

/** Long amounts shrink so they always fit the window pocket. */
export function amountFontSize(digits: number): string | undefined {
	if (digits <= 6) return undefined
	if (digits === 7) return "1.95rem"
	if (digits === 8) return "1.7rem"
	return "1.5rem"
}

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const pad = (n: number) => String(n).padStart(2, "0")
export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/** "hoy", "ayer", or "sáb 28". */
export function dayWord(d: Date, now = new Date()): string {
	const diff = Math.round((dayStart(now).getTime() - dayStart(d).getTime()) / 864e5)
	if (diff === 0) return "hoy"
	if (diff === 1) return "ayer"
	return `${DAYS[d.getDay()]} ${d.getDate()}`
}

/** "mié 18/11": for dates that may be weeks back, like a bank statement's. */
export const dayLabel = (d: Date) => `${DAYS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`

export function dayBefore(d: Date): Date {
	return addDays(d, -1)
}

export function addDays(d: Date, n: number): Date {
	const x = new Date(d)
	x.setDate(x.getDate() + n)
	return x
}

/**
 * Dragging the minute hand: snaps to `min` (a multiple of 5). Crossing 12 o'clock moves the
 * hour, and the result never goes past `now`, since you can't log something that hasn't happened.
 */
export function dialTo(date: Date, prevMin: number, min: number, now: Date): Date {
	const d = new Date(date)
	if (prevMin >= 45 && min < 15) d.setHours(d.getHours() + 1)
	else if (prevMin < 15 && min >= 45) d.setHours(d.getHours() - 1)
	d.setMinutes(min, 0, 0)
	return d > now ? new Date(now) : d
}

/** Angle of the pointer around the dial (0° at 12, clockwise) to the nearest 5 minutes. */
export function minutesFromAngle(deg: number): number {
	const a = ((deg % 360) + 360) % 360
	return (Math.round(a / 30) * 5) % 60
}

export const whenDate = (when: When, now = new Date()) => (when.mode === "custom" ? when.date : now)

/** The entry the backpack hands to `onSave`. Undefined until there's a category, a description and an amount. */
export function buildEntry(
	cat: MochilaCategory,
	description: string,
	amount: number,
	when: When,
	tags: MochilaTag[],
): MochilaEntry | undefined {
	const tagName = description.trim()
	if (!tagName || !(amount > 0)) return undefined
	return {
		type: cat.type,
		categoryId: cat.id,
		tagId: matchTag(tags, cat.id, tagName)?.id,
		tagName,
		amount,
		date: when.mode === "custom" ? when.date : undefined,
	}
}

/** What's still missing before "Anotar" can save, in the order the form asks for it. */
export function missingFields(description: string, amount: number): Array<"description" | "amount"> {
	const out: Array<"description" | "amount"> = []
	if (!description.trim()) out.push("description")
	if (!(amount > 0)) out.push("amount")
	return out
}

export function missingHint(missing: Array<"description" | "amount">): string | null {
	if (!missing.length) return null
	const words = missing.map((m) => (m === "description" ? "la descripción" : "el monto"))
	return `Falta ${words.join(" y ")}`
}

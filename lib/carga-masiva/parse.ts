/**
 * Reading what the bank's AI returns for "Carga masiva con IA": a JSON with one object per
 * movement. Tolerant on purpose (field names in Spanish or English, amounts as bank strings,
 * stray text around the JSON), since each bank's assistant answers a little differently.
 */
import { TxType } from "@/lib/schemas/definitions"

export type ParsedMovement = {
	/** ISO datetime of the movement */
	fecha?: string
	/** the line as the bank shows it, e.g. "MERPAGO*CAFEMARTINEZ" */
	titulo?: string
	/** clean merchant or payer name, e.g. "Café Martínez" */
	comercio?: string
	detalle?: string
	monto?: number
	tipo?: TxType
	/** the bank's own category */
	categoria?: string
	estado?: string
	/** how it was paid: tarjeta de crédito, débito, transferencia... */
	medio?: string
	/** where it happened, as text ("Nueva Córdoba, Córdoba") */
	lugar?: string
	direccion?: string
	lat?: number
	lng?: number
	/** one of the person's tag names, picked by the bank's AI from the list in the prompt */
	etiqueta?: string
	/** one of the person's category names, picked by the bank's AI */
	categoriaApacheta?: string
	/** paying the credit card statement: logging it too would count those purchases twice */
	pagoTarjeta?: boolean
}

/**
 * Bank apps here show amounts like "$-5.070 ARS" (Argentine format: "." thousands
 * separator, "," decimal separator). Pulls out the number and infers gasto/ingreso
 * from the sign.
 */
export function parseMonto(raw: unknown): { amount: number; type: TxType } | undefined {
	if (typeof raw === "number" && !Number.isNaN(raw)) {
		return { amount: Math.abs(raw), type: raw < 0 ? TxType.EXPENSE : TxType.INCOME }
	}
	if (typeof raw !== "string") return undefined

	const isNegative = raw.includes("-")
	const digits = raw.replace(/[^\d,.]/g, "")
	if (!digits) return undefined

	const normalized = digits.includes(",")
		? digits.replace(/\./g, "").replace(",", ".") // "." thousands, "," decimal
		: digits.replace(/\./g, "") // no decimal comma: dots are thousands separators

	const amount = Math.abs(Number.parseFloat(normalized))
	if (Number.isNaN(amount)) return undefined

	return { amount, type: isNegative ? TxType.EXPENSE : TxType.INCOME }
}

export function parseTipo(raw: unknown): TxType | undefined {
	const t = String(raw ?? "").toLowerCase().trim()
	if (["gasto", "expense", "debito", "débito", "compra", "retiro"].includes(t)) return TxType.EXPENSE
	if (["ingreso", "income", "credito", "crédito", "deposito", "depósito"].includes(t)) return TxType.INCOME
	return undefined
}

/** A non-empty trimmed string, or undefined ("null", "-" and "n/a" count as empty). */
function text(raw: unknown): string | undefined {
	if (typeof raw !== "string" && typeof raw !== "number") return undefined
	const s = String(raw).trim()
	if (!s || ["null", "undefined", "-", "n/a", "ninguna", "ninguno"].includes(s.toLowerCase())) return undefined
	return s
}

function coord(raw: unknown, limit: number): number | undefined {
	const n = typeof raw === "number" ? raw : typeof raw === "string" ? Number.parseFloat(raw.replace(",", ".")) : Number.NaN
	return Number.isFinite(n) && Math.abs(n) <= limit && n !== 0 ? n : undefined
}

function bool(raw: unknown): boolean | undefined {
	if (typeof raw === "boolean") return raw
	const s = String(raw ?? "").toLowerCase().trim()
	if (["true", "si", "sí", "yes"].includes(s)) return true
	if (["false", "no"].includes(s)) return false
	return undefined
}

/** Best-effort read of a parsed JSON object's fields — matches the bank AI's shape, with a few common fallbacks. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function readFields(item: any): ParsedMovement {
	const montoParsed = parseMonto(item?.monto ?? item?.amount ?? item?.importe ?? item?.valor)
	const titulo = text(item?.titulo ?? item?.descripcion ?? item?.description ?? item?.concepto ?? item?.detalle)
	const detalle = text(item?.descripcion) && item.descripcion !== titulo ? text(item.descripcion) : undefined
	const lugar = item?.lugar ?? item?.ubicacion ?? item?.location
	// "lugar" may come as text or as an object { nombre, direccion, ciudad, lat, lng }
	const lugarObj = lugar && typeof lugar === "object" ? lugar : undefined

	return {
		fecha: text(item?.fecha ?? item?.date),
		titulo,
		comercio: text(item?.comercio ?? item?.merchant ?? item?.nombre_comercio),
		detalle,
		monto: montoParsed?.amount,
		tipo: parseTipo(item?.tipo ?? item?.type) ?? montoParsed?.type,
		categoria: text(item?.categoria ?? item?.category),
		estado: text(item?.estado ?? item?.status),
		medio: text(item?.medio ?? item?.medio_de_pago ?? item?.payment_method),
		lugar: lugarObj ? text([lugarObj.nombre, lugarObj.barrio, lugarObj.ciudad].filter(Boolean).join(", ")) : text(lugar),
		direccion: text(item?.direccion ?? lugarObj?.direccion ?? item?.address),
		lat: coord(item?.lat ?? lugarObj?.lat ?? item?.latitud, 90),
		lng: coord(item?.lng ?? item?.lon ?? lugarObj?.lng ?? lugarObj?.lon ?? item?.longitud, 180),
		etiqueta: text(item?.etiqueta ?? item?.tag),
		categoriaApacheta: text(item?.categoria_apacheta ?? item?.mi_categoria),
		pagoTarjeta: bool(item?.es_pago_de_tarjeta ?? item?.pago_tarjeta),
	}
}

/** Parses the pasted text into an array of raw movement objects, tolerating stray text around the JSON. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractMovements(raw: string): any[] {
	const trimmed = raw.trim()
	if (!trimmed) throw new Error("Pegá el JSON que te devolvió la IA")

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let data: any
	try {
		data = JSON.parse(trimmed)
	} catch {
		const match = trimmed.match(/\[[\s\S]*\]/)
		// the bank's AI answered in words (e.g. it refused because a field was missing)
		if (!match) throw new Error("Eso no es un JSON: la IA de tu banco respondió con texto. Pedile «devolveme el JSON igual, con null en lo que no tengas» y pegá acá lo que te devuelva.")
		data = JSON.parse(match[0])
	}

	const arr = Array.isArray(data)
		? data
		: Array.isArray(data?.movimientos)
			? data.movimientos
			: Array.isArray(data?.movements)
				? data.movements
				: null

	if (!arr) throw new Error("El JSON debe ser un array de movimientos.")
	if (arr.length === 0) throw new Error("El array de movimientos está vacío.")
	return arr
}

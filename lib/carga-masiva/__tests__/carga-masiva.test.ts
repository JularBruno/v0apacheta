import { TxType } from "@/lib/schemas/definitions"

import { bestTag, findDuplicates, merchantKey, normalize, suggest, tagScore, type MatchCategory, type MatchTag, type Memory } from "../match"
import { extractMovements, parseMonto, readFields } from "../parse"
import { buildAiPrompt } from "../prompt"

const CATS: MatchCategory[] = [
	{ id: "ocio", name: "Ocio", type: TxType.EXPENSE },
	{ id: "com", name: "Comestibles", type: TxType.EXPENSE },
	{ id: "serv", name: "Servicios", type: TxType.EXPENSE },
	{ id: "trab", name: "Trabajo", type: TxType.INCOME },
]
const TAGS: MatchTag[] = [
	{ id: "t-cafe", name: "Café", categoryId: "ocio", updatedAt: "2026-11-29" },
	{ id: "t-super", name: "Súper", categoryId: "com", updatedAt: "2026-11-28" },
	{ id: "t-luz", name: "Luz", categoryId: "serv", updatedAt: "2026-11-01" },
	{ id: "t-verd", name: "Verdulería", categoryId: "com", updatedAt: "2026-11-20" },
	{ id: "t-mate", name: "Mate", categoryId: "ocio", updatedAt: "2026-10-01" },
]

describe("reading what the bank's AI returns", () => {
	it("reads Argentine amounts and the sign", () => {
		expect(parseMonto("$-5.070 ARS")).toEqual({ amount: 5070, type: TxType.EXPENSE })
		expect(parseMonto("$1.234,56")).toEqual({ amount: 1234.56, type: TxType.INCOME })
		expect(parseMonto("nada")).toBeUndefined()
	})
	it("reads the new fields: merchant, place, coordinates, the AI's picks and card payments", () => {
		const m = readFields({
			fecha: "2026-11-18T11:12:00.000Z",
			tipo: "gasto",
			titulo: "MERPAGO*CAFEMARTINEZ",
			comercio: "Café Martínez",
			monto: "$-3.200 ARS",
			medio: "tarjeta de débito",
			lugar: "Nueva Córdoba, Córdoba",
			direccion: "Av. Hipólito Yrigoyen 312",
			lat: "-31.4251",
			lng: -64.1872,
			etiqueta: "Café",
			categoria_apacheta: "Ocio",
			es_pago_de_tarjeta: false,
		})
		expect(m).toMatchObject({
			titulo: "MERPAGO*CAFEMARTINEZ",
			comercio: "Café Martínez",
			monto: 3200,
			tipo: TxType.EXPENSE,
			medio: "tarjeta de débito",
			lugar: "Nueva Córdoba, Córdoba",
			direccion: "Av. Hipólito Yrigoyen 312",
			lat: -31.4251,
			lng: -64.1872,
			etiqueta: "Café",
			categoriaApacheta: "Ocio",
			pagoTarjeta: false,
		})
	})
	it("treats null, 0,0 coordinates and empty words as missing, and accepts the place as an object", () => {
		const m = readFields({ titulo: "NETFLIX.COM", monto: -8999, lugar: null, lat: 0, lng: 0, etiqueta: "null", es_pago_de_tarjeta: "no" })
		expect(m).toMatchObject({ lugar: undefined, lat: undefined, lng: undefined, etiqueta: undefined, pagoTarjeta: false })
		const o = readFields({ titulo: "X", monto: "-1", lugar: { nombre: "Güemes", ciudad: "Córdoba", lat: -31.42, lng: -64.19 } })
		expect(o).toMatchObject({ lugar: "Güemes, Córdoba", lat: -31.42, lng: -64.19 })
	})
	it("finds the movements array inside the JSON, or says what's wrong", () => {
		expect(extractMovements('{"movimientos":[{"titulo":"A"}]}')).toHaveLength(1)
		expect(extractMovements('Acá tenés: [{"titulo":"A"},{"titulo":"B"}] saludos')).toHaveLength(2)
		expect(() => extractMovements("")).toThrow("Pegá el JSON")
		expect(() => extractMovements('{"movimientos":[]}')).toThrow("vacío")
	})
})

describe("the prompt", () => {
	const FIELDS = ["fecha", "tipo", "titulo", "comercio", "categoria", "monto", "medio", "direccion", "es_pago_de_tarjeta", "descripcion"]

	it("is short: every field the pizarrón reads, no examples, none of the person's categories or tags", () => {
		const p = buildAiPrompt("2026-11-18", "2026-11-30")
		for (const field of FIELDS) expect(p).toContain(`"${field}"`)
		expect(p).toContain('"categoria": "la categoría que indica el banco"')
		expect(p).not.toMatch(/"(lugar|lat|lng|etiqueta|categoria_apacheta)"/)
		expect(p).not.toMatch(/Ejemplo|Mis categorías|Mis etiquetas/)
		expect(p.length).toBeLessThan(900)
	})

	it("asks for null over no answer when the bank lacks a field", () => {
		expect(buildAiPrompt("2026-11-18", "2026-11-30")).toContain("Sólo fecha, título y monto son obligatorios: lo que no tengas va en null. No inventes datos y no dejes afuera ningún movimiento.")
	})

	it("its shape is what the pizarrón reads", () => {
		const p = buildAiPrompt("2026-11-18", "2026-11-30")
		const shape = p
			.slice(p.indexOf("[{"), p.indexOf("}]") + 2)
			.replace(/("[^"]*")(?: \| "[^"]*")+/g, "$1")
			.replace("true | false", "false")
		const [m] = extractMovements(shape)
		expect(readFields({ ...m, fecha: "2026-11-20T10:00:00.000Z" })).toMatchObject({
			titulo: "texto del movimiento",
			comercio: "nombre limpio del comercio o de quien pagó",
			categoria: "la categoría que indica el banco",
			monto: 1234,
			tipo: TxType.EXPENSE,
			medio: "tarjeta de crédito",
			direccion: "dirección del comercio",
			pagoTarjeta: false,
		})
	})

	it("a pasted answer in words says what to ask the bank's AI", () => {
		expect(() => extractMovements("No puedo devolver un JSON completo y fiable con los datos verificados: la búsqueda encontró 48 movimientos aprobados, pero no están disponibles los detalles de dirección y categoría para cada uno.")).toThrow(/con null en lo que no tengas/)
	})

	it("reads a movement with only date, title and a signed amount", () => {
		expect(readFields({ fecha: "2026-11-20T10:00:00.000Z", tipo: null, titulo: "COMPRA SUPER", categoria: null, monto: "$-5.400 ARS", direccion: null })).toMatchObject({
			fecha: "2026-11-20T10:00:00.000Z",
			titulo: "COMPRA SUPER",
			monto: 5400,
			tipo: TxType.EXPENSE,
			categoria: undefined,
			direccion: undefined,
		})
	})
})

describe("relating bank titles to tags", () => {
	it("normalizes accents, processor prefixes, branch numbers and noise", () => {
		expect(normalize("MERPAGO*CAFEMARTINEZ")).toBe("cafemartinez")
		expect(normalize("SUPERMERCADO DISCO 012")).toBe("supermercado disco")
		expect(normalize("Verdulería Los Andes S.R.L.")).toBe("verduleria los andes")
		expect(merchantKey({ titulo: "MERPAGO*CAFEMARTINEZ", comercio: "Café Martínez" })).toBe("cafe martinez")
		expect(merchantKey({ titulo: "NETFLIX.COM" })).toBe("netflix")
	})
	it("scores a tag against a title: same name, same word, start of a word", () => {
		expect(tagScore("Café", "Café")).toBe(3)
		expect(tagScore("Café", "Café Martínez")).toBe(2)
		expect(tagScore("Súper", "SUPERMERCADO DISCO 012")).toBe(1)
		expect(tagScore("Luz", "LUZAZUL SA")).toBe(0) // short names only count as whole words
		expect(tagScore("Luz", "EPEC LUZ")).toBe(2)
		expect(bestTag("Verdulería Los Andes", TAGS)?.tag.name).toBe("Verdulería")
	})
	it("suggests in order: memory, your tag, the AI's tag, a partial match, the AI's category", () => {
		const memory: Memory = new Map([["cafe martinez", { categoryId: "ocio", tagId: "t-cafe", tagName: "Cafecito" }]])
		const cafe = { titulo: "MERPAGO*CAFEMARTINEZ", comercio: "Café Martínez", tipo: TxType.EXPENSE }
		expect(suggest(cafe, TAGS, CATS, memory)).toMatchObject({ source: "memory", tagName: "Cafecito" })
		expect(suggest(cafe, TAGS, CATS)).toMatchObject({ source: "tag", tagId: "t-cafe", categoryId: "ocio", why: "por tu etiqueta “Café”" })

		const epec = { titulo: "EPEC FACTURA ONLINE", comercio: "EPEC", tipo: TxType.EXPENSE, etiqueta: "luz" }
		expect(suggest(epec, TAGS, CATS)).toMatchObject({ source: "ai-tag", tagId: "t-luz", why: "la IA del banco eligió tu etiqueta “Luz”" })

		const disco = { titulo: "SUPERMERCADO DISCO 012", comercio: "Disco", tipo: TxType.EXPENSE }
		expect(suggest(disco, TAGS, CATS)).toMatchObject({ source: "tag", tagId: "t-super" })

		const netflix = { titulo: "NETFLIX.COM", comercio: "Netflix", tipo: TxType.EXPENSE, etiqueta: "Streaming", categoriaApacheta: "ocio" }
		expect(suggest(netflix, TAGS, CATS)).toEqual({ categoryId: "ocio", source: "ai-category", why: "la IA del banco sugirió Ocio" })
	})
	it("never suggests a category of the other type, or one that doesn't exist", () => {
		expect(suggest({ titulo: "Café", tipo: TxType.INCOME }, TAGS, CATS)).toBeUndefined()
		expect(suggest({ titulo: "X", tipo: TxType.EXPENSE, categoriaApacheta: "Trabajo" }, TAGS, CATS)).toBeUndefined()
		expect(suggest({ titulo: "X", tipo: TxType.EXPENSE, etiqueta: "Inventada" }, TAGS, CATS)).toBeUndefined()
	})
	it("flags exact repeats", () => {
		const items = [
			{ titulo: "DISCO 012", monto: 31200, fecha: "2026-11-27T16:20:00.000Z" },
			{ titulo: "Disco 012", monto: 31200, fecha: "2026-11-27T16:20:00.000Z" },
			{ titulo: "DISCO 012", monto: 31200, fecha: "2026-11-28T16:20:00.000Z" },
		]
		expect([...findDuplicates(items)]).toEqual([1])
	})
})

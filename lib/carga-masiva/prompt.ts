/**
 * The prompt the person pastes into their bank's own AI assistant (several Argentine banks
 * have one built in). It asks for every field the pizarrón can use:
 *  - only approved/settled movements, so "estado" never needs to round-trip;
 *  - an explicit "tipo" (gasto/ingreso) instead of relying on the sign of "monto";
 *  - the merchant's clean name, how it was paid, and where it happened when the bank knows
 *    (text, address, coordinates), so the board can place it on the map;
 *  - whether it's paying the card statement, which would count those purchases twice;
 *  - one of the person's own tags or categories, picked from the lists below, so the bank's
 *    AI does the matching between its wording and theirs. The pizarrón only trusts a pick
 *    that exists in those lists.
 */
import { TxType } from "@/lib/schemas/definitions"

export type PromptContext = {
	categories: Array<{ name: string; type: TxType }>
	/** the person's tags with their category's name, most recently used first */
	tags: Array<{ name: string; category: string }>
}

/** Enough tags to cover the usual ones without making the prompt huge. */
export const PROMPT_TAG_LIMIT = 60

function listsBlock(ctx?: PromptContext): string {
	if (!ctx || (!ctx.categories.length && !ctx.tags.length)) return ""
	const names = (type: TxType) => ctx.categories.filter((c) => c.type === type).map((c) => c.name).join(", ")
	const tags = ctx.tags.slice(0, PROMPT_TAG_LIMIT).map((t) => `${t.name} (${t.category})`).join(", ")
	return `

Mis categorías de gastos: ${names(TxType.EXPENSE) || "ninguna"}.
Mis categorías de ingresos: ${names(TxType.INCOME) || "ninguna"}.${tags ? `\nMis etiquetas (con su categoría): ${tags}.` : ""}`
}

/**
 * Two worked examples, so the bank's AI sees real values in every field: a purchase with a
 * place and a tag, and a transfer received with no place. They say which lists they assume,
 * so the AI doesn't copy "Café" or "Ocio" when the person's lists don't have them.
 */
function examplesBlock(desde: string): string {
	return `

Ejemplo de dos movimientos, sólo para que veas el formato. No los incluyas en la respuesta; acá supongo que en mis listas está la etiqueta "Café" en la categoría "Ocio", y la categoría de ingresos "Trabajo":
[
  {
    "fecha": "${desde}T11:12:00.000Z",
    "tipo": "gasto",
    "titulo": "MERPAGO*CAFEMARTINEZ",
    "comercio": "Café Martínez",
    "categoria": "Gastronomía",
    "monto": "$-3.200 ARS",
    "medio": "tarjeta de débito",
    "lugar": "Nueva Córdoba, Córdoba",
    "direccion": "Av. Hipólito Yrigoyen 312",
    "lat": -31.4253,
    "lng": -64.1862,
    "es_pago_de_tarjeta": false,
    "etiqueta": "Café",
    "categoria_apacheta": "Ocio",
    "descripcion": null
  },
  {
    "fecha": "${desde}T12:00:00.000Z",
    "tipo": "ingreso",
    "titulo": "TRANSF RECIBIDA ESTUDIO PAZ SRL",
    "comercio": "Estudio Paz",
    "categoria": "Transferencias",
    "monto": "$380.000 ARS",
    "medio": "transferencia",
    "lugar": null,
    "direccion": null,
    "lat": null,
    "lng": null,
    "es_pago_de_tarjeta": false,
    "etiqueta": null,
    "categoria_apacheta": "Trabajo",
    "descripcion": null
  }
]`
}

export function buildAiPrompt(desde: string, hasta: string, ctx?: PromptContext): string {
	return `Necesito mis movimientos entre el ${desde} y el ${hasta}, sólo los que estén aprobados o acreditados — no incluyas pendientes, rechazados, anulados ni reversados. Devolvémelos en formato JSON, sin texto adicional ni bloques de código markdown, con este formato exacto:

{
  "desde": "${desde}",
  "hasta": "${hasta}",
  "total": <cantidad de movimientos>,
  "movimientos": [
    {
      "fecha": "YYYY-MM-DDTHH:mm:ss.000Z",
      "tipo": "gasto" | "ingreso",
      "titulo": "el texto del movimiento tal como figura en el resumen",
      "comercio": "nombre limpio del comercio o de quien me pagó, sin códigos ni prefijos como MERPAGO*",
      "categoria": "categoría del movimiento según el banco",
      "monto": "$-1234 ARS",
      "medio": "tarjeta de crédito" | "tarjeta de débito" | "transferencia" | "débito automático" | "efectivo" | "otro",
      "lugar": "barrio y ciudad del comercio, o null si no lo sabés",
      "direccion": "dirección del comercio, o null si no la sabés",
      "lat": <latitud del comercio como número, o null>,
      "lng": <longitud del comercio como número, o null>,
      "es_pago_de_tarjeta": true | false,
      "etiqueta": "una de mis etiquetas de la lista de abajo, o null",
      "categoria_apacheta": "una de mis categorías de la lista de abajo, o null",
      "descripcion": "detalle adicional (opcional)"
    }
  ]
}${examplesBlock(desde)}${listsBlock(ctx)}

Reglas:
- "tipo" es "gasto" para compras/débitos/pagos, o "ingreso" para depósitos/acreditaciones/transferencias recibidas.
- Un objeto por cada movimiento, sin agrupar ni resumir.
- "es_pago_de_tarjeta" es true sólo cuando el movimiento es el pago del resumen de una tarjeta de crédito.
- "lugar", "direccion", "lat" y "lng": sólo si el banco los tiene; no los inventes. Las compras online o las transferencias van con null.
- "etiqueta" y "categoria_apacheta": elegí sólo de mis listas, escritas igual que ahí. Si ninguna corresponde, poné null.
- Devolvé únicamente el JSON, nada más.`
}

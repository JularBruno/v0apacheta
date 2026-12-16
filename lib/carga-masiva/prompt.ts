/**
 * The prompt the person pastes into their bank's own AI assistant (several Argentine banks
 * have one built in). Short on purpose and with no examples: one line with every field the
 * pizarrón reads, then two rules. It sends none of the person's categories or tags (decided
 * 2026-12-16): the bank's AI only reports the category the bank itself gives, and the pizarrón
 * suggests a category on its own (memory, then the person's tags matched against the title).
 *
 * Only date, title and amount are required, and it says so: a bank's AI that lacks a field
 * otherwise refuses to answer at all ("No puedo devolver un JSON completo y fiable…",
 * 2026-12-16; that bank has no address in any movement). Anything it lacks comes as null.
 */
export function buildAiPrompt(desde: string, hasta: string): string {
	return `Pasame mis movimientos aprobados del ${desde} al ${hasta} (sin pendientes, rechazados ni anulados). Respondé sólo con un JSON, sin otro texto, un objeto por movimiento:

[{"fecha": "YYYY-MM-DDTHH:mm:ss.000Z", "tipo": "gasto" | "ingreso", "titulo": "texto del movimiento", "comercio": "nombre limpio del comercio o de quien pagó", "categoria": "la categoría que indica el banco", "monto": -1234, "medio": "tarjeta de crédito" | "tarjeta de débito" | "transferencia" | "débito automático" | "efectivo" | "otro", "direccion": "dirección del comercio", "es_pago_de_tarjeta": true | false, "descripcion": "otro detalle"}]

El monto va negativo si salió plata. Sólo fecha, título y monto son obligatorios: lo que no tengas va en null. No inventes datos y no dejes afuera ningún movimiento.`
}

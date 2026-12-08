const formatter = new Intl.DateTimeFormat("es-AR", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC",
})

/** "2026-09-30" -> "30 de septiembre de 2026". UTC so date-only ISO strings never drift a day. */
export function formatDate(iso: string): string {
	return formatter.format(new Date(iso))
}

const shortFormatter = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "UTC" })

/** "2026-12-05" -> "5 dic"; with `withYear`, "5 dic 2025". For tight spots like the Cuadernito's index. */
export function formatShortDate(iso: string, withYear = false): string {
	const short = shortFormatter.format(new Date(iso))
	return withYear ? `${short} ${new Date(iso).getUTCFullYear()}` : short
}

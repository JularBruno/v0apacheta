/**
 * Text helpers for the map's step sheet (`components/map-camino/step-sheet.tsx`). The steps'
 * widgets (install button, notifications switch) and links to the app's screens come from the
 * step's data in `app/dashboard/mapa/map-context.json`.
 */

/** `**bold**` in a step's text, as <strong>. */
export function renderBold(text: string) {
	return text.split(/(\*\*[^*]+\*\*)/).map((part, i) => (part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part))
}

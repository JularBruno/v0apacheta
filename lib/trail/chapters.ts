/**
 * The stops of the Apacheta trail, as shown on the landing.
 *
 * Names and copy come from `docs/communication/trail-naming.md`. The dashboard
 * map (`app/dashboard/mapa/map-context.json`) still uses the previous names.
 *
 * Consecutive stops with a `route` form the fork: a small sign on the trail
 * asks "¿Tenés deudas?" ("Sí" picked to start with), the trail splits into
 * two, and only the picked side shows its drawing and card. `side` is which side of the trail the
 * cairn sits on; cards float on the opposite side. A `center` stop stacks its
 * drawing, cairn and card in the middle of the trail. The trail itself is a
 * curve computed through the cairns at runtime (see `components/camino/use-trail.ts`).
 */

/** A place's hand-drawn landmark: `width` is how wide it shows (px, capped to the screen), `w`×`h`
 * the file's size, so its room is kept while it loads. */
export interface Art {
	src: string
	width: number
	w: number
	h: number
}

export interface Chapter {
	id: string
	/** what the cairn's badge shows */
	badge: string
	/** where on the trail this happens */
	place: string
	title: string
	tagline: string
	desc: string
	side: "left" | "right" | "center"
	/** the place's drawing, shown with its card (on a `center` stop and at the fork) */
	art?: Art
	/** only on the two sides of the fork: which answer to "¿Tenés deudas?" leads here (not shown on the card) */
	route?: "Sin deudas" | "Con deudas"
	source?: { label: string; url: string }
}

export const CHAPTERS: Chapter[] = [
	{
		id: "la-salida",
		badge: "1",
		place: "Casas nuevas",
		title: "Punto de no retorno",
		tagline: "Comenzá a recorrer el increíble camino: tenés que estar muy atento, ajustá tu paso y revisá tu ruta.",
		desc: "Pudiendo rastrear tus ingresos y gastos, continuá por el Sendero Norte o la cuesta del perro.",
		side: "center",
		art: { src: "/scenery/milestones/casas-nuevas.webp", width: 420, w: 760, h: 479 },
	},
	{
		id: "sendero-norte",
		badge: "A",
		place: "Sendero Norte",
		title: "Creí que era un carancho",
		tagline: "Continuá por el camino que venís: las apachetas guían el camino con vistas al imponente macizo.",
		desc: "Ordená tus presupuestos.",
		side: "left",
		art: { src: "/scenery/milestones/sendero-norte.webp", width: 560, w: 760, h: 463 },
		route: "Sin deudas",
	},
	{
		id: "la-cuesta-del-perro",
		badge: "B",
		place: "La cuesta del perro",
		title: "¿A que no sabés por qué le dicen así?",
		tagline: "Este sendero lleno de tabaquillos y arroyos es muy empinado, te va a dejar con la lengua afuera.",
		desc: "Anotá todos tus gastos y ordená tus deudas para pagarlas lo antes posible.",
		side: "right",
		art: { src: "/scenery/milestones/cuesta-del-perro.webp", width: 500, w: 760, h: 612 },
		route: "Con deudas",
	},
	{
		id: "la-vertiente",
		badge: "3",
		place: "La vertiente",
		title: "Llená la cantimplora",
		tagline: "Los senderos con agua son de lo mejor: rellená la botella con agua fresca.",
		desc: "Armá un fondo de emergencia a través del análisis de tus gastos, presupuestos y oportunidades. Apenas 1 de cada 10 adultos en Argentina dice que usaría sus ahorros ante una emergencia.",
		side: "left",
		source: {
			label: "BCRA, 2024 (datos de 2021)",
			url: "https://www.bcra.gob.ar/archivos/Pdfs/PublicacionesEstadisticas/IIF-segundo-semestre-2023.pdf",
		},
	},
	{
		id: "el-bosque-de-tabaquillos",
		badge: "4",
		place: "El bosque de tabaquillos",
		title: "Qué bueno almorzar al reparo",
		tagline: "Estás en el mejor lugar de la montaña: cerca están el refugio y la canilla, y la cueva de los pobres es buen lugar para frenar.",
		desc: "Usá tu propia información y criterio y apuntá a invertir el 25% de tus ahorros, para que tu plata no pierda tanto valor.",
		side: "right",
	},
	{
		id: "la-cumbre",
		badge: "5",
		place: "La cumbre",
		title: "Banquito IGM",
		tagline: "El antiguo Instituto Geográfico Militar dice que esto es la cima, las vistas son preciosas con estas nubes.",
		desc: "Pensá en tu retiro y en qué querés construir.",
		side: "left",
	},
]

/** The chapters as spots on the trail: one chapter each, two at the fork. */
export const STOPS: Chapter[][] = CHAPTERS.reduce<Chapter[][]>((stops, chapter) => {
	const last = stops[stops.length - 1]
	if (chapter.route && last?.[0].route) last.push(chapter)
	else stops.push([chapter])
	return stops
}, [])

/** The small sign at the fork. Each answer shows the side with that `route` (drawing and card) and
 * hides the other; both stay in the page's HTML. "Sí" is picked to start with, and switching shows
 * a short cairn-stacking wait (`switching`). Copy is a draft. */
export const FORK = {
	question: "¿Tenés deudas?",
	answers: { "Sin deudas": "No", "Con deudas": "Sí" },
	/** the side picked before any answer (1 = "Con deudas") */
	start: 1,
	switching: "Cambiando de sendero…",
} as const

/** Hand-drawn landmarks dropped on the trail after a stop (the landing) or a chapter number (the dashboard map). */
export interface Milestone {
	src: string
	/** landing: render it right after the stop with this chapter `id` */
	at?: string
	/** dashboard map: render it after its chapter with this number */
	after?: number
	/** display width in px (capped to viewport) */
	width: number
	/** the file's size, so its room is kept while it loads */
	w?: number
	h?: number
	/** nudge off the trail centre */
	shift: "left" | "center" | "right"
}

/** The landing's landmarks between stops (originals in docs/design/hitos/). Casas nuevas and the
 * fork's two sides carry their drawing on the chapter (`art`), and the summit ends the trail
 * (`CLOSING.art`). */
export const MILESTONES: Milestone[] = [
	{ src: "/scenery/milestones/vertiente.webp", at: "la-vertiente", width: 520, w: 760, h: 518, shift: "right" },
	{ src: "/scenery/milestones/bosque-tabaquillos.webp", at: "el-bosque-de-tabaquillos", width: 540, w: 760, h: 510, shift: "left" },
]

/** The landmarks the landing draws right after a stop. */
export const milestonesAfter = (stop: Chapter[]): Milestone[] =>
	MILESTONES.filter((m) => stop.some((c) => c.id === m.at))

/** The dashboard map's landmarks, placed by chapter number (it still uses the
 * previous chapters). The river sits right at the top of the trail (`after: 0`
 * — rendered before the first chapter, not after it). */
export const MAP_MILESTONES: Milestone[] = [
	{ src: "/scenery/milestones/river.webp", after: 0, width: 340, shift: "right" },
	{ src: "/scenery/milestones/bridge.webp", after: 2, width: 400, shift: "left" },
	{ src: "/scenery/milestones/outcrop.webp", after: 4, width: 380, shift: "right" },
	{ src: "/scenery/milestones/summit.webp", after: 5, width: 460, shift: "center" },
]

export const HERO = {
	title: "Las apachetas",
	titleAccent: "guiarán tu camino.",
	body: "Seguí el camino para salir de deudas, ahorrar más y construir patrimonio.",
	cta: "Comenzá tu camino",
	scrollHint: "Mirá todo el mapa",
}

/** The end of the trail: the summit's drawing, where the trail ends, and below it a big title, the
 * call to start and who made it (D20). */
export const CLOSING = {
	art: { src: "/scenery/milestones/cumbre.webp", width: 560, w: 760, h: 475 } satisfies Art,
	title: "Seguí las apachetas.",
	cta: "Comenzá tu camino",
	byline: "Apacheta es un proyecto de Bruno Jular, hecho en Córdoba.",
	portfolio: "Mirá su portfolio",
}

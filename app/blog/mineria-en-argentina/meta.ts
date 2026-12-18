import type { ContentMeta } from "@/lib/content/types"

export const meta: ContentMeta = {
	slug: "mineria-en-argentina",
	kind: "post",
	title: "El desarrollo de la minería para Argentina no es una opción",
	description:
		"Chile exporta diez veces más minería que Argentina con la misma cordillera. Qué hay bajo el suelo, qué pasa con el agua y qué proyectos pueden cambiarlo.",
	publishedAt: "2026-12-18",
	// the share image for link previews: the Andes and the Aconcagua from a plane, by Carlos Teixidor Cadenas (CC BY 4.0), credited on the page
	cover: "/blog/mineria-en-argentina/portada-mineria.jpg",
	category: "economia",
	tags: ["minería", "cobre", "litio", "Chile", "Ley de Glaciares", "RIGI", "agua"],
	pinnedRelated: ["proyectos-del-rigi", "donde-estan-las-pymes"],
	// a draft for Bruno to review: noindex and out of the Cuadernito until it is ready
	hidden: true,
}

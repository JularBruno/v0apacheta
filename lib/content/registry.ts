import type { ContentKind, ContentMeta } from "./types"
import { assertValidRegistry } from "./schema"
import { byNewest } from "./sort"
import { meta as queEsLaInflacion } from "@/app/blog/que-es-la-inflacion/meta"
import { meta as queEsUnaPwa } from "@/app/blog/que-es-una-pwa-y-como-crear-una-en-nextjs/meta"
import { meta as solYLuna } from "@/app/blog/el-sol-y-la-luna-en-el-cielo/meta"
import { meta as pensarComoArgentino } from "@/app/blog/el-problema-de-pensar-como-argentino/meta"
import { meta as wimHofPost } from "@/app/blog/respiracion-wim-hof-iceman/meta"
import { meta as mapa } from "@/app/blog/mapa/meta"
import { meta as laCorzuela } from "@/app/blog/la-corzuela/meta"
import { meta as proyectosDelRigi } from "@/app/blog/proyectos-del-rigi/meta"
import { meta as elCuis } from "@/app/blog/el-cuis/meta"
import { meta as precioCombustible } from "@/app/blog/precio-combustible/meta"
import { meta as dondeEstanLasPymes } from "@/app/blog/donde-estan-las-pymes/meta"
import { meta as mineriaEnArgentina } from "@/app/blog/mineria-en-argentina/meta"
import { meta as arbolesNativosDelMonteCordobes } from "@/app/blog/arboles-nativos-del-monte-cordobes/meta"
import { meta as arbolesNativosDeArgentina } from "@/app/blog/arboles-nativos-de-argentina/meta"
import { meta as dondeEstaLaLunaEnNochebuena } from "@/app/blog/donde-esta-la-luna-en-nochebuena/meta"
// [registry:imports] one import line per post/tool, appended by the generator

export const entries: ContentMeta[] = [
	queEsLaInflacion,
	queEsUnaPwa,
	solYLuna,
	pensarComoArgentino,
	wimHofPost,
	mapa,
	laCorzuela,
	proyectosDelRigi,
	elCuis,
	precioCombustible,
	dondeEstanLasPymes,
	mineriaEnArgentina,
	arbolesNativosDelMonteCordobes,
	arbolesNativosDeArgentina,
	dondeEstaLaLunaEnNochebuena,
	// [registry:entries]
]

// Fails the build (and every test importing this) on an invalid or inconsistent registry.
assertValidRegistry(entries)

export function findEntry(slug: string): ContentMeta | undefined {
	return entries.find((entry) => entry.slug === slug)
}

/** Everything that's not hidden: what the index pages and the sitemap show. */
export const listedEntries = entries.filter((entry) => !entry.hidden)

export function listByKind(kind: ContentKind): ContentMeta[] {
	return listedEntries.filter((entry) => entry.kind === kind).sort(byNewest)
}

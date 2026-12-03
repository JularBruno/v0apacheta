/**
 * Relating what the bank says ("MERPAGO*CAFEMARTINEZ") to the person's own tags and
 * categories ("Café" in Ocio). Several sources, most trusted first:
 *
 *  1. memory: what they already chose for this same merchant earlier in this load;
 *  2. a tag whose name is the bank title, or one of its words ("Café" in "cafe martinez");
 *  3. the tag the bank's AI picked from the list the prompt gave it, if it really exists;
 *  4. a tag whose name starts a word of the title ("Súper" in "supermercado disco");
 *  5. the category the bank's AI picked, without a tag.
 *
 * Every suggestion says why, so the person can see where it came from and change it.
 */
import { TxType } from "@/lib/schemas/definitions"

export type MatchTag = { id: string; name: string; categoryId: string; updatedAt?: string }
export type MatchCategory = { id: string; name: string; type: TxType }

export type Suggestion = {
	categoryId: string
	tagId?: string
	/** what to put in the description: an existing tag's name, or what was chosen before */
	tagName?: string
	source: "memory" | "tag" | "ai-tag" | "ai-category"
	why: string
}

/** The movement as far as matching cares. */
export type MatchInput = {
	titulo?: string
	comercio?: string
	tipo?: TxType
	etiqueta?: string
	categoriaApacheta?: string
}

/** Payment processors banks put before the merchant ("MERPAGO*CAFEMARTINEZ"). */
const PROCESSORS = /\b(merpago|mercadopago|mpago|mp|dlo|payu|pedidosya|rappi)\s*\*/g
/** Words that never tell merchants apart. */
const NOISE = /\b(s a i c|s r l|s a s|s a|sa|srl|sas|saic|sociedad|suc|sucursal|www|com|ar|arg|argentina|compra|pago|debito|credito)\b/g

/** Lowercase, no accents, no processor prefix, no branch numbers or punctuation. */
export function normalize(s: string | undefined): string {
	if (!s) return ""
	return s
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(PROCESSORS, " ")
		.replace(/[^a-z0-9]+/g, " ")
		.replace(/\b\d+\b/g, " ")
		.replace(NOISE, " ")
		.replace(/\s+/g, " ")
		.trim()
}

/** The key that groups movements from the same merchant: its clean name, or its bank title. */
export const merchantKey = (m: Pick<MatchInput, "titulo" | "comercio">) => normalize(m.comercio) || normalize(m.titulo)

/**
 * How well a tag name fits a bank title: 3 same name, 2 same word, 1 starts a word, 0 no.
 * Short tag names (3 letters or fewer, like "Luz") only count as whole words.
 */
export function tagScore(tagName: string, title: string): number {
	const t = normalize(tagName)
	const n = normalize(title)
	if (!t || !n) return 0
	if (t === n || t.replace(/ /g, "") === n.replace(/ /g, "")) return 3
	const words = n.split(" ")
	if (t.includes(" ")) return ` ${n} `.includes(` ${t} `) ? 2 : 0
	if (words.includes(t)) return 2
	if (t.length > 3 && words.some((w) => w.startsWith(t))) return 1
	return 0
}

const byRecent = (a: MatchTag, b: MatchTag) => Date.parse(b.updatedAt ?? "") - Date.parse(a.updatedAt ?? "") || 0

/** The best tag for a title among the given ones, with its score. Ties go to the most recently used. */
export function bestTag(title: string, tags: MatchTag[]): { tag: MatchTag; score: number } | undefined {
	let best: { tag: MatchTag; score: number } | undefined
	for (const tag of [...tags].sort(byRecent)) {
		const score = tagScore(tag.name, title)
		if (score > (best?.score ?? 0)) best = { tag, score }
	}
	return best
}

export type Memory = Map<string, { categoryId: string; tagId?: string; tagName: string }>

export function suggest(m: MatchInput, tags: MatchTag[], categories: MatchCategory[], memory: Memory = new Map()): Suggestion | undefined {
	const type = m.tipo
	const catOf = new Map(categories.map((c) => [c.id, c]))
	const fits = (categoryId: string) => !type || catOf.get(categoryId)?.type === type
	const usable = tags.filter((t) => catOf.has(t.categoryId) && fits(t.categoryId))

	const mem = memory.get(merchantKey(m))
	if (mem && catOf.has(mem.categoryId) && fits(mem.categoryId)) {
		return { categoryId: mem.categoryId, tagId: mem.tagId, tagName: mem.tagName, source: "memory", why: "como el anterior de este comercio" }
	}

	// both the clean name and the bank's own line, whichever fits better
	const candidates = [m.comercio, m.titulo].filter(Boolean) as string[]
	const local = candidates.map((c) => bestTag(c, usable)).filter(Boolean).sort((a, b) => b!.score - a!.score)[0]
	const fromTag = (tag: MatchTag, source: Suggestion["source"], why: string): Suggestion => ({ categoryId: tag.categoryId, tagId: tag.id, tagName: tag.name, source, why })

	if (local && local.score >= 2) return fromTag(local.tag, "tag", `por tu etiqueta “${local.tag.name}”`)

	const aiTag = m.etiqueta ? usable.find((t) => normalize(t.name) === normalize(m.etiqueta)) : undefined
	if (aiTag) return fromTag(aiTag, "ai-tag", `la IA del banco eligió tu etiqueta “${aiTag.name}”`)

	if (local) return fromTag(local.tag, "tag", `por tu etiqueta “${local.tag.name}”`)

	const aiCat = m.categoriaApacheta
		? categories.find((c) => normalize(c.name) === normalize(m.categoriaApacheta) && fits(c.id))
		: undefined
	if (aiCat) return { categoryId: aiCat.id, source: "ai-category", why: `la IA del banco sugirió ${aiCat.name}` }

	return undefined
}

/**
 * Indexes of movements that repeat an earlier one exactly: same title, amount and date-time.
 * Bank exports sometimes list a charge twice.
 */
export function findDuplicates(items: Array<{ titulo?: string; monto?: number; fecha?: string }>): Set<number> {
	const seen = new Set<string>()
	const dup = new Set<number>()
	items.forEach((m, i) => {
		if (!m.fecha || m.monto === undefined) return
		const key = `${normalize(m.titulo)}|${m.monto}|${m.fecha}`
		if (seen.has(key)) dup.add(i)
		else seen.add(key)
	})
	return dup
}

export type ContentKind = "post" | "tool"
/** The Cuadernito's categories, in the order of its tabs. A post may have none: it then shows only under "Todas". */
export type BlogCategory = "fauna" | "economia" | "tecnologia"

export const CATEGORY_LABELS: Record<BlogCategory, string> = {
	fauna: "Fauna",
	economia: "Economía",
	tecnologia: "Tecnología",
}

export interface ContentMeta {
	slug: string
	kind: ContentKind
	/** at most 60 chars */
	title: string
	/** at most 155 chars, also the meta description */
	description: string
	/** ISO date, e.g. "2026-09-30" */
	publishedAt: string
	updatedAt?: string
	/** required when kind === "post", forbidden on tools */
	category?: BlogCategory
	/** drives related-content scoring */
	tags: string[]
	/** optional manual slugs, shown first in the sidebar */
	pinnedRelated?: string[]
	/** schema.org applicationCategory for tools, e.g. "HealthApplication"; defaults to "FinanceApplication" */
	applicationCategory?: string
	/** path under /public, e.g. "/blog/inflacion.webp" */
	cover?: string
	/**
	 * Hidden: kept out of the index pages, the sidebar's related links and the sitemap, and marked
	 * noindex. Its URL still works, so it can be read or reviewed by whoever has the link.
	 */
	hidden?: boolean
}

export interface SeoSource {
	name: string
	url: string
}

export interface FaqItem {
	question: string
	answer: string
}

export interface ContentSeo {
	/** 2-3 sentences, written to win the featured snippet */
	summary: string
	faq?: FaqItem[]
	/** at least one */
	sources: SeoSource[]
}

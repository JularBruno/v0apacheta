"use client"

import { useState, type ReactNode } from "react"
import NotebookIndex from "@/components/content/notebook-index"
import PortfolioLink from "@/components/content/portfolio-link"
import { CATEGORY_LABELS, type BlogCategory, type ContentMeta } from "@/lib/content/types"
import styles from "./cuadernito.module.css"

const TAB_COLORS: Record<BlogCategory, string> = { fauna: "#c9cf9a", economia: "#e6c07e", tecnologia: "#a9c4d6" }

const TAB =
	"inline-flex shrink-0 items-start whitespace-nowrap rounded-t-[10px] px-2.5 text-xs font-extrabold text-[#2d1a0e] no-underline sm:px-4 sm:text-[13px]"
const LOW = "mt-1.5 min-h-9 pt-2 shadow-[inset_0_-6px_8px_-6px_rgba(45,26,14,.35)] transition-[margin] hover:mt-0.5 motion-reduce:transition-none"

/**
 * The /blog page: a strip of the landing's parchment whose bottom edge carries tabs, like the top
 * of a notebook. "Portfolio" first (the Cuadernito's main destination), then the category tabs:
 * "Todas" (selected at first) and one per category that has posts (a post without a category
 * shows only under "Todas"). The selected tab takes the
 * page's color, so it opens onto the page below: the plain index (`intro`, then the list, then
 * `after`). A tab filters the list in place; every post is in the server HTML, so without JS the
 * list simply shows them all. On phones the tab row scrolls sideways.
 */
export default function CuadernitoIndex({
	posts,
	brand,
	intro,
	after,
}: {
	posts: ContentMeta[]
	brand: ReactNode
	intro: ReactNode
	after: ReactNode
}) {
	const [category, setCategory] = useState<BlogCategory | undefined>(undefined)
	const present = new Set(posts.map((post) => post.category))
	const categories = (Object.keys(CATEGORY_LABELS) as BlogCategory[]).filter((key) => present.has(key))
	const tabs: { key?: BlogCategory; label: string; color: string }[] = [
		{ label: "Todas", color: "#e3d6b8" },
		...categories.map((key) => ({ key, label: CATEGORY_LABELS[key], color: TAB_COLORS[key] })),
	]

	return (
		<>
			<header data-variant="header" className={styles.ground}>
				<div className="mx-auto max-w-4xl px-5 sm:px-6">
					<div className="pb-5 pt-5 sm:pb-6">{brand}</div>
					<div className="-mx-5 flex items-end gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
						<PortfolioLink place="index-tab" className={`${TAB} ${LOW} mr-2 bg-[#7fb3a9] text-[#10302a] sm:mr-6`}>
							Portfolio
						</PortfolioLink>
						{posts.length > 0 && (
							<div role="group" aria-label="Categorías" className="flex items-end gap-1.5">
								{tabs.map((tab) => {
									const selected = tab.key === category
									return (
										<button
											key={tab.label}
											type="button"
											aria-pressed={selected}
											onClick={() => setCategory(tab.key)}
											style={selected ? undefined : { backgroundColor: tab.color }}
											className={`${TAB} ${selected ? "min-h-[42px] bg-background pt-2.5" : LOW}`}
										>
											{tab.label}
										</button>
									)
								})}
							</div>
						)}
					</div>
				</div>
			</header>
			<main className="mx-auto max-w-4xl px-5 pb-10 pt-6 sm:px-6">
				{intro}
				<section aria-label="Índice" className="mt-8">
					{posts.length === 0 ? (
						<p className="text-muted-foreground">Pronto vas a encontrar artículos acá.</p>
					) : (
						<NotebookIndex posts={posts} category={category} />
					)}
				</section>
				{after}
			</main>
		</>
	)
}

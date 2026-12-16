import Link from "next/link"
import { caveat } from "@/components/content/caveat"
import PortfolioLink from "@/components/content/portfolio-link"
import styles from "./cuadernito-header.module.css"

const LINK = "inline-flex min-h-10 items-center rounded-lg px-2.5 text-[13px] font-bold text-[#2d1a0e] transition-colors hover:bg-[#2d1a0e]/[0.07]"

/**
 * Top of every Cuadernito post: a slim parchment bar that stays at the top while you read, so the
 * Cuadernito (and its index) is one tap away from anywhere in a post. "Cuadernito" goes to the
 * index; then Apacheta, and on the right the index, the Comunidad links at the bottom of the page,
 * the app and, as the main button, Bruno's portfolio. No donation in the Cuadernito.
 * Server-rendered links, no JS; no headings, so the page's <h1> stays the first one.
 */
export default function CuadernitoHeader() {
	return (
		<header data-variant="header" className={`${styles.bar} sticky top-0 z-30`}>
			<div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-5 sm:px-6">
				<p className="flex min-w-0 items-baseline gap-2">
					<Link href="/blog" className={`${caveat.className} text-[34px] font-bold leading-none text-[#2d1a0e] hover:text-[#8b3a2a]`}>
						Cuadernito
					</Link>
					<span className="hidden font-mono text-xs text-[#5a4636] sm:inline">
						de{" "}
						<Link href="/" className="font-bold underline-offset-2 hover:underline">
							Apacheta
						</Link>
					</span>
				</p>
				<nav aria-label="Cuadernito" className="flex shrink-0 items-center gap-0.5">
					<Link href="/blog" className={LINK}>
						Índice
					</Link>
					<a href="#comunidad" className={`${LINK} hidden md:inline-flex`}>
						Ver redes
					</a>
					<Link href="/onboarding" className={`${LINK} hidden md:inline-flex`}>
						Comenzá tu camino
					</Link>
					<PortfolioLink
						place="post-bar"
						className="ml-1 inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-[13px] font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-500"
					>
						Mi portfolio
					</PortfolioLink>
				</nav>
			</div>
		</header>
	)
}

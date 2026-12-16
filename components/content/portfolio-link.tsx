import Link from "next/link"
import type { ReactNode } from "react"

/** Bruno's portfolio, where the Cuadernito sends its readers (decision D20). */
export const PORTFOLIO_HREF = "/brunojular"

/** Where a portfolio link sits (the Cuadernito, or the end of the landing); counting clicks can read it from `data-portfolio-link`. */
export type PortfolioPlace = "index-tab" | "post-bar" | "post-end" | "landing-end" | "map-end"

/**
 * Every link from the Cuadernito (and the landing) to the portfolio goes through here, so measuring the clicks
 * (or changing the destination) is a change in one place.
 */
export default function PortfolioLink({ place, className, children }: { place: PortfolioPlace; className?: string; children: ReactNode }) {
	return (
		<Link href={PORTFOLIO_HREF} data-portfolio-link={place} className={className}>
			{children}
		</Link>
	)
}

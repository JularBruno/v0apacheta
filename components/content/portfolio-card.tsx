import PortfolioLink from "@/components/content/portfolio-link"
import styles from "./cuadernito.module.css"

/**
 * End of every post: a note on the notebook's squared paper sending the reader who made it this far
 * to Bruno's portfolio. A <section> (not an <aside>: the sidebar is the page's only aside) with no
 * heading, so the post's outline stays the post's own.
 */
export default function PortfolioCard() {
	return (
		<section
			aria-label="Mi portfolio"
			className={`${styles.paper} mt-12 flex flex-col gap-4 rounded-md px-5 py-6 pl-12 shadow-[0_10px_24px_rgba(45,26,14,.14)] [--margin:30px] sm:flex-row sm:items-center sm:justify-between sm:pl-14 sm:[--margin:36px]`}
		>
			<p className="max-w-md text-base font-semibold leading-snug text-[#2d1a0e]">
				¡Qué bueno que llegaste al final! Podés revisar mi portfolio de software.
			</p>
			<PortfolioLink
				place="post-end"
				className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-500"
			>
				Ver mi portfolio
			</PortfolioLink>
		</section>
	)
}

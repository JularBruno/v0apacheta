"use client"

import { Fragment, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import PortfolioLink from "@/components/content/portfolio-link"
import { CLOSING, FORK, HERO, STOPS, milestonesAfter, type Chapter, type Milestone } from "@/lib/trail/chapters"
import CaminoNav from "./nav"
import CaminoFooter from "./camino-footer"
import ChapterStation, { Art } from "./chapter-station"
import Scenery from "./scenery"
import { useTrail } from "./use-trail"
import styles from "./camino.module.css"

function ArrowRight() {
	return (
		<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
			<path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
		</svg>
	)
}

function CtaButton({ children }: { children: ReactNode }) {
	return (
		<Link
			href="/onboarding"
			className="inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-base font-bold text-primary-foreground shadow-lg transition-colors hover:bg-primary-500 hover:shadow-xl"
		>
			{children}
			<ArrowRight />
		</Link>
	)
}

function MilestoneFigure({ m }: { m: Milestone }) {
	return (
		<figure
			data-clear
			className={cn(styles.milestone, styles[`shift_${m.shift}` as const])}
			style={{ ["--mw" as string]: `${m.width}px` }}
		>
			<img src={m.src} width={m.w} height={m.h} alt="" />
		</figure>
	)
}

/** The landmarks right after a stop. */
function Milestones({ stop }: { stop: Chapter[] }) {
	return milestonesAfter(stop).map((m) => <MilestoneFigure key={m.src} m={m} />)
}

export default function CaminoLanding() {
	const pageRef = useRef<HTMLDivElement>(null)
	const trailRef = useRef<HTMLDivElement>(null)
	const fullRef = useRef<SVGPathElement>(null)
	const walkedRef = useRef<SVGPathElement>(null)
	const branchFullRef = useRef<SVGPathElement>(null)
	const branchWalkedRef = useRef<SVGPathElement>(null)
	// the answer to "¿Tenés deudas?" at the fork ("Sí" to start with); nothing is kept once you leave the page
	const [forkSide, setForkSide] = useState<0 | 1>(FORK.start)

	const { activeIndex, reachedCount, inView, geometry } = useTrail({
		trailRef,
		fullRef,
		walkedRef,
		branchFullRef,
		branchWalkedRef,
		forkSide,
		count: STOPS.length,
	})

	return (
		<div ref={pageRef} className={styles.page}>
			<Scenery pageRef={pageRef} geometry={geometry} />

			<div className={styles.content}>
				<CaminoNav />

				<header data-clear className={`mx-auto max-w-2xl px-5 pb-10 pt-20 sm:px-6 ${styles.textZone}`}>
					<h1 className="mb-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-5xl">
						{HERO.title}
						<br />
						<span className="text-primary">{HERO.titleAccent}</span>
					</h1>
					<p className="mb-7 max-w-[42ch] text-lg leading-relaxed text-muted-foreground">{HERO.body}</p>
					<CtaButton>{HERO.cta}</CtaButton>
					<div className="mt-8 flex items-center gap-2 font-mono text-base tracking-wide text-muted-foreground">
						<svg
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.4"
							className="motion-safe:animate-bounce"
							aria-hidden="true"
						>
							<path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
						{HERO.scrollHint}
					</div>
				</header>

				<div ref={trailRef} data-trail className={styles.trail}>
					<svg className={styles.svg} aria-hidden="true">
						<path ref={fullRef} className={styles.full} />
						<path ref={walkedRef} className={styles.walked} />
						{/* the side of the fork not taken fades */}
						<path ref={branchFullRef} className={cn(styles.full, styles.notTaken)} />
						<path ref={branchWalkedRef} className={cn(styles.walked, styles.notTaken)} />
					</svg>

					{STOPS.map((stop, i) => (
						<Fragment key={stop[0].id}>
							<ChapterStation
								stop={stop}
								index={i}
								reached={i < reachedCount}
								here={i === activeIndex}
								inView={inView[i]}
								side={forkSide}
								onPick={setForkSide}
							/>
							<Milestones stop={stop} />
						</Fragment>
					))}

					{/* the summit: the trail climbs into it and ends there */}
					<div data-trail-end className={styles.trailEnd}>
						<Art art={CLOSING.art} />
					</div>
				</div>

				{/* at the summit's foot, in a soft wash: the title, the call to start and who made it */}
				<section data-clear id="empezar" className={`mx-auto max-w-2xl px-5 pb-6 pt-2 text-center sm:px-6 ${styles.ctaWash}`}>
					<h2 className="mb-7 text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-4xl">{CLOSING.title}</h2>
					<CtaButton>{CLOSING.cta}</CtaButton>
					<p className="mx-auto mt-8 max-w-[40ch] text-sm text-muted-foreground">
						{CLOSING.byline}{" "}
						<PortfolioLink place="landing-end" className="font-bold text-foreground underline underline-offset-4 hover:text-primary">
							{CLOSING.portfolio} →
						</PortfolioLink>
					</p>
				</section>

				<section data-clear className="mx-auto mt-[18vh] max-w-4xl px-5 py-12 sm:px-6">
					<a href="https://malvinas.argentinadatos.com/" target="_blank" rel="noopener noreferrer">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src="https://malvinas.argentinadatos.com/header.png"
							width={1500}
							height={500}
							alt="Islas Malvinas Argentinas — Portada de perfil"
							className="h-auto w-full rounded-xl"
						/>
					</a>
				</section>

				<CaminoFooter />
			</div>
		</div>
	)
}

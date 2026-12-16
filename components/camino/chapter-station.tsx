import { useEffect, useId, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import ApachetaCairn from "@/components/apacheta-cairn"
import { FORK, type Art as ArtData, type Chapter } from "@/lib/trail/chapters"
import styles from "./camino.module.css"

interface Props {
	/** one chapter, or the two sides of the fork */
	stop: Chapter[]
	index: number
	reached: boolean
	here: boolean
	inView: boolean
	/** at the fork: the side picked on the sign */
	side?: 0 | 1
	onPick?: (side: 0 | 1) => void
}

function Cairn({ chapter, notTaken }: { chapter: Chapter; notTaken?: boolean }) {
	return (
		<div data-cairn className={cn(styles.cairn, notTaken && styles.notTaken)}>
			<span className={styles.halo} aria-hidden="true" />
			<ApachetaCairn />
			<span className={styles.badge}>{chapter.badge}</span>
		</div>
	)
}

function CardBody({ chapter }: { chapter: Chapter }) {
	return (
		<>
			<h2 className="text-[1.45rem] font-extrabold leading-[1.12] tracking-tight text-balance">{chapter.place}</h2>
			<p className="mb-1.5 mt-1 text-[0.95rem] font-bold leading-snug text-primary">{chapter.title}</p>
			<p className="mb-2 text-[0.88rem] leading-snug">{chapter.tagline}</p>
			<p className="border-t border-border pt-2 text-[0.88rem] text-muted-foreground">{chapter.desc}</p>
			{chapter.source && (
				<p className="mt-2 text-[11px] text-muted-foreground">
					Fuente:{" "}
					<a href={chapter.source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
						{chapter.source.label}
					</a>
				</p>
			)}
		</>
	)
}

/** The place's hand-drawn landmark, with feathered edges so it melts into the map. */
export function Art({ art }: { art: ArtData }) {
	return (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			data-clear
			src={art.src}
			width={art.w}
			height={art.h}
			alt=""
			className={styles.art}
			style={{ ["--aw" as string]: `${art.width}px` }}
		/>
	)
}

/** How long the switch to the other side takes: a cairn stacks up while the trail changes. */
const SWITCH_MS = 700

/**
 * The fork: a small sign on the trail asks "¿Tenés deudas?" and the trail splits there into two
 * lanes, each with its cairn. The picked side's drawing and card show between the lanes ("Sí" to
 * start with); switching fades it out, stacks a little cairn for a moment and brings in the other.
 * Both places share one spot, so the page keeps its height (and its scenery) either way, and both
 * stay in the page's HTML.
 */
function Fork({ stop, index, state, side = FORK.start, onPick }: Omit<Props, "reached" | "here" | "inView"> & { state: string }) {
	const id = useId()
	const askId = `${id}-ask`
	const placeId = (i: number) => `${id}-place-${i}`
	// the side asked for, while the switch to it runs
	const [pending, setPending] = useState<0 | 1 | null>(null)
	const timer = useRef<number | undefined>(undefined)
	useEffect(() => () => window.clearTimeout(timer.current), [])

	const pick = (i: 0 | 1) => {
		window.clearTimeout(timer.current)
		if (i === side) {
			setPending(null)
			return
		}
		setPending(i)
		timer.current = window.setTimeout(() => {
			onPick?.(i)
			setPending(null)
		}, SWITCH_MS)
	}
	const shown = pending ?? side

	const lane = (i: number) => (
		<div data-lane className={styles.lane}>
			<Cairn chapter={stop[i]} notTaken={side !== i} />
		</div>
	)

	return (
		<section data-station={index} className={cn(styles.station, styles.fork, state)}>
			<div data-waypoint role="group" aria-labelledby={askId} className={styles.sign}>
				<p id={askId} className={styles.signAsk}>
					{FORK.question}
				</p>
				<div className={styles.signBtns}>
					{stop.map((chapter, i) => {
						const answer = chapter.route ? FORK.answers[chapter.route] : chapter.badge
						return (
							<button
								key={chapter.id}
								type="button"
								aria-pressed={shown === i}
								aria-controls={placeId(i)}
								aria-label={`${answer}: ${chapter.place}`}
								className={styles.signBtn}
								onClick={() => pick(i as 0 | 1)}
							>
								<span className={cn(styles.arrow, i === 0 ? styles.arrowLeft : styles.arrowRight)}>
									<svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
										<path d="m5 12.5 4.5 4.5L19 7.5" />
									</svg>
									{answer}
								</span>
							</button>
						)
					})}
				</div>
			</div>

			<div className={styles.forkBody}>
				{lane(0)}
				<div className={cn(styles.places, pending !== null && styles.switching)} aria-busy={pending !== null}>
					{stop.map((chapter, i) => (
						<div key={chapter.id} id={placeId(i)} hidden={side !== i} className={styles.place}>
							{chapter.art && <Art art={chapter.art} />}
							<article data-card className={cn(styles.panel, styles.placeCard)}>
								<CardBody chapter={chapter} />
							</article>
						</div>
					))}
					<div role="status" className={styles.loader}>
						{pending !== null && (
							<>
								<span className={styles.stones} aria-hidden="true">
									<span />
									<span />
									<span />
								</span>
								{FORK.switching}
							</>
						)}
					</div>
				</div>
				{lane(1)}
			</div>
		</section>
	)
}

/** One stop on the trail: a cairn on the path with a floating text card beside it. A `center`
 * stop stands its cairn at the foot of its drawing, a bit left of the middle, with the card below
 * and to the right, so the trail runs down beside it (the stop is a `data-lane`). The fork is a
 * sign and two lanes (see `Fork`). */
export default function ChapterStation({ stop, index, reached, here, inView, side, onPick }: Props) {
	const state = cn(reached && styles.reached, here && styles.here)

	if (stop.length > 1) return <Fork stop={stop} index={index} state={state} side={side} onPick={onPick} />

	const [chapter] = stop
	const center = chapter.side === "center"
	return (
		<section data-station={index} data-lane={center || undefined} className={cn(styles.station, styles[chapter.side], state)}>
			{center && chapter.art && <Art art={chapter.art} />}
			<Cairn chapter={chapter} />
			<article data-card className={cn(styles.panel, styles.card, inView && styles.in)}>
				<CardBody chapter={chapter} />
			</article>
		</section>
	)
}

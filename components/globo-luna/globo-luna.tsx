"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { WINDOW, argClock, argMidnights, story } from "./luna-model"
import type { LunaData, LunaScene } from "./luna-scene"
import styles from "./globo-luna.module.css"

const SHORT_DAYS: Record<string, string> = { domingo: "dom", lunes: "lun", martes: "mar", miércoles: "mié", jueves: "jue", viernes: "vie", sábado: "sáb" }
const at = (t: number) => `${(((t - WINDOW.from) / (WINDOW.to - WINDOW.from)) * 100).toFixed(2)}%`

/**
 * The GloboLuna: the whole Earth in a night sky, with the Moon going round it from the night of 22
 * December 2026 to the small hours of Christmas. Its path over the ground is drawn as it goes, the night
 * moves with the Sun, and a little horizon shows what someone in Córdoba sees, looking north. It plays on
 * its own (it waits, paused, for people who ask for less motion) and stops when it scrolls out of view.
 *
 * It's meant to span the whole width of the page: a post passes it to ContentShell as its `hero`.
 * The map (components/globo-luna/data/mundo.json, built by scripts/build-globo-luna-data.mjs) and the
 * drawing code load in their own chunk.
 */
export default function GloboLuna({
	label = "Animación: la Tierra entera vista desde el espacio, con la Luna dando vueltas a su alrededor entre el 22 y el 25 de diciembre de 2026. Su camino sobre el suelo pasa siempre muy al norte de la Argentina, cerca del Caribe.",
	caption,
}: {
	/** what a screen reader announces for the animation */
	label?: string
	/** a line under it, before the credits */
	caption?: string
}) {
	const rootRef = useRef<HTMLDivElement>(null)
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const dayRef = useRef<HTMLSpanElement>(null)
	const timeRef = useRef<HTMLSpanElement>(null)
	const phaseRef = useRef<HTMLSpanElement>(null)
	const beatRef = useRef<HTMLDivElement>(null)
	const beatTitleRef = useRef<HTMLElement>(null)
	const beatTextRef = useRef<HTMLSpanElement>(null)
	const progressRef = useRef<HTMLDivElement>(null)
	const gaugeMoonRef = useRef<SVGCircleElement>(null)
	const gaugeSkyRef = useRef<SVGPathElement>(null)
	const sceneRef = useRef<LunaScene | null>(null)
	const [state, setState] = useState<"loading" | "ready" | "error">("loading")
	const [playing, setPlaying] = useState(false)

	// the timeline under it: a tick per midnight and a dot per moment of the story
	const marks = useMemo(() => ({ days: argMidnights(WINDOW.from, WINDOW.to), beats: story().map((b) => b.t) }), [])

	useEffect(() => {
		let cancelled = false
		Promise.all([import("./data/mundo.json"), import("./luna-scene")])
			.then(([data, { mountLuna }]) => {
				const need = [rootRef, canvasRef, dayRef, timeRef, phaseRef, beatRef, beatTitleRef, beatTextRef, progressRef, gaugeMoonRef, gaugeSkyRef]
				if (cancelled || need.some((r) => !r.current)) return
				sceneRef.current = mountLuna(
					rootRef.current!,
					canvasRef.current!,
					data.default as unknown as LunaData,
					{
						day: dayRef.current!,
						time: timeRef.current!,
						phase: phaseRef.current!,
						beat: beatRef.current!,
						beatTitle: beatTitleRef.current!,
						beatText: beatTextRef.current!,
						progress: progressRef.current!,
						gaugeMoon: gaugeMoonRef.current!,
						gaugeSky: gaugeSkyRef.current!,
						beatOn: styles.beatOn,
					},
					setPlaying,
				)
				setState("ready")
			})
			.catch(() => {
				if (!cancelled) setState("error")
			})
		return () => {
			cancelled = true
			sceneRef.current?.destroy()
			sceneRef.current = null
		}
	}, [])

	const first = argClock(WINDOW.from)
	const dome = "M20 70A60 60 0 0 1 140 70Z"

	return (
		<figure className={styles.figure}>
			<div ref={rootRef} className={styles.stage}>
				<canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={label} />

				<div className={styles.clock} aria-hidden="true">
					<span ref={dayRef} className={styles.day} />
					<span ref={timeRef} className={styles.time} />
					<span ref={phaseRef} className={styles.phase} />
				</div>

				{/* Córdoba's sky, looking north: the Moon is drawn before the ground, so it sets behind it */}
				<div className={styles.horizon} aria-hidden="true">
					<svg viewBox="0 0 160 100" className={styles.gauge}>
						<rect x="0" y="0" width="160" height="100" fill="#0d1533" />
						<path ref={gaugeSkyRef} d={dome} fill="#0d1533" />
						<path d={dome} fill="none" stroke="rgba(255,255,255,.25)" strokeDasharray="2 3" />
						<circle ref={gaugeMoonRef} cx="80" cy="90" r="6.5" fill="#fff6dc" />
						<rect x="0" y="70" width="160" height="30" fill="#2a2016" />
						<line x1="0" y1="70" x2="160" y2="70" stroke="#c9b48a" strokeWidth="1.2" />
						<text x="20" y="89" className={styles.gaugeText}>
							O
						</text>
						<text x="80" y="89" className={`${styles.gaugeText} ${styles.gaugePlace}`}>
							Córdoba
						</text>
						<text x="140" y="89" className={styles.gaugeText}>
							E
						</text>
					</svg>
				</div>

				<div ref={beatRef} className={styles.beat} aria-hidden="true">
					<strong ref={beatTitleRef} className={styles.beatTitle} />
					<span ref={beatTextRef} />
				</div>

				<div className={styles.bottom}>
					<div className={styles.controls}>
						<button type="button" className={styles.button} disabled={state !== "ready"} onClick={() => (playing ? sceneRef.current?.pause() : sceneRef.current?.play())}>
							{playing ? "Pausar" : "Reproducir"}
						</button>
						<button type="button" className={styles.button} disabled={state !== "ready"} onClick={() => sceneRef.current?.restart()}>
							Desde el principio
						</button>
					</div>
					<div className={styles.timeline} aria-hidden="true">
						<div className={styles.track}>
							<div ref={progressRef} className={styles.fill} />
							{marks.beats.map((t) => (
								<span key={t} className={styles.beatMark} style={{ left: at(t) }} />
							))}
						</div>
						<span className={`${styles.dayLabel} ${styles.dayFirst}`} style={{ left: "0%" }}>
							{SHORT_DAYS[first.weekday]} {first.day}
						</span>
						{marks.days.map((t) => {
							const c = argClock(t)
							return (
								<span key={t} className={styles.dayLabel} style={{ left: at(t) }}>
									<span className={styles.dayTick} />
									{SHORT_DAYS[c.weekday]} {c.day}
								</span>
							)
						})}
					</div>
				</div>

				{state !== "ready" && <div className={styles.loading}>{state === "error" ? "No se pudo cargar el globo." : "Cargando el globo…"}</div>}
			</div>
			<figcaption className={styles.caption}>
				{caption && <>{caption} · </>}
				La Luna está dibujada mucho más cerca de lo que está (en realidad, a unos 60 radios de la Tierra). Horas de Argentina. Mapa:
				Natural Earth e IGN (Georef).
			</figcaption>
		</figure>
	)
}

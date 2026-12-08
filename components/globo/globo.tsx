"use client"

import { useEffect, useRef, useState } from "react"

import type { GloboData, GloboPin } from "./globo-model"
import type { GlobeScene } from "./globo-scene"
import styles from "./globo.module.css"

export type { GloboPin } from "./globo-model"

/**
 * El globo: Argentina and its neighbours on a globe seen up close, with provinces and relief.
 * Drag to turn it (with inertia, no zoom); the view stays over Argentina; left alone it sways.
 * Each Cuadernito post can pass its own pins and a caption; the map's credits always go under it.
 *
 * The map data (components/globo/data/argentina.json, built by scripts/build-globe-data.mjs)
 * and the drawing code load in their own chunk, so the page around it isn't held up.
 */
export default function Globo({
	pins = [],
	label = "Globo centrado en Argentina, con sus provincias y el relieve. Las flechas del teclado lo giran.",
	caption,
	className,
}: {
	pins?: GloboPin[]
	/** what a screen reader announces for the globe */
	label?: string
	/** a line under the globe, before the credits */
	caption?: string
	className?: string
}) {
	const rootRef = useRef<HTMLDivElement>(null)
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const svgRef = useRef<SVGSVGElement>(null)
	const sceneRef = useRef<GlobeScene | null>(null)
	const pinsRef = useRef(pins)
	const [state, setState] = useState<"loading" | "ready" | "error">("loading")

	useEffect(() => {
		pinsRef.current = pins
		sceneRef.current?.redraw()
	}, [pins])

	useEffect(() => {
		let cancelled = false
		Promise.all([import("./data/argentina.json"), import("./globo-scene")])
			.then(([data, { mountGlobe }]) => {
				if (cancelled || !rootRef.current || !canvasRef.current || !svgRef.current) return
				sceneRef.current = mountGlobe(rootRef.current, canvasRef.current, svgRef.current, data.default as unknown as GloboData, () => pinsRef.current, styles)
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

	return (
		<figure className={className ? `${styles.figure} ${className}` : styles.figure}>
			<div ref={rootRef} className={styles.root}>
				<canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
				<svg ref={svgRef} className={styles.svg} tabIndex={0} role="application" aria-label={label} />
				{state !== "ready" && <div className={styles.loading}>{state === "error" ? "No se pudo cargar el mapa." : "Cargando el mapa…"}</div>}
				{state === "ready" && (
					<button type="button" className={styles.recenter} onClick={() => sceneRef.current?.recenter()}>
						Volver al centro
					</button>
				)}
			</div>
			<figcaption className={styles.caption}>
				{caption && <>{caption} · </>}
				Mapa: Natural Earth, IGN (Georef) y AWS Terrain Tiles (SRTM, GMTED2010, ETOPO1).
			</figcaption>
		</figure>
	)
}

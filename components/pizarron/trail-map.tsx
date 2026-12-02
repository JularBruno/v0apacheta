"use client"

import styles from "./pizarron.module.css"

/**
 * A schematic map pinned to the board: the places of this load at their true relative
 * positions (from the latitude and longitude the bank's AI returned), a scale in km, the
 * current day's route as a dashed trail, and a pin per place that brings what happened there to
 * the table. No street tiles: it orients ("this was near that"), it doesn't navigate.
 */

export type MapSlip = {
	id: number
	lat?: number
	lng?: number
	/** short place name for the label, e.g. "Nueva Córdoba" */
	label?: string
	date: Date
	status: "pending" | "added" | "discarded"
}

const W = 400
const H = 300
const PAD = 40
/** the smallest area shown, in degrees (~1 km), so one lone place isn't zoomed to nothing */
const MIN_SPAN = 0.01
const NICE_KM = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500]

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const PIN = "M0 0 C-5 -7 -9 -11 -9 -16 A9 9 0 1 1 9 -16 C9 -11 5 -7 0 0Z"

export function hasPlaces(slips: MapSlip[]) {
	return slips.some((s) => s.lat !== undefined && s.lng !== undefined && s.status !== "discarded")
}

export function TrailMap({ slips, currentId, onPick }: { slips: MapSlip[]; currentId: number | null; onPick: (id: number) => void }) {
	const located = slips.filter((s): s is MapSlip & { lat: number; lng: number } => s.lat !== undefined && s.lng !== undefined && s.status !== "discarded")
	if (!located.length) return null

	// equirectangular projection, corrected for latitude, fitted into the paper
	let minLat = Math.min(...located.map((s) => s.lat))
	let maxLat = Math.max(...located.map((s) => s.lat))
	let minLng = Math.min(...located.map((s) => s.lng))
	let maxLng = Math.max(...located.map((s) => s.lng))
	const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
	if (maxLat - minLat < MIN_SPAN) {
		const c = (minLat + maxLat) / 2
		minLat = c - MIN_SPAN / 2
		maxLat = c + MIN_SPAN / 2
	}
	if ((maxLng - minLng) * k < MIN_SPAN) {
		const c = (minLng + maxLng) / 2
		minLng = c - MIN_SPAN / 2 / k
		maxLng = c + MIN_SPAN / 2 / k
	}
	const spanX = (maxLng - minLng) * k
	const spanY = maxLat - minLat
	const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY)
	const offX = (W - spanX * scale) / 2
	const offY = (H - spanY * scale) / 2
	const xy = (lat: number, lng: number) => ({ x: offX + (lng - minLng) * k * scale, y: offY + (maxLat - lat) * scale })

	// one pin per place (rounded to ~10 m)
	const places = new Map<string, { x: number; y: number; label?: string; slips: MapSlip[] }>()
	for (const s of located) {
		const key = `${s.lat.toFixed(4)},${s.lng.toFixed(4)}`
		const p = places.get(key) ?? { ...xy(s.lat, s.lng), label: s.label, slips: [] }
		p.slips.push(s)
		places.set(key, p)
	}

	// the scale bar: a round distance about a quarter of the paper wide
	const kmPerPx = 111.32 / scale
	const km = [...NICE_KM].reverse().find((n) => n / kmPerPx <= W / 4) ?? NICE_KM[0]
	const bar = km / kmPerPx

	const current = slips.find((s) => s.id === currentId)
	const stops = current
		? located.filter((s) => sameDay(s.date, current.date)).sort((a, b) => a.date.getTime() - b.date.getTime()).map((s) => xy(s.lat, s.lng))
		: []
	const trail = stops.filter((p, i) => i === 0 || p.x !== stops[i - 1].x || p.y !== stops[i - 1].y)

	// labels: the current place's first, then the rest where they fit, flipping sides if needed
	const labels = new Map<string, "start" | "end">()
	const taken: Array<[number, number, number, number]> = []
	const isCurrent = (p: { slips: MapSlip[] }) => p.slips.some((s) => s.id === currentId)
	const box = (p: { x: number; y: number }, label: string, side: "start" | "end"): [number, number, number, number] => {
		const w = label.length * 7.4
		const x0 = side === "start" ? p.x + 12 : p.x - 12 - w
		return [x0, p.y - 22, x0 + w, p.y - 4]
	}
	const free = (b: [number, number, number, number]) =>
		b[0] >= 2 && b[2] <= W - 2 && !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])
	for (const [key, p] of [...places.entries()].sort(([, a], [, b]) => Number(isCurrent(b)) - Number(isCurrent(a)))) {
		if (!p.label) continue
		const sides: Array<"start" | "end"> = p.x > W - 110 ? ["end", "start"] : ["start", "end"]
		const side = sides.find((s) => free(box(p, p.label!, s))) ?? (isCurrent(p) ? sides[0] : undefined)
		if (!side) continue
		labels.set(key, side)
		taken.push(box(p, p.label, side))
	}
	const noPlace = slips.filter((s) => (s.lat === undefined || s.lng === undefined) && s.status === "pending").length
	const currentHasNoPlace = !!current && (current.lat === undefined || current.lng === undefined)

	return (
		<svg className={styles.mapSvg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Mapa de los lugares de esta carga">
			<rect width={W} height={H} fill="var(--paper-2)" />
			{Array.from({ length: 7 }, (_, i) => (
				<line key={`v${i}`} className={styles.grid} x1={(i + 1) * 50} y1={0} x2={(i + 1) * 50} y2={H} />
			))}
			{Array.from({ length: 5 }, (_, i) => (
				<line key={`h${i}`} className={styles.grid} x1={0} y1={(i + 1) * 50} x2={W} y2={(i + 1) * 50} />
			))}

			{trail.length > 1 && <path className={styles.trail} d={trail.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${(p.y - 14).toFixed(1)}`).join(" ")} />}

			{[...places.entries()].map(([key, p]) => {
				const left = p.slips.filter((s) => s.status === "pending")
				const isCur = p.slips.some((s) => s.id === currentId)
				const cls = isCur ? `${styles.pin} ${styles.pinCur}` : left.length ? styles.pin : `${styles.pin} ${styles.pinDone}`
				const go = () => {
					const next = left.find((s) => s.id !== currentId) ?? left[0]
					if (next && next.id !== currentId) onPick(next.id)
				}
				const side = labels.get(key)
				return (
					<g key={key}>
						<g
							className={cls}
							transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
							role="button"
							tabIndex={left.length ? 0 : -1}
							aria-label={`${p.label ?? "Lugar"}: ${left.length ? `${left.length} por anotar` : "todo anotado"}`}
							onClick={go}
							onKeyDown={(e) => {
								if (e.key === "Enter" || e.key === " ") {
									e.preventDefault()
									go()
								}
							}}
						>
							<path d={PIN} />
							<circle className={styles.pinDot} cy={-16} r={3.4} />
							{left.length > 1 && (
								<>
									<circle cx={9} cy={-25} r={6.5} fill="var(--ink)" />
									<text className={styles.count} x={9} y={-22} textAnchor="middle">{left.length}</text>
								</>
							)}
						</g>
						{p.label && side && (
							<text x={p.x + (side === "end" ? -12 : 12)} y={p.y - 8} textAnchor={side} fontSize={isCur ? 16 : 14}>
								{p.label}
							</text>
						)}
					</g>
				)
			})}

			<g className={currentHasNoPlace ? `${styles.noPlace} ${styles.noPlaceCur}` : styles.noPlace} transform="translate(12 10)">
				<rect width={92} height={44} rx={5} />
				<text x={46} y={19} fontSize={14} textAnchor="middle">Sin lugar</text>
				<text x={46} y={36} fontSize={13} textAnchor="middle">{noPlace ? `${noPlace} por anotar` : "en línea"}</text>
			</g>
			<g transform={`translate(${W - 24} 30)`} aria-hidden="true">
				<path d="M0 -14 L5 4 L0 0 L-5 4Z" fill="var(--ink)" />
				<text x={-4} y={18} fontSize={13}>N</text>
			</g>
			<g transform={`translate(${W - 20 - bar} ${H - 18})`} aria-hidden="true">
				<path d={`M0 0 H${bar.toFixed(1)} M0 -4 V4 M${bar.toFixed(1)} -4 V4`} stroke="var(--ink)" strokeWidth={2} />
				<text x={bar / 2} y={-7} fontSize={12} textAnchor="middle">{km < 1 ? `${km * 1000} m` : `${km} km`}</text>
			</g>
		</svg>
	)
}

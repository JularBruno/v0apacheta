"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

import { LCD_DAYS, addDays, dayLabel, dayWord, dialTo, hhmm, minutesFromAngle, whenDate, type When } from "./mochila-model"
import { anim } from "./motion"
import styles from "./mochila.module.css"

/**
 * The date, as an ana-digi watch on a strap: analog dial on the left (drag the hand, or use the
 * arrow keys, 5 minutes at a time), LCD with day, date, time and seconds on the right, and a
 * LIGHT button that lights the screen.
 *
 * Two sets of side buttons:
 *  - "now" (the Mochila): AYER steps back a day, HOY returns to "now".
 *  - "bank" (the pizarrón): the bank already said when it happened (`original`); ◀ DÍA and
 *    DÍA ▶ move it a day, and "Volver a la del banco" undoes any change.
 */

const SEGS: Record<number, string> = { 0: "abcdef", 1: "bc", 2: "abdeg", 3: "abcdg", 4: "bcfg", 5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg" }

/** One seven-segment digit. Off segments stay faintly visible, like a real LCD. */
function Digit({ x, y, w, h, t, value }: { x: number; y: number; w: number; h: number; t: number; value: number }) {
	const rects: Record<string, [number, number, number, number]> = {
		a: [x + t * 0.6, y, w - t * 1.2, t],
		b: [x + w - t, y + t * 0.6, t, h / 2 - t * 0.9],
		c: [x + w - t, y + h / 2 + t * 0.3, t, h / 2 - t * 0.9],
		d: [x + t * 0.6, y + h - t, w - t * 1.2, t],
		e: [x, y + h / 2 + t * 0.3, t, h / 2 - t * 0.9],
		f: [x, y + t * 0.6, t, h / 2 - t * 0.9],
		g: [x + t * 0.6, y + h / 2 - t / 2, w - t * 1.2, t],
	}
	const on = SEGS[value] ?? ""
	return (
		<>
			{Object.entries(rects).map(([k, [rx, ry, rw, rh]]) => (
				<rect key={k} x={rx} y={ry} width={rw} height={rh} rx={t / 2} className={on.includes(k) ? `${styles.seg} ${styles.segOn}` : styles.seg} />
			))}
		</>
	)
}

/** the analog dial's centre and face radius, in the watch's viewBox (320 × 128) */
const CX = 60
const CY = 65
const R = 42

const TICKS = Array.from({ length: 12 }, (_, i) => {
	const a = (i * Math.PI) / 6
	const big = i % 3 === 0
	const r1 = big ? R - 9 : R - 5.5
	const r2 = R - 2
	return { x1: CX + Math.sin(a) * r1, y1: CY - Math.cos(a) * r1, x2: CX + Math.sin(a) * r2, y2: CY - Math.cos(a) * r2, big }
})

const tens = (n: number) => Math.floor(n / 10)

export function Watch({
	when,
	onChange,
	original,
	className,
}: {
	when: When
	onChange: (w: When) => void
	/** the bank's date: switches the side buttons to ◀ DÍA / DÍA ▶ and offers going back to it */
	original?: Date
	className?: string
}) {
	const live = when.mode === "now"
	const bank = !!original
	const [now, setNow] = useState(() => new Date())
	const [lit, setLit] = useState(false)
	const svgRef = useRef<SVGSVGElement>(null)
	const timeRef = useRef<SVGGElement>(null)
	const drag = useRef<{ prevMin: number; date: Date } | null>(null)

	// the seconds keep running while the watch shows "now"
	useEffect(() => {
		if (!live) return
		setNow(new Date())
		const id = setInterval(() => setNow(new Date()), 1000)
		return () => clearInterval(id)
	}, [live])

	useEffect(() => {
		if (!lit) return
		const id = setTimeout(() => setLit(false), 2000)
		return () => clearTimeout(id)
	}, [lit])

	const d = whenDate(when, now)
	const H = d.getHours()
	const M = d.getMinutes()
	const S = d.getSeconds()
	const flash = () => anim(timeRef.current, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 220 })

	const setCustom = (date: Date) => onChange({ mode: "custom", date })

	function minuteAt(e: PointerEvent) {
		const m = svgRef.current?.getScreenCTM?.()
		if (!m) return null
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
		return minutesFromAngle((Math.atan2(p.x - CX, -(p.y - CY)) * 180) / Math.PI)
	}
	function dragTo(e: PointerEvent) {
		if (!drag.current) return
		const min = minuteAt(e)
		if (min === null) return
		const next = dialTo(drag.current.date, drag.current.prevMin, min, new Date())
		drag.current = { prevMin: min, date: next }
		setCustom(next)
	}
	function onDialKey(e: KeyboardEvent) {
		const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]
		if (!step) return
		e.preventDefault()
		const next = new Date(d)
		next.setMinutes(Math.round(next.getMinutes() / 5) * 5 + step, 0, 0)
		const n = new Date()
		setCustom(next > n ? n : next)
	}

	return (
		<>
			<div className={className ? `${styles.strap} ${className}` : styles.strap}>
				<div className={styles.watchRow}>
					<div className={styles.watch}>
						<svg ref={svgRef} viewBox="0 0 320 128" role="group" aria-label="Fecha y hora del movimiento">
							<rect x="0" y="28" width="8" height="20" rx="2" fill="#3a3733" />
							<rect x="312" y="28" width="8" height="20" rx="2" fill="#3a3733" />
							<rect x="312" y="80" width="8" height="20" rx="2" fill="#3a3733" />
							<rect x="4" y="4" width="312" height="120" rx="30" fill="#1d1b19" stroke="#000" strokeWidth="2" />
							<text x="20" y="19" className={styles.watchText} fill="#cb7352" letterSpacing="1">LIGHT</text>
							<text x="208" y="19" textAnchor="middle" className={styles.watchText} fill="#c4ae8a" letterSpacing="2.5">APACHETA</text>
							<text x="292" y="19" textAnchor="end" className={styles.watchText} fill="#7aafa7" letterSpacing="1">{bank ? "◀ DÍA" : "AYER"}</text>
							<text x="292" y="121" textAnchor="end" className={styles.watchText} fill="#7aafa7" letterSpacing="1">{bank ? "DÍA ▶" : "HOY"}</text>
							<circle cx={CX} cy={CY} r={R + 2} fill="#e9dfc6" stroke="#000" strokeWidth="2" />
							{TICKS.map((t, i) => (
								<line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#1d1b19" strokeWidth={t.big ? 2.8 : 1.4} strokeLinecap="round" />
							))}
							<line x1={CX} y1={CY} x2={CX} y2={CY - 23} stroke="#1d1b19" strokeWidth="4.2" strokeLinecap="round" transform={`rotate(${((H % 12) + M / 60) * 30} ${CX} ${CY})`} />
							<line x1={CX} y1={CY} x2={CX} y2={CY - 33} stroke="#1d1b19" strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${M * 6 + (live ? S / 10 : 0)} ${CX} ${CY})`} />
							{live && <line x1={CX} y1={CY + 6} x2={CX} y2={CY - 36} stroke="#cb7352" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${S * 6} ${CX} ${CY})`} />}
							<circle cx={CX} cy={CY} r="3.4" fill="#1d1b19" />
							<circle
								className={styles.dialHit}
								cx={CX}
								cy={CY}
								r={R + 8}
								fill="transparent"
								tabIndex={0}
								role="slider"
								aria-label="Hora: arrastrá la aguja o usá las flechas"
								aria-valuemin={0}
								aria-valuemax={1439}
								aria-valuenow={H * 60 + M}
								aria-valuetext={`${dayWord(d)}, ${hhmm(d)}`}
								onKeyDown={onDialKey}
								onPointerDown={(e) => {
									e.currentTarget.setPointerCapture?.(e.pointerId)
									const base = live ? new Date() : new Date(when.date)
									drag.current = { prevMin: base.getMinutes(), date: base }
									dragTo(e)
								}}
								onPointerMove={dragTo}
								onPointerUp={() => { drag.current = null }}
								onPointerCancel={() => { drag.current = null }}
							/>
							<rect x="112" y="26" width="192" height="84" rx="8" className={lit ? `${styles.lcd} ${styles.lcdLit}` : styles.lcd} stroke="#0e0e0c" strokeWidth="2" />
							<text x="122" y="47" className={styles.lcdDay}>{LCD_DAYS[d.getDay()]}</text>
							<g>
								<Digit x={232} y={33} w={12} h={17} t={2.8} value={tens(d.getDate())} />
								<Digit x={247} y={33} w={12} h={17} t={2.8} value={d.getDate() % 10} />
								<rect x="262.5" y="40" width="7" height="2.8" rx="1.2" className={`${styles.seg} ${styles.segOn}`} />
								<Digit x={273} y={33} w={12} h={17} t={2.8} value={tens(d.getMonth() + 1)} />
								<Digit x={288} y={33} w={12} h={17} t={2.8} value={(d.getMonth() + 1) % 10} />
							</g>
							<g ref={timeRef} transform="translate(10 0) skewX(-7)">
								<Digit x={122} y={60} w={26} h={42} t={5.6} value={tens(H)} />
								<Digit x={155} y={60} w={26} h={42} t={5.6} value={H % 10} />
								<g className={live ? styles.colon : undefined}>
									<rect x="188" y="70" width="5.6" height="5.6" rx="1.2" className={`${styles.seg} ${styles.segOn}`} />
									<rect x="188" y="86" width="5.6" height="5.6" rx="1.2" className={`${styles.seg} ${styles.segOn}`} />
								</g>
								<Digit x={200} y={60} w={26} h={42} t={5.6} value={tens(M)} />
								<Digit x={233} y={60} w={26} h={42} t={5.6} value={M % 10} />
								<Digit x={266} y={80} w={13} h={22} t={3.2} value={live ? tens(S) : 0} />
								<Digit x={282} y={80} w={13} h={22} t={3.2} value={live ? S % 10 : 0} />
							</g>
						</svg>
						<button className={styles.lightHit} type="button" aria-label="Prender la luz del reloj" onClick={() => setLit(true)} />
					</div>
					{bank ? (
						<div className={styles.watchSide}>
							<button className={styles.wbtn} type="button" aria-label="Un día antes" onClick={() => { setCustom(addDays(d, -1)); flash() }}>◀ DÍA</button>
							<button className={styles.wbtn} type="button" aria-label="Un día después" disabled={addDays(d, 1) > new Date()} onClick={() => { setCustom(addDays(d, 1)); flash() }}>DÍA ▶</button>
						</div>
					) : (
						<div className={styles.watchSide}>
							<button className={styles.wbtn} type="button" onClick={() => { setCustom(addDays(d, -1)); flash() }}>◀ AYER</button>
							<button className={styles.wbtn} type="button" onClick={() => { onChange({ mode: "now" }); flash() }}>HOY</button>
						</div>
					)}
				</div>
			</div>
			{original ? (
				<p className={styles.when}>
					{d.getTime() === original.getTime() ? (
						`Se anota: ${dayLabel(d)}, ${hhmm(d)}, como dijo el banco`
					) : (
						<>
							Se anota: {dayLabel(d)}, {hhmm(d)} · el banco dijo {dayLabel(original)}, {hhmm(original)}{" "}
							<button type="button" className={styles.whenBack} onClick={() => { setCustom(new Date(original)); flash() }}>Volver a la del banco</button>
						</>
					)}
				</p>
			) : (
				<p className={styles.when}>Se anota: {dayWord(d)}, {hhmm(d)}{live ? " (ahora)" : ""}</p>
			)}
		</>
	)
}

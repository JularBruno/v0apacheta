"use client"

import { useMemo, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { formatToBalance } from "@/lib/quick-spend-constants"
import { useMonthlyExpenses } from "@/lib/hooks/use-monthly-expenses"
import { monthlyExpensesByCategory } from "@/lib/movements/monthly-by-category"
import { areaRadius, polarPoint, wedgePath } from "@/lib/charts/rose"
import { RoseChartSkeleton } from "@/components/history/skeletons"

const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
const MONTHS_SHORT = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]

// SVG geometry (viewBox units)
const SIZE = 300
const C = SIZE / 2
const R = 118 // the biggest month+category wedge reaches this
const LABEL_R = R + 16
const SLICE = 360 / 12

const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0)

/** Keyboard focus, not the focus a click or a tap leaves behind. */
function isKeyboardFocus(el: Element) {
	try {
		return el.matches(":focus-visible")
	} catch {
		return true
	}
}

/**
 * What's highlighted: a mouse hover or keyboard focus previews, a click or a
 * tap pins (tap again to unpin). Touch has no hover, so on a phone the pin is
 * the only state. Shown = hover, else the pin.
 */
function useHighlight<T>(onPin?: () => void) {
	const [hover, setHover] = useState<T | null>(null)
	const [pinned, setPinned] = useState<T | null>(null)

	const togglePin = (value: T) => {
		setPinned((p) => (p === value ? null : value))
		onPin?.()
	}

	const bind = (value: T) => ({
		onPointerEnter: (e: PointerEvent) => { if (e.pointerType === "mouse") setHover(value) },
		onPointerLeave: (e: PointerEvent) => { if (e.pointerType === "mouse") setHover((h) => (h === value ? null : h)) },
		onFocus: (e: FocusEvent) => { if (isKeyboardFocus(e.currentTarget)) setHover(value) },
		onBlur: () => setHover((h) => (h === value ? null : h)),
		onClick: () => togglePin(value),
	})

	const reset = () => { setHover(null); setPinned(null) }

	return { active: hover ?? pinned, pinned, bind, togglePin, clearPin: () => setPinned(null), reset }
}

/**
 * A year of expenses as a Nightingale rose: one slice per month (January at
 * 12 o'clock, clockwise), and inside each slice one wedge per category, all
 * measured from the centre and overlaid, smallest on top. A wedge's AREA is
 * the amount, so its radius grows with the square root.
 */
export default function MonthlyFlowerChart({ className, initialYear }: { className?: string; initialYear?: number }) {
	const now = new Date()
	const thisYear = now.getFullYear()
	const [year, setYear] = useState(initialYear ?? thisYear)

	// pinning a month unpins the category and the other way round, so one tap shows one thing
	const monthPick = useHighlight<number>(() => seriesPick.clearPin())
	const seriesPick = useHighlight<string>(() => monthPick.clearPin())
	const hoverMonth = monthPick.active
	const hoverSeries = seriesPick.active

	const { data: raw, isLoading } = useMonthlyExpenses(year)
	const data = useMemo(() => monthlyExpensesByCategory(raw, year), [raw, year])

	const colorOf = useMemo(() => new Map(data.series.map((s) => [s.id, s.color])), [data.series])

	const changeYear = (next: number) => {
		setYear(next)
		monthPick.reset()
		seriesPick.reset()
	}

	const busiest = data.months.reduce((best, m) => (m.total > best.total ? m : best), data.months[0])
	const month = hoverMonth !== null ? data.months[hoverMonth] : null
	const series = hoverSeries ? data.series.find((s) => s.id === hoverSeries) : null

	// what the readout and the legend values describe right now
	const contextTotal = month ? month.total : data.total
	const valueOf = (id: string) => (month ? month.values[id] ?? 0 : data.series.find((s) => s.id === id)?.total ?? 0)

	let heading = `Total ${year}`
	let amount = data.total
	let subline = busiest.total > 0 ? `Mes con más gasto: ${MONTHS[busiest.month]} · ${formatToBalance(busiest.total)}` : ""
	if (month) {
		heading = `${MONTHS[month.month]} ${year}`
		amount = month.total
		subline = `${pct(month.total, data.total)}% del año`
	} else if (series) {
		const top = data.months.reduce((best, m) => ((m.values[series.id] ?? 0) > (best.values[series.id] ?? 0) ? m : best), data.months[0])
		heading = `${series.name} en ${year}`
		amount = series.total
		subline = `Su mes más alto: ${MONTHS[top.month]} · ${formatToBalance(top.values[series.id] ?? 0)}`
	}

	const pinOnKey = (m: number) => (e: KeyboardEvent) => {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault()
			monthPick.togglePin(m)
		}
	}

	return (
		<Card className={className}>
			<CardHeader className="pb-3">
				<div className="flex items-start justify-between gap-3">
					<div>
						<CardTitle className="text-base">Gastos por mes</CardTitle>
						<p className="text-xs text-muted-foreground mt-0.5">
							Cada porción es un mes. El área de cada color es lo que gastaste en esa categoría.
						</p>
					</div>
					<div className="flex items-center gap-1 shrink-0">
						<Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Año anterior" onClick={() => changeYear(year - 1)}>
							<ChevronLeft className="w-4 h-4" />
						</Button>
						<span className="text-sm font-semibold tabular-nums w-10 text-center">{year}</span>
						<Button
							variant="ghost"
							size="icon"
							className="h-8 w-8"
							aria-label="Año siguiente"
							disabled={year >= thisYear}
							onClick={() => changeYear(year + 1)}
						>
							<ChevronRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</CardHeader>

			<CardContent className="space-y-4">
				{isLoading ? (
					<RoseChartSkeleton />
				) : data.total === 0 ? (
					<div className="text-center py-8 text-sm text-muted-foreground">No hay gastos en {year}</div>
				) : (
					<>
						<div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
							{/* The rose */}
							<div className="w-full max-w-[340px] shrink-0">
								<svg
									viewBox={`0 0 ${SIZE} ${SIZE}`}
									className="w-full h-auto touch-manipulation select-none"
									role="img"
									aria-label={`Gastos de ${year} por mes y categoría. Total ${formatToBalance(data.total)}.`}
								>
									{/* frame: the full radius and the month spokes */}
									<circle cx={C} cy={C} r={R} fill="none" stroke="hsl(var(--border))" strokeDasharray="2 3" />
									{MONTHS.map((_, i) => {
										const p = polarPoint(C, C, R, i * SLICE)
										return <line key={i} x1={C} y1={C} x2={p.x} y2={p.y} stroke="hsl(var(--border))" strokeWidth={0.75} />
									})}

									{/* wedges: per month, biggest first so the small ones stay visible; a highlighted category goes on top */}
									{data.months.map((m) => {
										const start = m.month * SLICE
										const entries = Object.entries(m.values).sort((a, b) => {
											if (a[0] === hoverSeries) return 1
											if (b[0] === hoverSeries) return -1
											return b[1] - a[1]
										})
										return (
											<g
												key={m.month}
												className={cn("transition-opacity duration-200", hoverMonth !== null && hoverMonth !== m.month && "opacity-40")}
											>
												{entries.map(([id, value]) => (
													<path
														key={id}
														data-month={m.month}
														data-series={id}
														d={wedgePath(C, C, areaRadius(value, data.max, R), start, start + SLICE)}
														fill={colorOf.get(id)}
														stroke="hsl(var(--card))"
														strokeWidth={1.5}
														strokeLinejoin="round"
														className={cn("transition-opacity duration-200", hoverSeries && hoverSeries !== id && "opacity-20")}
													/>
												))}
											</g>
										)
									})}

									{/* the active month's slice, outlined so a tap visibly lands */}
									{hoverMonth !== null && (
										<path
											data-active-month={hoverMonth}
											d={wedgePath(C, C, R, hoverMonth * SLICE, (hoverMonth + 1) * SLICE)}
											fill="none"
											stroke="hsl(var(--foreground))"
											strokeOpacity={0.5}
											strokeWidth={1.25}
											strokeLinejoin="round"
											pointerEvents="none"
										/>
									)}

									{/* month labels */}
									{MONTHS_SHORT.map((label, i) => {
										const p = polarPoint(C, C, LABEL_R, i * SLICE + SLICE / 2)
										const isFuture = year === thisYear && i > now.getMonth()
										const isStrong = hoverMonth === i || (hoverMonth === null && year === thisYear && i === now.getMonth())
										return (
											<text
												key={label}
												x={p.x}
												y={p.y}
												textAnchor="middle"
												dominantBaseline="central"
												fontSize={10}
												fill={isStrong ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))"}
												fontWeight={isStrong ? 700 : 500}
												opacity={isFuture ? 0.5 : 1}
												aria-hidden
											>
												{label}
											</text>
										)
									})}

									{/* hit targets: the whole slice, out to its label */}
									{data.months.map((m) => (
										<path
											key={m.month}
											d={wedgePath(C, C, LABEL_R + 8, m.month * SLICE, (m.month + 1) * SLICE)}
											fill="transparent"
											stroke="transparent"
											strokeWidth={2}
											tabIndex={0}
											role="button"
											aria-pressed={monthPick.pinned === m.month}
											aria-label={`${MONTHS[m.month]}: ${formatToBalance(m.total)}`}
											className="cursor-pointer outline-none focus-visible:stroke-ring"
											{...monthPick.bind(m.month)}
											onKeyDown={pinOnKey(m.month)}
										/>
									))}
								</svg>
							</div>

							{/* Readout + legend */}
							<div className="w-full flex-1 space-y-3 lg:max-w-lg">
								<div aria-live="polite" className="min-h-[4.25rem]">
									<p className="text-xs text-muted-foreground">{heading}</p>
									<p className="text-2xl font-bold tabular-nums">{formatToBalance(amount)}</p>
									{subline && <p className="text-xs text-muted-foreground">{subline}</p>}
								</div>

								<div className="border-t pt-3">
									<div className="grid grid-cols-[1fr_auto_3rem] gap-x-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider pb-2 px-1">
										<span>Categoria</span>
										<span className="text-right">{month ? MONTHS_SHORT[month.month] : "Año"}</span>
										<span className="text-right">%</span>
									</div>
									<ul className="space-y-0.5">
										{data.series.map((s) => {
											const value = valueOf(s.id)
											return (
												<li key={s.id}>
													<button
														type="button"
														aria-pressed={seriesPick.pinned === s.id}
														className={cn(
															"grid grid-cols-[1fr_auto_3rem] gap-x-3 items-center w-full py-2 px-1 rounded-md text-left transition-all duration-200",
															hoverSeries === s.id ? "bg-muted" : "hover:bg-muted/50",
															hoverSeries && hoverSeries !== s.id ? "opacity-40" : "opacity-100",
														)}
														{...seriesPick.bind(s.id)}
													>
														<span className="flex items-center gap-2 min-w-0">
															<span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
															<span className="text-sm font-medium truncate">{s.name}</span>
														</span>
														<span className={cn("text-sm tabular-nums text-right font-medium", value === 0 && "text-muted-foreground")}>
															{formatToBalance(value)}
														</span>
														<span className="text-sm tabular-nums text-right text-muted-foreground">{pct(value, contextTotal)}%</span>
													</button>
												</li>
											)
										})}
									</ul>
								</div>
							</div>
						</div>

						{/* Table view: every value without hovering */}
						<details className="border-t pt-3">
							<summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">
								Ver tabla por mes
							</summary>
							<div className="mt-3 overflow-x-auto">
								<table className="w-full text-xs tabular-nums">
									<thead>
										<tr className="text-muted-foreground">
											<th scope="col" className="text-left font-semibold py-1.5 pr-3">Mes</th>
											{data.series.map((s) => (
												<th key={s.id} scope="col" className="text-right font-semibold py-1.5 px-2 whitespace-nowrap">{s.name}</th>
											))}
											<th scope="col" className="text-right font-semibold py-1.5 pl-3">Total</th>
										</tr>
									</thead>
									<tbody>
										{data.months.map((m) => (
											<tr key={m.month} className="border-t">
												<th scope="row" className="text-left font-medium py-1.5 pr-3">{MONTHS[m.month]}</th>
												{data.series.map((s) => (
													<td key={s.id} className="text-right py-1.5 px-2 whitespace-nowrap">
														{m.values[s.id] ? formatToBalance(m.values[s.id]) : <span className="text-muted-foreground">—</span>}
													</td>
												))}
												<td className="text-right font-semibold py-1.5 pl-3 whitespace-nowrap">{formatToBalance(m.total)}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</details>
					</>
				)}
			</CardContent>
		</Card>
	)
}

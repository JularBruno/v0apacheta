import { comma, whole, type ProvinceFiscal } from "./cuentas"

/** the province's own taxes: the accent (validated on the post background), the rest a recessive gray */
const OWN = "#a3472f"
const NATION = "#d5d0cb"

/**
 * One 100% bar per province: of every 100 pesos between its own taxes and what the Nation sends it by law,
 * how many are its own. Sorted by pymes per thousand inhabitants, so the relation shows. Server-rendered;
 * the numbers are also in the table that follows it.
 */
export default function CobraYRecibe({ rows }: { rows: ProvinceFiscal[] }) {
	return (
		<figure className="my-6">
			<div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
				<span className="inline-flex items-center gap-1.5">
					<span aria-hidden className="inline-block h-3 w-3 rounded-[3px]" style={{ background: OWN }} />
					Impuestos que cobra la provincia
				</span>
				<span className="inline-flex items-center gap-1.5">
					<span aria-hidden className="inline-block h-3 w-3 rounded-[3px]" style={{ background: NATION }} />
					Lo que le gira la Nación por ley
				</span>
			</div>
			<div aria-hidden className="mb-1 grid grid-cols-[8.5rem_2.5rem_1fr] items-end gap-2 text-[11px] text-muted-foreground sm:grid-cols-[11rem_4rem_1fr]">
				<span />
				<span className="text-right leading-tight">Pymes cada mil hab.</span>
				<span className="flex justify-between">
					<span>0</span>
					<span>50</span>
					<span>100</span>
				</span>
			</div>
			<ol className="space-y-1.5">
				{rows.map((r) => {
					const own = r.ownShare === null ? null : Math.round(r.ownShare)
					const said =
						own === null
							? `${r.name}: ${comma(r.perThousand)} pymes cada mil habitantes; no hay datos de sus impuestos de 2025.`
							: `${r.name}: ${comma(r.perThousand)} pymes cada mil habitantes; de cada 100 pesos, ${whole(own)} son impuestos propios y ${whole(100 - own)} los gira la Nación.`
					return (
						<li key={r.name} title={said} className="grid grid-cols-[8.5rem_2.5rem_1fr] items-center gap-2 text-xs sm:grid-cols-[11rem_4rem_1fr] sm:text-sm">
							<span className="sr-only">{said}</span>
							<span aria-hidden className="truncate">
								{r.name}
							</span>
							<span aria-hidden className="text-right tabular-nums text-muted-foreground">
								{comma(r.perThousand)}
							</span>
							{own === null ? (
								<span aria-hidden className="text-xs italic text-muted-foreground">
									sin datos de sus impuestos
								</span>
							) : (
								<span aria-hidden className="flex h-3.5 gap-[2px]">
									<span className="rounded-l-[4px]" style={{ flex: `${own} 1 0`, background: OWN }} />
									<span className="rounded-r-[4px]" style={{ flex: `${100 - own} 1 0`, background: NATION }} />
								</span>
							)}
						</li>
					)
				})}
			</ol>
			<figcaption className="mt-3 text-xs text-muted-foreground">
				De cada 100 pesos que juntó cada provincia en 2025 entre sus propios impuestos y lo que le giró la Nación por ley. Ordenadas por cuántas pymes
				tienen cada mil habitantes. No entran las regalías ni las transferencias que la Nación decide caso por caso.
			</figcaption>
		</figure>
	)
}

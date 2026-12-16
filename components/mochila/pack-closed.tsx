"use client"

import { useId, useImperativeHandle, useRef, type Ref } from "react"

import { TxType } from "@/lib/schemas/definitions"

import { fmt, type MochilaCategory, type MochilaTag } from "./mochila-model"
import { anim, springs, wait } from "./motion"
import { TypeSign } from "./type-sign"
import styles from "./mochila.module.css"

export type PackClosedHandle = {
	/** the lid lifts off, the two zipper pulls run up the sides and the buttons step aside; resolves as the pack is about to open */
	lift: () => Promise<void>
	/** the lid drops back on, the pulls slide down to the bottom corners and the buttons come back */
	drop: () => void
}

type Props = {
	ref?: Ref<PackClosedHandle>
	tags: MochilaTag[]
	categoriesById: Map<string, MochilaCategory>
	loading?: boolean
	onTag: (tag: MochilaTag) => void
	onPull: (type: TxType) => void
}

/**
 * Screen 1: the backpack on the ground, seen from above. The lid (where the sleeping bag
 * rides) covers the big zipper; its quick pocket is open and holds the most-used tags. The big
 * zipper's two pulls show at the bottom corners, and right under them the two ways in, as
 * large buttons: Gastos and Ingresos.
 */
export function PackClosed({ ref, tags, categoriesById, loading, onTag, onPull }: Props) {
	const lidRef = useRef<SVGGElement>(null)
	const strapsRef = useRef<SVGGElement>(null)
	const pocketRef = useRef<HTMLDivElement>(null)
	const pullGRef = useRef<HTMLSpanElement>(null)
	const pullIRef = useRef<HTMLSpanElement>(null)
	const openRowRef = useRef<HTMLDivElement>(null)
	const hatch = `hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

	useImperativeHandle(ref, () => ({
		lift() {
			for (const n of [lidRef.current, strapsRef.current, pocketRef.current]) {
				anim(n, [{ transform: "none", opacity: 1 }, { transform: "translateY(-46px) scale(1.02)", opacity: 0 }], { duration: 260, easing: "cubic-bezier(.4, 0, 1, 1)" })
			}
			for (const p of [pullGRef.current, pullIRef.current]) {
				anim(p, [{ top: "88%" }, { top: "34%" }], { duration: 260, easing: "cubic-bezier(.4, 0, .2, 1)" })
			}
			anim(openRowRef.current, [{ transform: "none", opacity: 1 }, { transform: "translateY(12px)", opacity: 0 }], { duration: 200, easing: "ease-in" })
			return wait(240)
		},
		drop() {
			const { SOFT, SPRING } = springs()
			for (const n of [lidRef.current, strapsRef.current, pocketRef.current]) {
				anim(n, [{ transform: "translateY(-46px)", opacity: 0 }, { transform: "none", opacity: 1 }], SOFT)
			}
			for (const p of [pullGRef.current, pullIRef.current]) anim(p, [{ top: "34%" }, { top: "88%" }], SPRING)
			anim(openRowRef.current, [{ transform: "translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }], { ...SOFT, delay: 120 })
			Array.from(pocketRef.current?.children ?? []).forEach((p, i) =>
				anim(p, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { ...SPRING, delay: 180 + i * 40 }),
			)
		},
	}), [])

	return (
		<div className={styles.s1}>
			<p className={styles.hint}>Lo de siempre está en el bolsillo de la tapa. Para lo demás, abrí la mochila con Gastos o Ingresos.</p>
			<div className={styles.packWrap}>
				<svg viewBox="0 0 360 400" aria-hidden="true">
					<defs>
						<pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
							<line x1="0" y1="0" x2="0" y2="6" stroke="#2d1a0e" strokeOpacity=".13" strokeWidth="1.2" />
						</pattern>
					</defs>
					<ellipse cx="180" cy="384" rx="150" ry="11" fill="#2d1a0e" opacity=".22" />
					<path d="M160 58 C164 34 196 34 200 58" fill="none" stroke="#3b3424" strokeWidth="8" strokeLinecap="round" />
					<rect x="104" y="50" width="24" height="32" rx="5" fill="#3b3424" stroke="#2d1a0e" strokeWidth="2" />
					<rect x="232" y="50" width="24" height="32" rx="5" fill="#3b3424" stroke="#2d1a0e" strokeWidth="2" />
					<rect x="36" y="72" width="288" height="296" rx="72" fill="#5c6738" stroke="#2d1a0e" strokeWidth="3" />
					<rect x="36" y="72" width="288" height="296" rx="72" fill={`url(#${hatch})`} />
					<path d="M68 352 V150 Q68 104 114 104 H246 Q292 104 292 150 V352" fill="none" stroke="#2d1a0e" strokeWidth="6" strokeLinecap="round" />
					<path d="M68 352 V150 Q68 104 114 104 H246 Q292 104 292 150 V352" fill="none" stroke="#c8b07a" strokeWidth="3" strokeDasharray="1.6 2.4" />
					{/* sleeping bag, strapped under the lid */}
					<g>
						<rect x="70" y="60" width="220" height="40" rx="20" fill="#9a4a2e" stroke="#2d1a0e" strokeWidth="2.5" />
						<path d="M104 62v36M142 61v38M180 61v38M218 61v38M256 62v36" stroke="#2d1a0e" strokeOpacity=".35" strokeWidth="1.4" />
						<path d="M84 68q-8 12 0 24" fill="none" stroke="#e9c9a0" strokeOpacity=".55" strokeWidth="1.5" />
					</g>
					<g ref={lidRef}>
						<rect x="28" y="84" width="304" height="230" rx="66" fill="#848f58" stroke="#2d1a0e" strokeWidth="3" />
						<rect x="28" y="84" width="304" height="230" rx="66" fill={`url(#${hatch})`} />
						<rect x="40" y="96" width="280" height="206" rx="56" fill="none" stroke="#efe3c4" strokeOpacity=".4" strokeWidth="1.4" strokeDasharray="4 4" />
						<rect x="60" y="120" width="240" height="160" rx="22" fill="#353b25" stroke="#2d1a0e" strokeWidth="2.2" />
						<line x1="70" y1="117" x2="290" y2="117" stroke="#2d1a0e" strokeWidth="5" strokeLinecap="round" />
						<line x1="70" y1="117" x2="290" y2="117" stroke="#c8b07a" strokeWidth="2.4" strokeDasharray="1.4 2.2" />
						<rect x="280" y="110" width="12" height="20" rx="3" fill="#c8b07a" stroke="#2d1a0e" strokeWidth="1.6" />
					</g>
					<g ref={strapsRef}>
						<rect x="122" y="296" width="16" height="66" rx="3" fill="#3b3424" stroke="#2d1a0e" strokeWidth="2" />
						<rect x="222" y="296" width="16" height="66" rx="3" fill="#3b3424" stroke="#2d1a0e" strokeWidth="2" />
						<rect x="117" y="330" width="26" height="14" rx="3" fill="#c8b07a" stroke="#2d1a0e" strokeWidth="1.6" />
						<rect x="217" y="330" width="26" height="14" rx="3" fill="#c8b07a" stroke="#2d1a0e" strokeWidth="1.6" />
					</g>
				</svg>

				<div ref={pocketRef} className={styles.pocket1} role="group" aria-label="Bolsillo de la tapa: lo de siempre">
					{loading ? (
						<p className={styles.emptyPocket}>Buscando lo de siempre…</p>
					) : tags.length === 0 ? (
						<p className={styles.emptyPocket}>Lo que anotes va a aparecer acá.</p>
					) : (
						tags.map((tag) => {
							const cat = categoriesById.get(tag.categoryId)
							const income = cat?.type === TxType.INCOME
							return (
								<button
									key={tag.id}
									type="button"
									className={income ? `${styles.patch} ${styles.patchIncome}` : styles.patch}
									aria-label={`${tag.name}, ${cat?.name ?? ""}, ${fmt(tag.amount)}`}
									onClick={() => onTag(tag)}
								>
									<span className={styles.patchName}>{tag.name}</span>
									<span className={styles.patchAmt}>{income ? "+" : ""}{fmt(tag.amount)}</span>
								</button>
							)
						})
					)}
				</div>

				{/* the zipper's pulls, drawn: the buttons below are the way in */}
				<span ref={pullGRef} className={`${styles.pull} ${styles.pullG}`} aria-hidden="true">
					<span className={styles.tab} />
				</span>
				<span ref={pullIRef} className={`${styles.pull} ${styles.pullI}`} aria-hidden="true">
					<span className={styles.tab} />
				</span>
			</div>

			<div ref={openRowRef} className={styles.openRow}>
				<button type="button" className={`${styles.openBtn} ${styles.openG}`} disabled={loading} onClick={() => onPull(TxType.EXPENSE)}>
					<TypeSign type={TxType.EXPENSE} />
					Gastos
				</button>
				<button type="button" className={`${styles.openBtn} ${styles.openI}`} disabled={loading} onClick={() => onPull(TxType.INCOME)}>
					<TypeSign type={TxType.INCOME} />
					Ingresos
				</button>
			</div>
		</div>
	)
}

"use client"

import { useEffect, useRef, type ReactNode } from "react"

import { GearStamp } from "@/components/mochila/gear-icons"
import { mochilaPalette } from "@/components/mochila/palette"
import { copy, GROUP_NAME, money } from "@/lib/piedras/copy"
import { cn } from "@/lib/utils"

import type { Group } from "./piedras-model"
import styles from "./piedras.module.css"

/** A sheet that rises from the bottom, over a scrim. Escape and the scrim close it. */
export function Sheet({
	title,
	sub,
	onClose,
	children,
	foot,
}: {
	title: string
	sub: string
	onClose?: () => void
	children: ReactNode
	foot: ReactNode
}) {
	const ref = useRef<HTMLDivElement>(null)
	useEffect(() => {
		const opener = document.activeElement as HTMLElement | null
		ref.current?.querySelector<HTMLElement>("button, input")?.focus()
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose?.()
		}
		document.addEventListener("keydown", onKey)
		return () => {
			document.removeEventListener("keydown", onKey)
			opener?.focus?.()
		}
	}, [onClose])
	return (
		<>
			<button type="button" className={styles.scrim} aria-label={copy.add.close} onClick={onClose} tabIndex={-1} />
			<div ref={ref} className={styles.sheet} role="dialog" aria-modal="true" aria-label={title}>
				<span className={styles.grab} />
				<div className={styles.sheetHead}>
					<h2>{title}</h2>
					<p>{sub}</p>
				</div>
				<div className={styles.sheetBody}>{children}</div>
				<div className={styles.sheetFoot}>{foot}</div>
			</div>
		</>
	)
}

export type AddItem = { id: string; name: string; icon: string }

/** "+ Sumar a …": move one of your categories here from the other group, or create a new one. */
export function AddSheet({
	group,
	others,
	onMove,
	onCreate,
	onClose,
}: {
	group: Group
	/** categories in the other group */
	others: AddItem[]
	onMove: (id: string) => void
	onCreate: () => void
	onClose: () => void
}) {
	const other: Group = group === "fixed" ? "flexible" : "fixed"
	return (
		<Sheet
			title={copy.add.title(group)}
			sub={copy.add.sub}
			onClose={onClose}
			foot={<button type="button" className={styles.btn2} onClick={onClose}>{copy.add.close}</button>}
		>
			{others.map((it) => (
				<div key={it.id} className={styles.item}>
					<span className={mochilaPalette}><GearStamp icon={it.icon} className={styles.stamp30} /></span>
					<div className={styles.whoText}>
						<b className={styles.whoName}>{it.name}</b>
						<span className={cn(styles.whoSub, styles.mono)}>{copy.add.inOther(other)}</span>
					</div>
					<button type="button" className={styles.small} aria-label={copy.add.moveAria(it.name, group)} onClick={() => onMove(it.id)}>
						{copy.add.move}
					</button>
				</div>
			))}
			<button type="button" className={styles.addRow} style={{ borderBottom: 0 }} onClick={onCreate}>
				<span className={styles.addDot} aria-hidden="true">+</span>
				{copy.add.create}
			</button>
		</Sheet>
	)
}

export const NEW_ASSET = "nueva"

/** The close's last step: where the reserve's money goes, and how many stones of it. */
export function ApartarSheet({
	assets,
	asset,
	onAsset,
	n,
	max,
	stoneValue,
	reserveMoved,
	onN,
	onNoted,
	onPass,
	busy,
	error,
}: {
	assets: Array<{ id: string; name: string }>
	asset: string
	onAsset: (id: string) => void
	n: number
	max: number
	stoneValue: number
	reserveMoved: number
	onN: (n: number) => void
	onNoted: () => void
	onPass: () => void
	busy: boolean
	error: string | null
}) {
	const options = [...assets.map((a) => ({ ...a, sub: copy.apartar.inPatrimony })), { id: NEW_ASSET, name: copy.apartar.create, sub: copy.apartar.createSub }]
	return (
		<Sheet
			title={copy.apartar.title}
			sub={copy.apartar.sub}
			foot={
				<>
					<button type="button" className={styles.btn2} onClick={onNoted} disabled={busy}>{copy.apartar.noted}</button>
					<button type="button" className={styles.btn} onClick={onPass} disabled={busy || n <= 0}>
						{busy ? copy.apartar.working : copy.apartar.pass(n * stoneValue)}
					</button>
				</>
			}
		>
			<b style={{ fontSize: 13, padding: "8px 0 2px" }}>{copy.apartar.where}</b>
			<div role="radiogroup" aria-label={copy.apartar.whereLabel}>
				{options.map((a) => (
					<button key={a.id} type="button" className={styles.opt} role="radio" aria-checked={asset === a.id} onClick={() => onAsset(a.id)}>
						<span className={cn(styles.radio, asset === a.id && styles.on)} aria-hidden="true" />
						<span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
							<span>{a.name}</span>
							<span className={cn(styles.whoSub, styles.mono)}>{a.sub}</span>
						</span>
					</button>
				))}
			</div>
			<div className={styles.stepper}>
				<div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
					<b style={{ fontSize: 15 }}>{copy.apartar.n(n)}</b>
					<span className={styles.mono} style={{ fontSize: 17 }}>{money(n * stoneValue)}</span>
				</div>
				<button type="button" className={styles.pm} disabled={n <= 1 || busy} aria-label={copy.apartar.dec} onClick={() => onN(n - 1)}>−</button>
				<button type="button" className={styles.pm} disabled={n >= max || busy} aria-label={copy.apartar.inc} onClick={() => onN(n + 1)}>+</button>
			</div>
			{reserveMoved > 0 && <p className={styles.hint}>{copy.apartar.already(reserveMoved)}</p>}
			{error && <p className={styles.error} role="alert">{error}</p>}
		</Sheet>
	)
}

export const groupTitle = (group: Group) => GROUP_NAME[group]

/**
 * Categories as camping gear. Provisional line drawings on a 24×24 grid (same stroke style as
 * lucide), picked from the category's saved lucide icon. An icon with no gear yet keeps its own
 * lucide drawing inside the stamp, so every category still shows something.
 */
import type { ReactNode } from "react"

import IconComponent from "@/components/movements/icon-component"

import styles from "./mochila.module.css"

const GEAR = {
	carpa: <><path d="M3 19.5 12 5l9 14.5Z" /><path d="M12 5v14.5" /><path d="M9.4 19.5 12 13.8l2.6 5.7" /></>,
	bolsa: <><path d="M5 9h14l-1.2 11H6.2Z" /><path d="M9 9V7a3 3 0 0 1 6 0v2" /></>,
	olla: <><path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" /><path d="M2 10h20" /><path d="M9.5 4.5c.6.6.6 1.4 0 2M13.5 4c.6.6.6 1.4 0 2" /></>,
	botas: <><path d="M7 3h6v8l5.2 2.6a2 2 0 0 1 1.1 1.8V18H5V3Z" /><path d="M7 6.5h4M7 9.5h4" /><path d="M5 18h14.3" /></>,
	farol: <><path d="M9 4h6" /><path d="M12 2v2" /><path d="M8 6h8l-1 2.5V17l1 2.5H8l1-2.5V8.5Z" /><path d="M12 10.5v4" /></>,
	guitarra: <><path d="M14.5 9.5 20 4" /><path d="M18.5 2.5l3 3" /><path d="M11.6 9.1a3 3 0 0 0-4.3.4 4.4 4.4 0 1 0 6.4 6 3 3 0 0 0 .5-4.2 2.4 2.4 0 0 1-2.6-2.2Z" /><circle cx="10" cy="14" r="1.2" /></>,
	soga: <><path d="M9 4.5a3.5 3.5 0 0 1 7 0V15a5 5 0 0 1-10 0V8" /><path d="M6 8l3-3.5" /></>,
	botiquin: <><rect x="3.5" y="7" width="17" height="12.5" rx="2" /><path d="M9 7V5h6v2" /><path d="M12 10.5v5.5M9.2 13.2h5.6" /></>,
	neceser: <><path d="M3.5 10a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v6.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3Z" /><path d="M3.5 11h17" /><path d="M15.5 11v2.5" /></>,
	mate: <><path d="M6.5 10.5c-1 6 1.5 9.5 5.5 9.5s6.5-3.5 5.5-9.5Z" /><path d="M6.5 10.5h11" /><path d="M13.5 10.5 16.5 3" /><path d="M15.8 3h2" /></>,
	mapa: <><path d="M3 6.5 9 4.5l6 2 6-2v13l-6 2-6-2-6 2Z" /><path d="M9 4.5v13M15 6.5v13" /></>,
	hacha: <><path d="M5 20.5 15.5 8" /><path d="M13 4.5c3.6-.6 6.4 1.2 7.5 4.5l-4.6 1.4-3.6-3Z" /></>,
	lena: <><circle cx="8" cy="15.5" r="3.2" /><circle cx="16" cy="15.5" r="3.2" /><circle cx="12" cy="9" r="3.2" /><path d="M3.5 12.5h17" /></>,
} satisfies Record<string, ReactNode>

type Gear = keyof typeof GEAR

/** Saved lucide icon → the gear that stands for it. */
const FROM_LUCIDE: Record<string, Gear> = {
	Home: "carpa",
	Building2: "carpa",
	ShoppingCart: "bolsa",
	ShoppingBag: "bolsa",
	Shirt: "bolsa",
	Utensils: "olla",
	Car: "botas",
	Bus: "botas",
	Fuel: "botas",
	Zap: "farol",
	Receipt: "farol",
	Gamepad2: "guitarra",
	Music: "guitarra",
	Dumbbell: "soga",
	Heart: "botiquin",
	Pill: "botiquin",
	Sparkles: "neceser",
	Coffee: "mate",
	Plane: "mapa",
	Briefcase: "hacha",
	DollarSign: "lena",
}

export const gearFor = (icon: string): Gear | undefined => FROM_LUCIDE[icon]

/** A round paper stamp with the category's gear. Decorative: the category name is always next to it. */
export function GearStamp({ icon, className }: { icon: string; className?: string }) {
	const gear = gearFor(icon)
	return (
		<span className={className ? `${styles.stamp} ${className}` : styles.stamp} aria-hidden="true">
			{gear ? (
				<svg viewBox="0 0 24 24">{GEAR[gear]}</svg>
			) : (
				<IconComponent icon={icon} className={styles.stampLucide} />
			)}
		</span>
	)
}

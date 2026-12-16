/**
 * Categories as camping gear: one drawing for each icon a category can have (`availableIcons`).
 * Line drawings on a 24×24 grid, inked like a rubber stamp and hand-coloured with one accent
 * (the `t*` classes fill a shape; later shapes cover earlier ones, so layering is by order).
 * An icon with no gear (an old or unknown icon name) keeps its own lucide
 * drawing inside the stamp, so every category still shows something.
 */
import type { ReactNode } from "react"

import IconComponent from "@/components/movements/icon-component"

import styles from "./mochila.module.css"

const ember = styles.tEmber
const teal = styles.tTeal
const peach = styles.tPeach
const moss = styles.tMoss
const paper = styles.tPaper

const GEAR = {
	/** Utensils: the pot on the fire. */
	olla: (
		<>
			<path d="M9.5 2.8c-.7.8.7 1.7 0 2.6M14.5 2.8c-.7.8.7 1.7 0 2.6" />
			<path d="M4.5 10.5H2.5M19.5 10.5h2" />
			<path className={peach} d="M4.5 8h15v6a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5Z" />
			<path d="M3 8h18" />
			<path d="M8 21.5h8" />
		</>
	),
	/** ShoppingCart: a wicker basket. */
	canasta: (
		<>
			<path d="M6.5 10.5a5.5 5.5 0 0 1 11 0" />
			<path className={ember} d="M3 10.5h18l-2.2 9.5H5.2Z" />
			<path d="M8.7 10.5l.6 9.5M15.3 10.5l-.6 9.5M4.1 15.2h15.8" />
		</>
	),
	/** ShoppingBag: a tote bag. */
	bolsa: (
		<>
			<path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
			<path className={teal} d="M4.8 8.5h14.4l-1.1 12H5.9Z" />
			<path d="M9 11.5v.01M15 11.5v.01" strokeWidth="2.2" />
		</>
	),
	/** Car: hiking boots, the way to get anywhere. */
	botas: (
		<>
			<path className={moss} d="M6.5 3.5h6v7.3l5.2 2a2.8 2.8 0 0 1 1.8 2.6V17h-14Z" />
			<path d="M9 6.5h3.5M9 9.5h3.5" />
			<path className={paper} d="M4.5 17h16v1.8a1.2 1.2 0 0 1-1.2 1.2H5.7a1.2 1.2 0 0 1-1.2-1.2Z" />
		</>
	),
	/** Home: the tent. */
	carpa: (
		<>
			<path d="M12 5.5 10.2 2.8M12 5.5l1.8-2.7" />
			<path className={ember} d="M3.5 20 12 5.5 20.5 20Z" />
			<path className={paper} d="M9.5 20 12 14.5l2.5 5.5" />
			<path d="M2 20h20" />
		</>
	),
	/** Building2: a mountain hut. */
	refugio: (
		<>
			<path d="M15.5 8V3.5h2.2v6.2" />
			<path className={peach} d="M5.5 10.2v10.3h13V10.2L12 5Z" />
			<path d="M3 12 12 4.5l9 7.5" />
			<path className={paper} d="M10 20.5v-5h4v5" />
		</>
	),
	/** Gamepad2: a hand of cards by the fire. */
	naipes: (
		<>
			<rect x="3.5" y="5" width="10" height="15" rx="1.5" transform="rotate(-12 8.5 12.5)" />
			<rect className={paper} x="10" y="4" width="10" height="15" rx="1.5" transform="rotate(8 15 11.5)" />
			<path className={peach} d="M15 8.6l2.3 3.1-2.3 3.1-2.3-3.1Z" />
		</>
	),
	/** Music: the guitar. */
	guitarra: (
		<>
			<path d="M14.8 9.2 19.6 4.4M18.4 3.2l2.4 2.4" />
			<path className={ember} d="M9.49 10.65A3.2 3.2 0 1 1 13.35 14.51 4.6 4.6 0 1 1 9.49 10.65Z" />
			<circle className={paper} cx="10.3" cy="13.7" r="1.3" />
			<path d="M6.6 15.4l1.8 1.8" />
		</>
	),
	/** Zap: the lantern. */
	farol: (
		<>
			<path d="M9 5.5a3 3 0 0 1 6 0" />
			<path d="M8.5 8v9M15.5 8v9" />
			<path className={ember} d="M12 15.5c-1.4 0-2-1-1.3-2.3L12 10.5l1.3 2.7c.7 1.3.1 2.3-1.3 2.3Z" />
			<path className={paper} d="M7.5 8h9L15 5.5H9Z" />
			<path className={paper} d="M7 17h10v2.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z" />
		</>
	),
	/** Gift: a parcel tied with string. */
	paquete: (
		<>
			<path d="M12 8C10.5 5 7.5 4.5 7.5 6.5S10.5 8 12 8Zm0 0c1.5-3 4.5-3.5 4.5-1.5S13.5 8 12 8Z" />
			<rect className={peach} x="4" y="8" width="16" height="12.5" rx="1.2" />
			<path d="M12 8v12.5M4 14h16" />
		</>
	),
	/** Sparkles: a bottle of perfume, sprayed. */
	perfume: (
		<>
			<path d="M18 4.5l1.6-1.2M18.6 7h2M18 9.5l1.6 1.2" />
			<path d="M9.5 10V8h4v2" />
			<rect className={paper} x="8.8" y="4.5" width="5.4" height="3.5" rx=".8" />
			<rect className={teal} x="5.5" y="10" width="12" height="11" rx="3" />
			<path d="M8.5 13.5v4" />
		</>
	),
	/** Briefcase: the axe; work is chopping wood. */
	hacha: (
		<>
			<rect className={peach} x="-1.2" y="0" width="2.4" height="13" rx="1.2" transform="translate(13.2 10) rotate(45)" />
			<path className={teal} d="M15 13 9.5 7.5l4-4L19 9h2.5a8 8 0 0 1-6.5 7Z" />
		</>
	),
	/** Plane: the map, with a route and an X. */
	mapa: (
		<>
			<path className={paper} d="M3 6.5 9 4.5l6 2 6-2v13l-6 2-6-2-6 2Z" />
			<path className={moss} d="M9 4.5l6 2v13l-6-2Z" />
			<path d="M5 15.5c1.5-1 2.5-3.5 5-3.5 2.2 0 3 2.5 5.5 1.2" strokeDasharray="1.6 2" />
			<path d="M16.9 8.4l2.2 2.2M19.1 8.4l-2.2 2.2" />
		</>
	),
	/** DollarSign: firewood, the fuel of the Fogón. */
	lena: (
		<>
			<circle className={peach} cx="7.3" cy="16.3" r="4.3" />
			<circle className={peach} cx="16.7" cy="16.3" r="4.3" />
			<circle className={peach} cx="12" cy="8.4" r="4.3" />
			<circle cx="7.3" cy="16.3" r="1.4" />
			<circle cx="16.7" cy="16.3" r="1.4" />
			<circle cx="12" cy="8.4" r="1.4" />
		</>
	),
	/** Coffee: the mate and its bombilla. */
	mate: (
		<>
			<path className={peach} d="M6.5 10c-1 5.8 1.3 10 5.5 10s6.5-4.2 5.5-10Z" />
			<ellipse className={moss} cx="12" cy="10" rx="5.5" ry="1.4" />
			<path d="M13.5 10 16.6 2.6M15.6 2.4l2 .8" />
		</>
	),
	/** Heart: the first-aid kit. */
	botiquin: (
		<>
			<path d="M9 7V5h6v2" />
			<rect className={peach} x="3.5" y="7" width="17" height="12.5" rx="2" />
			<path className={paper} d="M10.5 9.8h3v2.5H16v3h-2.5v2.5h-3v-2.5H8v-3h2.5Z" />
		</>
	),
	/** Pill: a jar of pills. */
	frasco: (
		<>
			<path className={ember} d="M6 7.5h8V19a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 6 19Z" />
			<rect className={paper} x="5" y="3.5" width="10" height="4" rx="1" />
			<path className={paper} d="M6 11h8v5H6Z" />
			<g transform="translate(17.8 15.2) rotate(35)">
				<rect className={teal} x="-2" y="-4.2" width="4" height="8.4" rx="2" />
				<path d="M-2 0h4" />
			</g>
		</>
	),
	/** Camera: a film camera. */
	camara: (
		<>
			<path d="M8.5 7 10 4.5h4L15.5 7" />
			<rect className={paper} x="3" y="7" width="18" height="12.5" rx="2" />
			<circle className={teal} cx="12" cy="13.2" r="3.8" />
			<circle cx="12" cy="13.2" r="1.4" />
			<path d="M17.6 9.8h.01" strokeWidth="2.2" />
		</>
	),
	/** Book: the field notebook. */
	cuaderno: (
		<>
			<rect className={moss} x="6" y="3" width="13.5" height="18" rx="1.5" />
			<path d="M4.3 6.5h3.4M4.3 10.5h3.4M4.3 14.5h3.4M4.3 18.5h3.4" />
			<path d="M16.5 3v18" />
			<rect className={paper} x="8.8" y="7" width="5" height="3" rx=".5" />
		</>
	),
	/** GraduationCap: the compass; learning is finding your way. */
	brujula: (
		<>
			<circle cx="12" cy="3.2" r="1" />
			<circle className={paper} cx="12" cy="13" r="7.8" />
			<path d="M12 6.6v1M12 18.4v1M5.6 13h1M17.4 13h1" />
			<path className={peach} d="M12 8.6 14 13h-4Z" />
			<path className={paper} d="M12 17.4 10 13h4Z" />
		</>
	),
	/** Dumbbell: trekking poles. */
	bastones: (
		<>
			<path d="M6.5 3 16.5 21M17.5 3 7.5 21" />
			<path d="M13.3 18.7l3-1.6M7.7 17.1l3 1.6" />
			<rect className={ember} x="-1.3" y="0" width="2.6" height="5.2" rx="1.1" transform="translate(6.3 2) rotate(-29)" />
			<rect className={ember} x="-1.3" y="0" width="2.6" height="5.2" rx="1.1" transform="translate(17.7 2) rotate(29)" />
		</>
	),
	/** Palette: a paintbrush. */
	pincel: (
		<>
			<path d="M20 4 13.6 10.4" />
			<rect className={paper} x="-1.4" y="-1.6" width="2.8" height="3.2" rx=".4" transform="translate(12.6 11.4) rotate(45)" />
			<path className={teal} d="M11.2 12.6c-2.2-.2-3.6 1-4 3-.4 1.7-1 3-3 3.6 3.2 1.4 6.6.7 7.9-1.7.8-1.6.6-3.2-.9-4.9Z" />
		</>
	),
	/** Wrench: the pocketknife, for fixing things. */
	navaja: (
		<>
			<path className={paper} d="M5.5 13 20.5 4c-1.6 4-5.6 7.6-10.5 9Z" />
			<rect className={peach} x="2.5" y="12" width="17" height="6.5" rx="3.25" />
			<circle cx="6" cy="15.25" r="1" />
			<path d="M10 15.25h6.5" />
		</>
	),
	/** Smartphone: the walkie-talkie. */
	walkie: (
		<>
			<path d="M9 7V2.5M14.5 7V5.5h2V7" />
			<rect className={ember} x="6.5" y="7" width="11" height="14" rx="2" />
			<path d="M9.5 11h5M9.5 13.5h5M9.5 16h5" />
		</>
	),
	/** Laptop: the solar panel. */
	panel: (
		<>
			<path d="M12 13.5v5.5M8.5 20.5 12 19l3.5 1.5" />
			<path className={teal} d="M5 3.5h14l2 10H3Z" />
			<path d="M4 8.5h16M9.6 3.5 9 13.5M14.4 3.5l.6 10" />
		</>
	),
	/** PiggyBank: the canteen; saving is filling it. */
	cantimplora: (
		<>
			<path d="M10.4 7.2V5.2h3.2v2" />
			<rect className={paper} x="9.8" y="2.8" width="4.4" height="2.4" rx=".6" />
			<circle className={paper} cx="12" cy="14" r="7" />
			<path className={teal} d="M5.05 14.8c2.3-1 4.6 1 6.95 0s4.6-1 6.95 0a7 7 0 0 1-13.9 0Z" />
		</>
	),
	/** CreditCard: the card. */
	tarjeta: (
		<>
			<rect className={moss} x="2.5" y="5.5" width="19" height="13" rx="2" />
			<path className={styles.tInk} d="M2.5 9h19v3h-19Z" />
			<path d="M5.5 15.5h4.5M13 15.5h2" />
		</>
	),
	/** Wallet: the bum bag. */
	rinonera: (
		<>
			<path d="M2 12h3M19 12h3" />
			<path className={teal} d="M5 10.5A2.5 2.5 0 0 1 7.5 8h9a2.5 2.5 0 0 1 2.5 2.5v4a4.5 4.5 0 0 1-4.5 4.5h-5A4.5 4.5 0 0 1 5 14.5Z" />
			<path d="M7 11.5h10M14 11.5v2.3" />
		</>
	),
	/** TrendingUp: a flag on the summit. */
	cumbre: (
		<>
			<path d="M9.5 9V3.5" />
			<path className={peach} d="M9.5 3.5h5l-1.4 1.6 1.4 1.6h-5Z" />
			<path className={moss} d="M2.5 20.5 9.5 9l3.4 5 2.1-3 6.5 9.5Z" />
		</>
	),
	/** Fuel: the jerrycan. */
	bidon: (
		<>
			<path d="M7.5 6V4a.5.5 0 0 1 .5-.5h3.5a.5.5 0 0 1 .5.5v2" />
			<path d="M16 8l2.2-2.6M17.6 4.6l1.5 1.4" />
			<path className={peach} d="M5 7.5A1.5 1.5 0 0 1 6.5 6H14l4 4v9.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19.5Z" />
			<path d="M8 11l7 7M15 11l-7 7" />
		</>
	),
	/** Bus: a trail sign. */
	cartel: (
		<>
			<path d="M12 2.5V21M8.5 21h7" />
			<path className={ember} d="M12 4.5h6.5l2 2.2-2 2.3H12Z" />
			<path className={ember} d="M12 11H5.5l-2 2.2 2 2.3H12Z" />
		</>
	),
	/** Baby: a baby's bottle. */
	mamadera: (
		<>
			<path d="M10.3 5.5c0-1.8.7-2.8 1.7-2.8s1.7 1 1.7 2.8" />
			<path className={teal} d="M7.3 8.3h9.4v10.4a2.3 2.3 0 0 1-2.3 2.3H9.6a2.3 2.3 0 0 1-2.3-2.3Z" />
			<rect className={paper} x="6.8" y="5.5" width="10.4" height="3" rx=".8" />
			<path d="M7.3 12h2.6M7.3 15h2.6M7.3 18h2.6" />
		</>
	),
	/** PawPrint: a paw print. */
	huella: (
		<>
			<path className={peach} d="M12 12c-2.7 0-5.5 3.2-5.5 5.6 0 1.4 1.1 2.4 2.5 2.4 1.1 0 1.8-.7 3-.7s1.9.7 3 .7c1.4 0 2.5-1 2.5-2.4 0-2.4-2.8-5.6-5.5-5.6Z" />
			<ellipse className={peach} cx="5.2" cy="10.8" rx="1.7" ry="2.2" transform="rotate(-25 5.2 10.8)" />
			<ellipse className={peach} cx="9.2" cy="6.4" rx="1.8" ry="2.4" transform="rotate(-8 9.2 6.4)" />
			<ellipse className={peach} cx="14.8" cy="6.4" rx="1.8" ry="2.4" transform="rotate(8 14.8 6.4)" />
			<ellipse className={peach} cx="18.8" cy="10.8" rx="1.7" ry="2.2" transform="rotate(25 18.8 10.8)" />
		</>
	),
	/** Shirt: the hooded jacket. */
	campera: (
		<>
			<path className={teal} d="M9 3.5 5.2 5.3 2.8 12.5l2.8 1L7 10.5v10h10v-10l1.4 3 2.8-1-2.4-7.2L15 3.5c0 2-1.3 3.3-3 3.3S9 5.5 9 3.5Z" />
			<path d="M12 6.8v13.7M8.7 15h2M13.3 15h2" />
		</>
	),
	/** Receipt: a letter with the bill. */
	sobre: (
		<>
			<rect className={paper} x="3" y="5.5" width="18" height="13" rx="1.5" />
			<path className={teal} d="M3.5 6 12 12.6 20.5 6" />
		</>
	),
	/** Landmark: the apacheta, a cairn of stones. */
	apacheta: (
		<>
			<ellipse className={paper} cx="12" cy="18.3" rx="7.5" ry="2.7" />
			<ellipse className={moss} cx="11.4" cy="13.3" rx="5.4" ry="2.3" />
			<ellipse className={paper} cx="12.4" cy="9" rx="3.9" ry="2" />
			<ellipse className={moss} cx="11.8" cy="5.3" rx="2.5" ry="1.6" />
		</>
	),
	/** ArrowLeftRight: the system's transfers between accounts, a trade. */
	trueque: (
		<>
			<path d="M4 8.5h15M15.5 5 19 8.5 15.5 12" />
			<path d="M20 15.5H5M8.5 12 5 15.5 8.5 19" />
		</>
	),
} satisfies Record<string, ReactNode>

type Gear = keyof typeof GEAR

/** Saved lucide icon → the gear that stands for it. Covers every icon in `availableIcons`, plus the transfers' arrows. */
const FROM_LUCIDE: Record<string, Gear> = {
	Utensils: "olla",
	ShoppingCart: "canasta",
	ShoppingBag: "bolsa",
	Car: "botas",
	Home: "carpa",
	Building2: "refugio",
	Gamepad2: "naipes",
	Music: "guitarra",
	Zap: "farol",
	Gift: "paquete",
	Sparkles: "perfume",
	Briefcase: "hacha",
	Plane: "mapa",
	DollarSign: "lena",
	Coffee: "mate",
	Heart: "botiquin",
	Pill: "frasco",
	Camera: "camara",
	Book: "cuaderno",
	GraduationCap: "brujula",
	Dumbbell: "bastones",
	Palette: "pincel",
	Wrench: "navaja",
	Smartphone: "walkie",
	Laptop: "panel",
	PiggyBank: "cantimplora",
	CreditCard: "tarjeta",
	Wallet: "rinonera",
	TrendingUp: "cumbre",
	Fuel: "bidon",
	Bus: "cartel",
	Baby: "mamadera",
	PawPrint: "huella",
	Shirt: "campera",
	Receipt: "sobre",
	Landmark: "apacheta",
	ArrowLeftRight: "trueque",
}

export const gearFor = (icon: string): Gear | undefined => FROM_LUCIDE[icon]

/** The bare drawing for a lucide icon name, or the lucide icon itself when there is no gear. */
export function GearIcon({ icon }: { icon: string }) {
	const gear = gearFor(icon)
	return gear ? <svg viewBox="0 0 24 24">{GEAR[gear]}</svg> : <IconComponent icon={icon} className={styles.stampLucide} />
}

/** A round paper stamp with the category's gear. Decorative: the category name is always next to it. */
export function GearStamp({ icon, className }: { icon: string; className?: string }) {
	return (
		<span className={className ? `${styles.stamp} ${className}` : styles.stamp} aria-hidden="true">
			<GearIcon icon={icon} />
		</span>
	)
}

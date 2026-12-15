/**
 * Every text of the stone budget, in one place. The voice: vos, without guilt and without red.
 * A pile that spent past its stones asks for more; it is never "excedida". See
 * docs/communication/presupuesto-piedras.md for the words we use and the ones we don't.
 */

/** "$1.500.000": whole pesos, Argentine grouping. */
export const money = (n: number) => "$" + Math.round(n).toLocaleString("es-AR")

export const piedras = (n: number) => (n === 1 ? "1 piedra" : `${n} piedras`)

export const GROUP_NAME = { fixed: "Lo que no se negocia", flexible: "El resto" } as const

export const copy = {
	head: {
		setup: (month: string) => `Presupuesto · ${month}`,
		month: (month: string) => `Presupuesto · ${month}`,
		close: (month: string) => `Cierre · ${month}`,
		unit: (value: number) => `1 piedra = ${money(value)}`,
		steps: ["Lo que entra", "No se negocia", "El resto"] as const,
		stepsLabel: "Pasos para armar el mes",
		tabs: { piedras: "Piedras", numeros: "En números" },
		tabsLabel: "Cómo ver el mes",
		monthLine: (day: number, days: number, left: number, value: number) =>
			`Día ${day} de ${days} · quedan ${piedras(left)} (${money(left * value)})`,
	},

	pile: {
		fromIncome: (n: number, value: number) => (n === 1 ? `piedra de ${money(value)}` : `piedras de ${money(value)}`),
		remainder: (rest: number) => `y ${money(rest)} que no llegan a una piedra`,
		fromIncomeSub: "salen de lo que entra",
		carried: (n: number, from: string) => `y ${piedras(n)} que dejó ${from}`,
		loose: (n: number) => (n === 1 ? "piedra suelta" : "piedras sueltas"),
		overAssigned: (n: number) => `repartiste ${piedras(n)} de más`,
		looseMoney: (amount: number) => `${money(amount)} sin pila`,
		allPlaced: "todas tienen su pila",
		toGather: "por juntar",
		toGatherSub: "lo que sobró cae acá",
		left: (n: number) => (n === 1 ? "sobró" : "sobraron"),
		toNext: (n: number, next: string) => (n === 1 ? `pasa a ${next}` : `pasan a ${next}`),
		toNextSub: (next: string) => `${next} arranca con estas de más`,
		toReserve: "todo a la reserva",
		reserveSub: (amount: number) => `reserva: ${money(amount)}`,
	},

	entra: {
		title: "¿Qué entra este mes?",
		sub: (month: string) => `Anotá lo que vas a cobrar en ${month}. De ahí salen tus piedras.`,
		nameLabel: (name: string) => `Cuánto entra por ${name}`,
		stones: (n: number) => piedras(n),
		addIncome: "+ Sumar otro ingreso",
		total: "Total",
		valueTitle: "¿Cuánto vale una piedra?",
		valueLabel: "Valor de una piedra",
		valueHint: (next: string) => `Más chica, más piedras para repartir. Lo podés cambiar cuando armes ${next}.`,
		main: (n: number) => (n > 0 ? `Repartir ${piedras(n)}` : "Anotá lo que entra"),
	},

	fijo: {
		title: GROUP_NAME.fixed,
		sub: "Lo que pagás sí o sí. Tocá una pila para sumarle una piedra, o mantenela apretada.",
	},
	resto: {
		title: GROUP_NAME.flexible,
		sub: "Repartí lo que queda. La reserva es lo que apartás: no se gasta.",
		copied: (from: string) => `Copiamos ${from}. Cambiá lo que quieras.`,
	},

	setup: {
		empty: "No quedan piedras sueltas. Sacá alguna con el − de otra pila.",
		overAssigned: (n: number) => `Entra menos de lo que repartiste: sacá ${piedras(n)} de alguna pila.`,
		back: "Volver",
		next: "Seguir",
		start: (loose: number, month: string) =>
			loose <= 0 ? `Empezar ${month}` : `Empezar con ${loose} ${loose === 1 ? "suelta" : "sueltas"}`,
		addTo: (group: keyof typeof GROUP_NAME) => `Sumar a ${GROUP_NAME[group]}`,
		copy: (from: string) => `Copiar ${from} en estas pilas`,
		copyToday: "Copiar tu presupuesto de hoy en estas pilas",
		todayLabel: "tu presupuesto de hoy",
		rowEmpty: "vacía",
		rowSub: (n: number, value: number) => `${n} · ${money(n * value)}`,
		rowAria: (name: string, n: number) => `${name}: ${n > 0 ? piedras(n) : "vacía"}. Tocá para sumar una piedra.`,
		dec: (name: string) => `Sacar una piedra de ${name}`,
		inc: (name: string) => `Sumar una piedra a ${name}`,
		saving: "Guardando…",
		saveFailed: "No pudimos guardar el último cambio. Probá de nuevo en un rato.",
	},

	reserve: {
		name: "Reserva",
		apartadas: (n: number) => `${n} apartadas`,
	},

	month: {
		title: (month: string) => `Tus pilas de ${month}`,
		titleNumbers: (month: string) => `${month[0].toUpperCase()}${month.slice(1)} en números`,
		sub: "Cada gasto desmorona piedras de su pila. Lo punteado ya se usó.",
		subNumbers: (value: number) => `Lo mismo que tus pilas, en pesos. Cada + o − mueve una piedra de ${money(value)}.`,
		asks: (name: string, n: number, value: number) =>
			`${name} pidió ${piedras(n)} más (${money(n * value)}). Tocá una pila que brilla para pasárselas.`,
		asksNumbers: (name: string, n: number, value: number) =>
			`${name} pidió ${piedras(n)} más (${money(n * value)}). Dale una con el + o sacala de otra pila.`,
		asksNoDonor: (name: string, n: number, value: number) =>
			`${name} pidió ${piedras(n)} más (${money(n * value)}). Ninguna pila tiene tantas enteras: podés dejarlo así por ahora.`,
		moved: (n: number, from: string, to: string) => `Listo: pasaste ${piedras(n)} de ${from} a ${to}.`,
		looseName: "las sueltas",
		pass: (n: number, from: string) => `Pasar ${n} de ${from}`,
		letBe: "Dejarlo así por ahora",
		rowFree: (free: number, value: number) => (free > 0 ? money(free * value) : "sin piedras"),
		rowRight: (free: number, stones: number) => `${free} de ${stones}`,
		rowAsks: (owe: number, value: number) => `pide ${money(owe * value)}`,
		rowAsksRight: (owe: number) => `pide ${owe} más`,
		rowAria: (name: string, state: string) => `${name}: ${state}`,
		rowGive: (n: number, to: string) => `. Tocá para pasar ${piedras(n)} a ${to}.`,
		close: (month: string) => `Cerrar ${month}`,
		closeHint: (month: string) => `Hoy termina ${month}: cuando quieras, cerralo.`,
	},

	numeros: {
		totals: { in: "Entra", spent: "Gastado", left: "Queda" },
		barTitle: "Lo gastado, por pila",
		barHint: "Cada tramo es una pila, con el color de sus piedras.",
		used: (spent: number, budget: number) => `${money(spent)} de ${money(budget)}`,
		asks: (owe: number, spent: number) => `pide ${money(owe)} · usó ${money(spent)}`,
		reserved: (amount: number) => `${money(amount)} apartados`,
		incomes: "Lo que entra",
		dec: (name: string) => `Sacarle una piedra a ${name}`,
		inc: (name: string) => `Darle una piedra a ${name}`,
		history: "Mirá meses anteriores en Historial",
		reminders: "Recordatorios de pago",
		trail: "Esto es parte de tu camino: Cada peso, en su lugar.",
		trailLink: "Ver el camino",
		noPlan: "Armá tu mes en piedras y acá lo ves en pesos.",
	},

	close: {
		title: (month: string) => `Cerró ${month}`,
		end: (n: number, value: number) =>
			n > 0 ? `Sobraron ${piedras(n)} (${money(n * value)}). Juntalas para decidir qué hacer.` : "Usaste todas las piedras del mes.",
		gathered: (next: string) => `¿Qué hacés con lo que sobró? A la reserva, o que arranquen ${next}.`,
		moving: "Van a la reserva.",
		gather: "Juntar lo que sobró",
		next: "Seguir",
		toReserve: "A la reserva",
		toNext: (next: string) => `A ${next}`,
		later: "Después",
		laterHint: (month: string) => `${month[0].toUpperCase()}${month.slice(1)} sigue abierto. Lo cerrás cuando quieras.`,
		doneMoved: (amount: number, asset: string) => `Pasaste ${money(amount)} de tu saldo a ${asset}. Lo ves en Patrimonio.`,
		doneNoted: (n: number) => `Anotado: tus ${piedras(n)} de reserva ya estaban apartadas.`,
		doneNext: (next: string, n: number) => `${next[0].toUpperCase()}${next.slice(1)} arranca con ${piedras(n)} de más.`,
		doneNextMoved: (next: string, n: number, amount: number, asset: string) =>
			`${next[0].toUpperCase()}${next.slice(1)} arranca con ${piedras(n)} de más. Y pasaste ${money(amount)} de tu saldo a ${asset}.`,
		done: (month: string) => `Listo, ${month} quedó cerrado.`,
		setupNext: (next: string) => `Armar ${next}`,
		closed: (month: string) => `${month[0].toUpperCase()}${month.slice(1)} ya está cerrado.`,
		closedWhen: (next: string) => `Cuando quieras, armá ${next}.`,
		failed: "No pudimos cerrar el mes. Probá de nuevo en un rato.",
		limit: (n: number) => `Se pueden pasar hasta ${piedras(n)}: el resto ya salió del saldo este mes.`,
	},

	apartar: {
		title: "Apartá la reserva de verdad",
		sub: "Pasamos la plata de tu saldo a un activo de tu patrimonio. Queda anotada como una transferencia.",
		where: "¿A dónde va?",
		whereLabel: "A dónde va la reserva",
		inPatrimony: "en tu patrimonio",
		create: "Crear «Mi reserva»",
		createSub: "un activo nuevo en tu patrimonio",
		newAssetName: "Mi reserva",
		already: (amount: number) => `Este mes ya apartaste ${money(amount)} a mano: no lo volvemos a pasar.`,
		n: (n: number) => `${piedras(n)} de reserva`,
		dec: "Una piedra menos",
		inc: "Una piedra más",
		noted: "Ya la aparté",
		pass: (amount: number) => `Pasar ${money(amount)}`,
		working: "Pasando…",
	},

	add: {
		title: (group: keyof typeof GROUP_NAME) => `Sumar a ${GROUP_NAME[group]}`,
		sub: "Elegí una de tus categorías o creá una nueva. Después le ponés piedras con el +.",
		inOther: (group: keyof typeof GROUP_NAME) => `hoy está en ${GROUP_NAME[group]}`,
		move: "Pasar acá",
		moveAria: (name: string, group: keyof typeof GROUP_NAME) => `Pasar ${name} a ${GROUP_NAME[group]}`,
		create: "Crear una categoría nueva",
		close: "Cerrar",
		none: "Todas tus categorías ya están acá.",
	},

	live: {
		added: (name: string, n: number) => `${name}: ${piedras(n)}`,
		moved: (n: number, from: string, to: string) => `Pasaste ${piedras(n)} de ${from} a ${to}`,
	},

	loading: "Buscando tus piedras…",
	loadFailed: "No pudimos traer tu presupuesto. Probá de nuevo en un rato.",
}

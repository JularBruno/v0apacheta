import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, KeyFigures, Section, Summary, Toc } from "@/components/content/blocks"
import Globo from "@/components/globo/globo"
import { SYMBOLS, type GloboPin, type GloboSymbol } from "@/components/globo/globo-model"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo, SeoSource } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

// ---- sources -------------------------------------------------------------------------------------------

const MONITOR: SeoSource = { name: "Monitor de Proyectos RIGI (DESIP · IIEP), actualizado al 1 de diciembre de 2026", url: "https://monitor-rigi-desip-iiep.github.io/RIGI/" }

const seo: ContentSeo = {
	summary:
		"Al 1 de diciembre de 2026, el RIGI aprobó 31 proyectos por US$ 130.399 millones, casi todos de petróleo, gas y minería. Cada uno se compromete a comprarles a proveedores locales, y ahí hay lugar para pymes metalmecánicas y autopartistas.",
	faq: [
		{
			question: "¿Qué es el RIGI?",
			answer:
				"El Régimen de Incentivo para Grandes Inversiones, de la Ley Bases (2024). Es para proyectos de más de US$ 200 millones: pagan 25 % de Ganancias en lugar de 35 % y tienen reglas fijas por 30 años. Se puede entrar hasta el 8 de julio de 2027.",
		},
		{
			question: "¿Cuántos proyectos aprobó el RIGI?",
			answer:
				"Al 1 de diciembre de 2026, 31 proyectos por US$ 130.399 millones. Hay otros 16 en evaluación, por US$ 86.906 millones, y 1 rechazado.",
		},
		{
			question: "¿Cuál es el proyecto más grande del RIGI?",
			answer:
				"Argentina LNG, de YPF, Eni y XRG: US$ 50.750 millones para llevar gas de Vaca Muerta al Golfo San Matías, licuarlo y exportarlo. Se aprobó el 26 de noviembre de 2026.",
		},
		{
			question: "¿Una pyme puede venderle a un proyecto del RIGI?",
			answer:
				"Sí. Cada proyecto se compromete a contratar proveedores locales por al menos el 20 % de lo que paga a proveedores, si hay oferta local a precio y calidad de mercado. Alcanza con ser una empresa constituida y con domicilio en Argentina.",
		},
		{
			question: "¿Qué puede venderle una autopartista a Vaca Muerta o a la minería?",
			answer:
				"Lo que más se parece a lo que ya fabrica: piezas mecanizadas, válvulas, bombas y sus repuestos, conexiones y calibres, más repuestos y mantenimiento para las flotas de los yacimientos y las minas.",
		},
	],
	sources: [
		MONITOR,
		{ name: "Monitor de Proyectos RIGI: base completa de los 48 proyectos (XLSX)", url: "https://monitor-rigi-desip-iiep.github.io/RIGI/downloads/base_completa.xlsx" },
		{ name: "Ministerio de Economía: qué es el RIGI", url: "https://www.argentina.gob.ar/economia/rigi/que-es" },
		{ name: "Cancillería: prórroga del RIGI hasta el 8 de julio de 2027 (Decreto 105/2026)", url: "https://cguan.cancilleria.gob.ar/es/prorroga-del-rigi-hasta-8-de-julio-2027" },
		{ name: "Boletín Oficial: Resolución 2027/2026, Argentina LNG", url: "https://www.boletinoficial.gob.ar/detalleAviso/primera/350818/20261126" },
		{ name: "Boletín Oficial: Resolución 1848/2026, Toyota", url: "https://www.boletinoficial.gob.ar/detalleAviso/primera/349428/20261022" },
		{ name: "La Nación (22/10/2026): Toyota fabricará una nueva pickup híbrida en una tercera planta en Zárate", url: "https://www.lanacion.com.ar/autos/toyota-fabricara-una-nueva-pickup-hibrida-en-una-tercera-planta-en-zarate-nid22102026/" },
		{ name: "iProfesional (16/11/2026): para ser proveedor local del RIGI ya no hay que ser argentino (Decreto 1366/2026)", url: "https://www.iprofesional.com/impuestos/469219-rigi-cambio-clave-proveedor-local-no-tiene-que-ser-argentino" },
		{ name: "Diario Neuquino (28/11/2026): el estudio de Fundar sobre lo que la industria argentina podría proveer a Vaca Muerta y la minería", url: "https://diarioneuquino.com.ar/vaca-muerta-y-la-mineria-la-industria-argentina-podria-captar-us32-000-millones-en-los-proximos-diez-anos/" },
		{ name: "GlobalPorts (06/08/2026): crecen los clústers de pymes proveedoras de Vaca Muerta", url: "https://www.globalports.com.ar/crecen-pymes-proveedoras-vaca-muerta/" },
		{ name: "La Nación (08/12/2026): las provincias sin petróleo ni cobre buscan captar el derrame de Vaca Muerta y la minería", url: "https://www.lanacion.com.ar/economia/las-provincias-sin-petroleo-ni-cobre-buscan-captar-el-derrame-de-vaca-muerta-y-la-mineria-nid08122026/" },
		{ name: "Infobae (26/02/2026): la crisis de las autopartistas, con los datos de AFAC", url: "https://www.infobae.com/economia/2026/02/26/escala-la-crisis-en-las-empresas-de-autopartes-y-el-sector-reclama-cambios-urgentes-para-frenar-la-ola-de-productos-chinos/" },
		{ name: "OpenStreetMap: ubicación de minas, salares y localidades", url: "https://www.openstreetmap.org/" },
	],
}

// ---- the projects: the monitor's base as of 01/12/2026, the date of each Boletín Oficial edition from its link ----

type Sector = "gas" | "metales" | "litio" | "energia" | "industria"

// each sector has its symbol on the map: a drop of oil, a mountain, a battery, a sun and a gear
const SECTORS: Record<Sector, { name: string; color: string; symbol: GloboSymbol }> = {
	gas: { name: "Petróleo y gas", color: "#2a201b", symbol: "oil" },
	metales: { name: "Cobre, oro y plata", color: "#a3542c", symbol: "mine" },
	litio: { name: "Litio", color: "#2f6f86", symbol: "battery" },
	energia: { name: "Energía eólica y solar", color: "#4d6b26", symbol: "sun" },
	industria: { name: "Industria y puertos", color: "#6d3f6b", symbol: "gear" },
}

type Project = {
	sector: Sector
	name: string
	who: string
	where: string
	what: string
	/** total planned investment, millions of US$ */
	usd: number
	res: string
	/** date of the Boletín Oficial edition, dd/mm/yyyy */
	bo: string
	/** where the drop goes: the area, nudged a little where several projects sit together */
	lat: number
	lng: number
}

const PROJECTS: Project[] = [
	// petróleo y gas, newest first
	{ sector: "gas", name: "Argentina LNG", who: "YPF, Eni y XRG", where: "Vaca Muerta (Neuquén) y Golfo San Matías (Río Negro)", what: "Gas de Vaca Muerta tratado en Neuquén y llevado por ductos propios al Golfo San Matías, para licuarlo y exportarlo.", usd: 50750, res: "2027/2026", bo: "26/11/2026", lat: -41.4, lng: -64.5 },
	{ sector: "gas", name: "Planta de procesamiento de TGS", who: "TGS", where: "Tratayén, Neuquén", what: "Gasoductos que juntan el gas rico de la cuenca y una planta que le separa los líquidos.", usd: 1395, res: "1977/2026", bo: "13/11/2026", lat: -38.42, lng: -68.45 },
	{ sector: "gas", name: "Poliducto y fraccionamiento de TGS", who: "TGS", where: "De Tratayén a General Daniel Cerri, Bahía Blanca", what: "Un poliducto de 577 km, una planta de fraccionamiento y el despacho por el puerto de Bahía Blanca.", usd: 1850, res: "1976/2026", bo: "13/11/2026", lat: -38.55, lng: -62.6 },
	{ sector: "gas", name: "Bajo del Choique–La Invernada", who: "Pluspetrol y Gas y Petróleo del Neuquén", where: "Unos 40 km al sur de Rincón de los Sauces, Neuquén", what: "Petróleo y gas en unos 400 km² del norte de Vaca Muerta: 620 pozos, plantas y ductos.", usd: 12240, res: "1808/2026", bo: "19/10/2026", lat: -37.6, lng: -69.1 },
	{ sector: "gas", name: "Los Toldos II Este", who: "Tecpetrol y Gas y Petróleo del Neuquén", where: "Vaca Muerta, Neuquén", what: "380 pozos y una planta para tratar hasta 70.000 barriles de petróleo por día.", usd: 6432, res: "1771/2026", bo: "09/10/2026", lat: -37.9, lng: -68.6 },
	{ sector: "gas", name: "Fertilizantes", who: "Pampa Energía", where: "Ingeniero White, Bahía Blanca", what: "Dos plantas de urea y una de amoníaco, hechas a partir de gas natural.", usd: 2693, res: "1468/2026", bo: "07/09/2026", lat: -38.95, lng: -62.15 },
	{ sector: "gas", name: "Ampliación de Mega", who: "YPF, Petrobras y Dow", where: "Loma La Lata, Neuquén, hasta Bahía Blanca", what: "Más capacidad para separar los líquidos del gas y para llevarlos por poliducto hasta Bahía Blanca.", usd: 365, res: "1381/2026", bo: "26/08/2026", lat: -38.95, lng: -68.35 },
	{ sector: "gas", name: "Rincón de Aranda", who: "Pampa Energía", where: "Vaca Muerta, Neuquén", what: "Pozos nuevos y la planta y los ductos para tratar y llevar lo que salga del área.", usd: 4522, res: "1025/2026", bo: "21/07/2026", lat: -38.3, lng: -69.25 },
	{ sector: "gas", name: "Gasoducto dedicado a la exportación", who: "Pan American Energy", where: "De Tratayén, Neuquén, a San Antonio Oeste, Río Negro", what: "Un gasoducto solo para exportar, que lleva el gas hasta el Golfo San Matías para licuarlo.", usd: 1300, res: "873/2026", bo: "26/06/2026", lat: -40.73, lng: -64.94 },
	{ sector: "gas", name: "Ampliación del Gasoducto Perito Moreno", who: "TGS", where: "De Tratayén, Neuquén, a Salliqueló, Buenos Aires", what: "Catorce millones de metros cúbicos diarios más de capacidad en el primer tramo del gasoducto.", usd: 550, res: "676/2026", bo: "13/05/2026", lat: -36.75, lng: -62.95 },
	{ sector: "gas", name: "Southern Energy (GNL flotante)", who: "Pan American Energy, YPF, Pampa Energía, Harbour Energy y Golar LNG", where: "Golfo San Matías, Río Negro", what: "Una planta flotante que licúa gas para exportarlo.", usd: 15156, res: "559/2025", bo: "05/05/2025", lat: -40.95, lng: -64.4 },
	{ sector: "gas", name: "Vaca Muerta Oleoducto Sur (VMOS)", who: "YPF, Pan American Energy, Vista, Pampa Energía, Pluspetrol, Chevron, Tecpetrol, Shell y Gas y Petróleo del Neuquén", where: "De Allen a Punta Colorada, Río Negro", what: "Un oleoducto y una terminal en la costa para exportar petróleo de Vaca Muerta.", usd: 2900, res: "302/2025", bo: "21/03/2025", lat: -41.85, lng: -65.15 },
	// cobre, oro y plata
	{ sector: "metales", name: "Agua Rica", who: "Glencore", where: "Andalgalá, Catamarca", what: "Mina de cobre, oro, plata y molibdeno que usa las instalaciones de Bajo de la Alumbrera, a unos 35 km.", usd: 6394, res: "1854/2026", bo: "27/10/2026", lat: -27.37, lng: -66.28 },
	{ sector: "metales", name: "Vicuña", who: "BHP y Lundin Mining", where: "Iglesia, San Juan", what: "Cobre, oro y plata de los yacimientos Josemaría y Filo del Sol.", usd: 9737, res: "1154/2026", bo: "30/07/2026", lat: -28.45, lng: -69.55 },
	{ sector: "metales", name: "PSJ Cobre Mendocino", who: "Zonda Metals y Alberdi Energy", where: "Cerca de Uspallata, Mendoza", what: "Mina de cobre a cielo abierto, con oro como subproducto, y una planta concentradora.", usd: 891, res: "801/2026", bo: "28/05/2026", lat: -32.4, lng: -69.35 },
	{ sector: "metales", name: "Diablillos", who: "AbraSilver", where: "La Puna, en el límite de Salta y Catamarca", what: "Mina de oro y plata.", usd: 764, res: "562/2026", bo: "11/05/2026", lat: -25.3, lng: -66.55 },
	{ sector: "metales", name: "Veladero, fases 8 y 9", who: "Barrick y Shandong Gold", where: "Iglesia, San Juan", what: "Nuevas plataformas de lixiviación en la mina de oro y plata.", usd: 436, res: "413/2026", bo: "01/04/2026", lat: -29.37, lng: -69.95 },
	{ sector: "metales", name: "Carbonatos Profundos (Gualcamayo)", who: "Aisa Group", where: "Jáchal, San Juan", what: "Oro y plata en las concesiones de Gualcamayo, con una planta nueva.", usd: 665, res: "6/2026", bo: "15/01/2026", lat: -29.75, lng: -68.76 },
	{ sector: "metales", name: "Los Azules", who: "McEwen Copper", where: "Calingasta, San Juan", what: "Mina y planta para producir cátodos de cobre.", usd: 2672, res: "1553/2025", bo: "14/10/2025", lat: -31.08, lng: -70.22 },
	// litio
	{ sector: "litio", name: "Sal de Oro II", who: "Posco", where: "Salar del Hombre Muerto, Salta y Catamarca", what: "Planta de carbonato de litio de unas 23.000 toneladas por año.", usd: 547, res: "1157/2026", bo: "31/07/2026", lat: -25.0, lng: -66.95 },
	{ sector: "litio", name: "Tres Quebradas", who: "Zijin Mining (Liex)", where: "Fiambalá, Catamarca", what: "Planta de 40.000 toneladas anuales de carbonato de litio por extracción directa.", usd: 710, res: "1153/2026", bo: "29/07/2026", lat: -27.39, lng: -68.69 },
	{ sector: "litio", name: "Ampliación de Caucharí-Olaroz", who: "Ganfeng, Lithium Argentina y JEMSE", where: "Susques, Jujuy", what: "Ampliación de una operación que hoy produce 40.000 toneladas anuales de carbonato de litio.", usd: 1241, res: "825/2026", bo: "05/06/2026", lat: -23.55, lng: -66.72 },
	{ sector: "litio", name: "Fénix, fase 1B", who: "Rio Tinto", where: "Salar del Hombre Muerto, Catamarca", what: "Nuevas plantas, pozos de salmuera y piletas para producir más carbonato de litio.", usd: 531, res: "431/2026", bo: "06/04/2026", lat: -25.6, lng: -67.0 },
	{ sector: "litio", name: "Hombre Muerto Oeste", who: "Galan Lithium", where: "Salar del Hombre Muerto, Catamarca", what: "Una operación de 12.000 toneladas anuales de carbonato de litio.", usd: 292, res: "1271/2025", bo: "28/08/2025", lat: -25.3, lng: -67.45 },
	{ sector: "litio", name: "Rincón", who: "Rio Tinto", where: "Salar del Rincón, Salta", what: "Litio por extracción directa, sin piletas de evaporación.", usd: 2744, res: "735/2025", bo: "03/06/2025", lat: -24.07, lng: -67.09 },
	// energía eólica y solar
	{ sector: "energia", name: "Parque Eólico La Rinconada", who: "Tenaris", where: "A unos 40 km de Olavarría, Buenos Aires", what: "21 molinos (94,5 MW) para abastecer a la planta de Siderca en Campana.", usd: 231, res: "1983/2026", bo: "16/11/2026", lat: -37.25, lng: -60.75 },
	{ sector: "energia", name: "Parque Eólico Olavarría", who: "PCR y Acindar", where: "Olavarría, Buenos Aires", what: "Parque eólico de 180 MW, con su estación transformadora.", usd: 276, res: "1254/2025", bo: "27/08/2025", lat: -36.85, lng: -60.25 },
	{ sector: "energia", name: "Parque Solar El Quemado", who: "YPF Luz", where: "Jocolí, Las Heras, Mendoza", what: "Parque solar de 305 MW, en dos etapas.", usd: 211, res: "1/2025", bo: "08/01/2025", lat: -32.585, lng: -68.668 },
	// industria y puertos
	{ sector: "industria", name: "Toyota, tercera planta", who: "Toyota Argentina", where: "Zárate, Buenos Aires", what: "Una planta nueva para fabricar una pick-up híbrida no enchufable, con una posible versión SUV.", usd: 1341, res: "1848/2026", bo: "22/10/2026", lat: -34.1, lng: -59.03 },
	{ sector: "industria", name: "Terminal Multipropósito Timbúes", who: "Terminales y Servicios", where: "Timbúes, Santa Fe", what: "Una terminal portuaria sobre la Hidrovía Paraná–Paraguay.", usd: 277, res: "1842/2025", bo: "20/11/2025", lat: -32.67, lng: -60.8 },
	{ sector: "industria", name: "Sidersa", who: "Sidersa", where: "San Nicolás, Buenos Aires", what: "Una acería y laminadora nueva de aceros largos.", usd: 286, res: "1028/2025", bo: "22/07/2025", lat: -33.33, lng: -60.22 },
]

const NUMBERED = PROJECTS.map((p, i) => ({ ...p, n: i + 1 }))

const usd = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 })

const PINS: GloboPin[] = NUMBERED.map((p) => ({
	lat: p.lat,
	lng: p.lng,
	label: `${p.n}. ${p.name} (${SECTORS[p.sector].name}): ${p.where}. US$ ${usd.format(p.usd)} millones.`,
	color: SECTORS[p.sector].color,
	icon: SECTORS[p.sector].symbol,
	mark: String(p.n),
}))

const SECTOR_ORDER: Sector[] = ["gas", "metales", "litio", "energia", "industria"]

function SectorSymbol({ sector }: { sector: Sector }) {
	const shape = SYMBOLS[SECTORS[sector].symbol]
	return (
		<svg viewBox="-15 -15 30 30" width={24} height={24} aria-hidden="true" className="shrink-0">
			<path d={shape.d} fill={SECTORS[sector].color} stroke="#1b0e0a" strokeWidth={1.2} strokeLinejoin="round" />
			{shape.detail && <path d={shape.detail} fill="#fbf6ea" />}
		</svg>
	)
}

const sections = [
	{ id: "mapa", label: "Dónde están" },
	{ id: "que-es", label: "Qué es el RIGI" },
	{ id: "pymes", label: "Qué se le abre a una pyme" },
	{ id: "autopartistas", label: "Si tu pyme es autopartista" },
	{ id: "los-proyectos", label: "Los 31 proyectos" },
	{ id: "como-lo-arme", label: "Cómo armé el mapa" },
]

export default function ProyectosDelRigiPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Summary text={seo.summary} />
			<Toc items={sections} />

			<Section id="mapa" heading="Dónde están">
				<p>
					Cada símbolo es un proyecto aprobado: la forma y el color dicen el sector, y el número lleva a{" "}
					<a href="#los-proyectos" className="underline underline-offset-2">
						la lista del final
					</a>
					. Pasá el mouse por uno para ver cuál es.
				</p>
				<Globo
					pins={PINS}
					label="Globo centrado en Argentina con un símbolo numerado por cada proyecto aprobado en el RIGI: una gota para petróleo y gas, una montaña para cobre, oro y plata, una batería para litio, un sol para energía eólica y solar y un engranaje para industria y puertos. Las flechas del teclado lo giran; la lista completa está en Los 31 proyectos."
					caption="Proyectos aprobados al 1 de diciembre de 2026. Cada símbolo marca la zona; donde hay varios juntos, se abren y una línea lleva al lugar"
				/>
				<ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Referencias del mapa">
					{SECTOR_ORDER.map((key) => (
						<li key={key} className="flex items-center gap-2 text-sm">
							<SectorSymbol sector={key} />
							<span>
								<strong>{SECTORS[key].name}</strong>{" "}
								<span className="text-muted-foreground">({NUMBERED.filter((p) => p.sector === key).length})</span>
							</span>
						</li>
					))}
				</ul>
			</Section>

			<Section id="que-es" heading="Qué es el RIGI">
				<p>
					El Régimen de Incentivo para Grandes Inversiones salió con la Ley Bases (2024) y es para proyectos de más de US$ 200
					millones. A cambio, pagan 25 % de Ganancias en lugar de 35 % y tienen reglas fijas por 30 años. Se puede entrar hasta el 8
					de julio de 2027.
				</p>
				<KeyFigures
					figures={[
						{ label: "Proyectos presentados", value: "48", asOf: "1 de diciembre de 2026", source: MONITOR },
						{ label: "Aprobados", value: "31", asOf: "1 de diciembre de 2026", source: MONITOR },
						{ label: "Inversión aprobada", value: "US$ 130.399 M", asOf: "1 de diciembre de 2026", source: MONITOR },
						{ label: "En evaluación", value: "16", asOf: "1 de diciembre de 2026", source: MONITOR },
					]}
				/>
			</Section>

			<Section id="pymes" heading="Qué se le abre a una pyme">
				<p>
					Estos proyectos compran caños, válvulas, bombas, estructuras, campamentos, transporte y mantenimiento. Cada uno se
					compromete a contratar proveedores locales por al menos el 20 % de lo que paga a proveedores, si hay oferta local a precio
					y calidad de mercado. Y desde noviembre de 2026, «local» es cualquier empresa constituida y con domicilio en Argentina.
				</p>
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>Petróleo y gas</strong> (Neuquén, Río Negro y Bahía Blanca): ductos, plantas, válvulas, bombas, estructuras y
						mantenimiento.
					</li>
					<li>
						<strong>Cobre, oro y litio</strong> (San Juan, Catamarca, Mendoza y la Puna): estructuras, plantas, campamentos y equipos
						que trabajan en altura.
					</li>
					<li>
						<strong>Energía, industria y puertos</strong> (Olavarría, Mendoza, Zárate, San Nicolás y Timbúes): obra civil, montaje y
						obra eléctrica.
					</li>
				</ul>
				<p>
					Un estudio de Fundar calcula que Vaca Muerta y la minería van a demandar más de US$ 45.000 millones en productos
					metalmecánicos en los próximos diez años, y que la industria argentina podría fabricar unos US$ 32.000 millones de eso. Es
					demanda posible, no contratos firmados. Lo que más frena a las pymes es el capital de trabajo: hay que comprar material y
					pagar sueldos antes de cobrar.
				</p>
			</Section>

			<Section id="autopartistas" heading="Si tu pyme es autopartista">
				<p>
					El sector viene golpeado: la actividad cayó 3,9 % en 2025 y las importaciones de China crecieron 81 % en dólares. Pero
					estos proyectos compran lo que una autopartista ya sabe hacer: piezas en serie, con tolerancias finas y control de
					calidad. En Córdoba, la mayoría de las empresas del clúster de petróleo, gas y minería viene de la industria autopartista.
				</p>
				<ol className="list-decimal space-y-2 pl-5">
					<li>
						<strong>Lo que se parece a lo que ya hacés:</strong> piezas mecanizadas, válvulas, bombas y sus repuestos, conexiones y
						calibres.
					</li>
					<li>
						<strong>Las flotas:</strong> camionetas, camiones y equipos de yacimientos y minas, que necesitan repuestos y
						mantenimiento lejos de todo.
					</li>
					<li>
						<strong>El cliente más cercano:</strong> Vaca Muerta y Bahía Blanca desde Córdoba, Santa Fe o el sur de Buenos Aires; la
						minería desde Cuyo y el NOA.
					</li>
					<li>
						<strong>Toyota, con paciencia:</strong> es el único proyecto automotor, pero hoy su plata para proveedores locales (US$
						669,6 millones) va a la obra y a los equipos de la planta, no a las piezas de la pick-up.
					</li>
					<li>
						<strong>La mesa de tu provincia:</strong> Santa Fe, Córdoba y Rafaela arman mesas de proveedores, con rondas de negocios y
						crédito.
					</li>
				</ol>
			</Section>

			<Section id="los-proyectos" heading="Los 31 proyectos">
				<p>
					Por sector y del más nuevo al más viejo. La inversión es la total prevista, en millones de dólares; la fecha es la del
					Boletín Oficial que publicó la aprobación.
				</p>
				{SECTOR_ORDER.map((key) => (
					<div key={key} className="space-y-3">
						<h3 className="text-lg font-bold text-foreground">{SECTORS[key].name}</h3>
						<DataTable
							caption={`${SECTORS[key].name}: proyectos aprobados al 1 de diciembre de 2026`}
							columns={["N.º", "Proyecto", "Empresas", "Dónde", "Qué es", "US$ millones", "Boletín Oficial"]}
							rows={NUMBERED.filter((p) => p.sector === key).map((p) => [
								String(p.n),
								p.name,
								p.who,
								p.where,
								p.what,
								usd.format(p.usd),
								`${p.bo} · Res. ${p.res}`,
							])}
						/>
					</div>
				))}
				<p>
					Además hay 16 proyectos en evaluación por US$ 86.906 millones, la mayoría de petróleo en Vaca Muerta (el más grande, LLL
					Oil de YPF, por US$ 25.000 millones), y uno rechazado: Mariana, de litio, en Salta.
				</p>
			</Section>

			<Section id="como-lo-arme" heading="Cómo armé el mapa">
				<p>
					Partí de una base pública con los 48 proyectos (está en las fuentes), que no trae coordenadas. Ubiqué cada uno por su
					descripción (la mina, el salar, la localidad o el puerto) con OpenStreetMap. Los ductos van en uno de sus extremos.
				</p>
			</Section>

			<Faq items={seo.faq ?? []} />
		</ContentShell>
	)
}

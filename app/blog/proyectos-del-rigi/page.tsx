import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, KeyFigures, Section, Summary, Toc } from "@/components/content/blocks"
import Globo from "@/components/globo/globo"
import type { GloboPin } from "@/components/globo/globo-model"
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
		"Al 1 de diciembre de 2026, el RIGI aprobó 31 proyectos por US$ 130.399 millones: petróleo y gas de Vaca Muerta, cobre y oro en San Juan y Catamarca, litio en la Puna, parques eólicos y solares, un puerto, una acería y una planta de Toyota. Cada proyecto se compromete a comprarles a proveedores locales, y ahí hay lugar para pymes metalmecánicas y autopartistas.",
	faq: [
		{
			question: "¿Qué es el RIGI?",
			answer:
				"El Régimen de Incentivo para Grandes Inversiones, creado por la Ley Bases (Ley 27.742) en 2024. Es para proyectos de más de US$ 200 millones: pagan 25 % de Ganancias en lugar de 35 % y tienen reglas impositivas, aduaneras y cambiarias fijas por 30 años. Se puede entrar hasta el 8 de julio de 2027.",
		},
		{
			question: "¿Cuántos proyectos aprobó el RIGI?",
			answer:
				"Al 1 de diciembre de 2026, 31 proyectos por US$ 130.399 millones. Hay otros 16 en evaluación, por US$ 86.906 millones, y 1 rechazado.",
		},
		{
			question: "¿Cuál es el proyecto más grande del RIGI?",
			answer:
				"Argentina LNG, de YPF, Eni y XRG: US$ 50.750 millones para sacar gas de Vaca Muerta, llevarlo al Golfo San Matías, licuarlo y exportarlo. Se aprobó con la Resolución 2027/2026, publicada el 26 de noviembre de 2026.",
		},
		{
			question: "¿Una pyme puede venderle a un proyecto del RIGI?",
			answer:
				"Sí. Cada proyecto se compromete a contratar proveedores locales por al menos el 20 % de lo que destina a pagar proveedores, si hay oferta local en condiciones de mercado. Desde noviembre de 2026 alcanza con ser una empresa constituida y con domicilio en Argentina.",
		},
		{
			question: "¿Qué puede venderle una autopartista a Vaca Muerta o a la minería?",
			answer:
				"Lo que más se parece a lo que ya fabrica: piezas mecanizadas, válvulas y bombas con sus repuestos, conexiones, calibres y estructuras, además de repuestos y mantenimiento para las flotas de camionetas y camiones. En Córdoba, muchas autopartistas ya lo hacen sin dejar sus clientes de siempre.",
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

const SECTORS: Record<Sector, { name: string; color: string; where: string }> = {
	gas: { name: "Petróleo y gas", color: "#2a201b", where: "Neuquén, Río Negro y Bahía Blanca" },
	metales: { name: "Cobre, oro y plata", color: "#a3542c", where: "San Juan, Catamarca, Mendoza y la Puna" },
	litio: { name: "Litio", color: "#2f6f86", where: "los salares de la Puna" },
	energia: { name: "Energía eólica y solar", color: "#4d6b26", where: "Olavarría y Mendoza" },
	industria: { name: "Industria y puertos", color: "#6d3f6b", where: "el corredor Zárate–Rosario" },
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
	{ sector: "gas", name: "Argentina LNG", who: "YPF, Eni y XRG", where: "Vaca Muerta (Neuquén) y Golfo San Matías (Río Negro)", what: "Gas de Vaca Muerta tratado en Neuquén y llevado por ductos propios al Golfo San Matías, para licuarlo y exportarlo.", usd: 50750, res: "2027/2026", bo: "26/11/2026", lat: -41.75, lng: -64.3 },
	{ sector: "gas", name: "Planta de procesamiento de TGS", who: "TGS", where: "Tratayén, Neuquén", what: "Gasoductos que juntan el gas rico de la cuenca y una planta que le separa los líquidos.", usd: 1395, res: "1977/2026", bo: "13/11/2026", lat: -38.55, lng: -67.95 },
	{ sector: "gas", name: "Poliducto y fraccionamiento de TGS", who: "TGS", where: "De Tratayén a General Daniel Cerri, Bahía Blanca", what: "Un poliducto de 577 km, una planta de fraccionamiento y el despacho por el puerto de Bahía Blanca.", usd: 1850, res: "1976/2026", bo: "13/11/2026", lat: -38.45, lng: -62.75 },
	{ sector: "gas", name: "Bajo del Choique–La Invernada", who: "Pluspetrol y Gas y Petróleo del Neuquén", where: "Unos 40 km al sur de Rincón de los Sauces, Neuquén", what: "Petróleo y gas en unos 400 km² del norte de Vaca Muerta: 620 pozos, plantas y ductos.", usd: 12240, res: "1808/2026", bo: "19/10/2026", lat: -37.3, lng: -69.0 },
	{ sector: "gas", name: "Los Toldos II Este", who: "Tecpetrol y Gas y Petróleo del Neuquén", where: "Vaca Muerta, Neuquén", what: "380 pozos y una planta para tratar hasta 70.000 barriles de petróleo por día.", usd: 6432, res: "1771/2026", bo: "09/10/2026", lat: -37.75, lng: -68.0 },
	{ sector: "gas", name: "Fertilizantes", who: "Pampa Energía", where: "Ingeniero White, Bahía Blanca", what: "Dos plantas de urea y una de amoníaco, hechas a partir de gas natural.", usd: 2693, res: "1468/2026", bo: "07/09/2026", lat: -39.05, lng: -62.0 },
	{ sector: "gas", name: "Ampliación de Mega", who: "YPF, Petrobras y Dow", where: "Loma La Lata, Neuquén, hasta Bahía Blanca", what: "Más capacidad para separar los líquidos del gas y para llevarlos por poliducto hasta Bahía Blanca.", usd: 365, res: "1381/2026", bo: "26/08/2026", lat: -39.05, lng: -68.75 },
	{ sector: "gas", name: "Rincón de Aranda", who: "Pampa Energía", where: "Vaca Muerta, Neuquén", what: "Pozos nuevos y la planta y los ductos para tratar y llevar lo que salga del área.", usd: 4522, res: "1025/2026", bo: "21/07/2026", lat: -38.25, lng: -69.65 },
	{ sector: "gas", name: "Gasoducto dedicado a la exportación", who: "Pan American Energy", where: "De Tratayén, Neuquén, a San Antonio Oeste, Río Negro", what: "Un gasoducto solo para exportar, que lleva el gas hasta el Golfo San Matías para licuarlo.", usd: 1300, res: "873/2026", bo: "26/06/2026", lat: -40.6, lng: -65.2 },
	{ sector: "gas", name: "Ampliación del Gasoducto Perito Moreno", who: "TGS", where: "De Tratayén, Neuquén, a Salliqueló, Buenos Aires", what: "Catorce millones de metros cúbicos diarios más de capacidad en el primer tramo del gasoducto.", usd: 550, res: "676/2026", bo: "13/05/2026", lat: -36.75, lng: -62.95 },
	{ sector: "gas", name: "Southern Energy (GNL flotante)", who: "Pan American Energy, YPF, Pampa Energía, Harbour Energy y Golar LNG", where: "Golfo San Matías, Río Negro", what: "Una planta flotante que licúa gas para exportarlo.", usd: 15156, res: "559/2025", bo: "05/05/2025", lat: -40.95, lng: -64.2 },
	{ sector: "gas", name: "Vaca Muerta Oleoducto Sur (VMOS)", who: "YPF, Pan American Energy, Vista, Pampa Energía, Pluspetrol, Chevron, Tecpetrol, Shell y Gas y Petróleo del Neuquén", where: "De Allen a Punta Colorada, Río Negro", what: "Un oleoducto y una terminal en la costa para exportar petróleo de Vaca Muerta.", usd: 2900, res: "302/2025", bo: "21/03/2025", lat: -41.85, lng: -65.25 },
	// cobre, oro y plata
	{ sector: "metales", name: "Agua Rica", who: "Glencore", where: "Andalgalá, Catamarca", what: "Mina de cobre, oro, plata y molibdeno que usa las instalaciones de Bajo de la Alumbrera, a unos 35 km.", usd: 6394, res: "1854/2026", bo: "27/10/2026", lat: -27.37, lng: -66.28 },
	{ sector: "metales", name: "Vicuña", who: "BHP y Lundin Mining", where: "Iglesia, San Juan", what: "Cobre, oro y plata de los yacimientos Josemaría y Filo del Sol.", usd: 9737, res: "1154/2026", bo: "30/07/2026", lat: -28.45, lng: -69.55 },
	{ sector: "metales", name: "PSJ Cobre Mendocino", who: "Zonda Metals y Alberdi Energy", where: "Cerca de Uspallata, Mendoza", what: "Mina de cobre a cielo abierto, con oro como subproducto, y una planta concentradora.", usd: 891, res: "801/2026", bo: "28/05/2026", lat: -32.3, lng: -69.55 },
	{ sector: "metales", name: "Diablillos", who: "AbraSilver", where: "La Puna, en el límite de Salta y Catamarca", what: "Mina de oro y plata.", usd: 764, res: "562/2026", bo: "11/05/2026", lat: -25.4, lng: -66.15 },
	{ sector: "metales", name: "Veladero, fases 8 y 9", who: "Barrick y Shandong Gold", where: "Iglesia, San Juan", what: "Nuevas plataformas de lixiviación en la mina de oro y plata.", usd: 436, res: "413/2026", bo: "01/04/2026", lat: -29.37, lng: -69.95 },
	{ sector: "metales", name: "Carbonatos Profundos (Gualcamayo)", who: "Aisa Group", where: "Jáchal, San Juan", what: "Oro y plata en las concesiones de Gualcamayo, con una planta nueva.", usd: 665, res: "6/2026", bo: "15/01/2026", lat: -29.75, lng: -68.76 },
	{ sector: "metales", name: "Los Azules", who: "McEwen Copper", where: "Calingasta, San Juan", what: "Mina y planta para producir cátodos de cobre.", usd: 2672, res: "1553/2025", bo: "14/10/2025", lat: -31.08, lng: -70.22 },
	// litio
	{ sector: "litio", name: "Sal de Oro II", who: "Posco", where: "Salar del Hombre Muerto, Salta y Catamarca", what: "Planta de carbonato de litio de unas 23.000 toneladas por año.", usd: 547, res: "1157/2026", bo: "31/07/2026", lat: -24.85, lng: -66.65 },
	{ sector: "litio", name: "Tres Quebradas", who: "Zijin Mining (Liex)", where: "Fiambalá, Catamarca", what: "Planta de 40.000 toneladas anuales de carbonato de litio por extracción directa.", usd: 710, res: "1153/2026", bo: "29/07/2026", lat: -27.39, lng: -68.69 },
	{ sector: "litio", name: "Ampliación de Caucharí-Olaroz", who: "Ganfeng, Lithium Argentina y JEMSE", where: "Susques, Jujuy", what: "Ampliación de una operación que hoy produce 40.000 toneladas anuales de carbonato de litio.", usd: 1241, res: "825/2026", bo: "05/06/2026", lat: -23.4, lng: -66.6 },
	{ sector: "litio", name: "Fénix, fase 1B", who: "Rio Tinto", where: "Salar del Hombre Muerto, Catamarca", what: "Nuevas plantas, pozos de salmuera y piletas para producir más carbonato de litio.", usd: 531, res: "431/2026", bo: "06/04/2026", lat: -25.95, lng: -66.95 },
	{ sector: "litio", name: "Hombre Muerto Oeste", who: "Galan Lithium", where: "Salar del Hombre Muerto, Catamarca", what: "Una operación de 12.000 toneladas anuales de carbonato de litio.", usd: 292, res: "1271/2025", bo: "28/08/2025", lat: -25.35, lng: -67.55 },
	{ sector: "litio", name: "Rincón", who: "Rio Tinto", where: "Salar del Rincón, Salta", what: "Litio por extracción directa, sin piletas de evaporación.", usd: 2744, res: "735/2025", bo: "03/06/2025", lat: -24.1, lng: -67.3 },
	// energía eólica y solar
	{ sector: "energia", name: "Parque Eólico La Rinconada", who: "Tenaris", where: "A unos 40 km de Olavarría, Buenos Aires", what: "21 molinos (94,5 MW) para abastecer a la planta de Siderca en Campana.", usd: 231, res: "1983/2026", bo: "16/11/2026", lat: -37.35, lng: -60.85 },
	{ sector: "energia", name: "Parque Eólico Olavarría", who: "PCR y Acindar", where: "Olavarría, Buenos Aires", what: "Parque eólico de 180 MW, con su estación transformadora.", usd: 276, res: "1254/2025", bo: "27/08/2025", lat: -36.7, lng: -60.05 },
	{ sector: "energia", name: "Parque Solar El Quemado", who: "YPF Luz", where: "Jocolí, Las Heras, Mendoza", what: "Parque solar de 305 MW, en dos etapas.", usd: 211, res: "1/2025", bo: "08/01/2025", lat: -32.75, lng: -68.6 },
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
	mark: String(p.n),
}))

const SECTOR_ORDER: Sector[] = ["gas", "metales", "litio", "energia", "industria"]

function Drop({ color }: { color: string }) {
	return (
		<svg viewBox="-9 -25 18 26" width={16} height={23} aria-hidden="true" className="shrink-0">
			<path d="M0 0 C-4 -6 -8 -10 -8 -15 A8 8 0 1 1 8 -15 C8 -10 4 -6 0 0Z" fill={color} stroke="#1b0e0a" strokeWidth={1.2} />
		</svg>
	)
}

const sections = [
	{ id: "mapa", label: "Dónde están" },
	{ id: "que-es", label: "Qué es el RIGI" },
	{ id: "los-proyectos", label: "Los 31 proyectos, uno por uno" },
	{ id: "en-evaluacion", label: "Los que esperan" },
	{ id: "pymes", label: "Qué se le abre a una pyme" },
	{ id: "autopartistas", label: "Si tu pyme es autopartista" },
	{ id: "como-lo-arme", label: "Cómo armé el mapa" },
]

export default function ProyectosDelRigiPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Summary text={seo.summary} />
			<Toc items={sections} />

			<Section id="mapa" heading="Dónde están">
				<p>
					Cada gota es un proyecto aprobado: el color dice el sector y el número es el de las tablas de más abajo. Arrastrá el globo
					para recorrerlo y pasá el mouse por una gota para ver cuál es. Donde hay varios juntos, como en Vaca Muerta, el Golfo San
					Matías o el Salar del Hombre Muerto, separé un poco las gotas para que se lean.
				</p>
				<Globo
					pins={PINS}
					label="Globo centrado en Argentina con una gota numerada por cada proyecto aprobado en el RIGI, de color según el sector. Las flechas del teclado lo giran; la lista completa está en las tablas de Los 31 proyectos, uno por uno."
					caption="Proyectos aprobados al 1 de diciembre de 2026. Cada gota marca la zona, no la instalación exacta"
				/>
				<ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Referencias del mapa">
					{SECTOR_ORDER.map((key) => (
						<li key={key} className="flex items-end gap-2 text-sm">
							<Drop color={SECTORS[key].color} />
							<span>
								<strong>{SECTORS[key].name}</strong>{" "}
								<span className="text-muted-foreground">
									({NUMBERED.filter((p) => p.sector === key).length} en {SECTORS[key].where})
								</span>
							</span>
						</li>
					))}
				</ul>
			</Section>

			<Section id="que-es" heading="Qué es el RIGI">
				<p>
					El Régimen de Incentivo para Grandes Inversiones lo creó la Ley Bases (Ley 27.742) en 2024. Es para proyectos de más de
					US$ 200 millones. A cambio de invertir, pagan 25 % de Ganancias en lugar de 35 % y tienen reglas impositivas, aduaneras y
					cambiarias fijas por 30 años. Se puede entrar hasta el 8 de julio de 2027: el Decreto 105/2026 usó la única prórroga que
					permite la ley.
				</p>
				<p>
					Cada proyecto arma su propia empresa para el régimen, el «vehículo de proyecto único». Por eso en el Boletín Oficial
					aparecen nombres como «Sucursal Dedicada» o «Southern Energy S.A.» en lugar de la empresa madre.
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

			<Section id="los-proyectos" heading="Los 31 proyectos, uno por uno">
				<p>
					Van por sector y, dentro de cada uno, del más nuevo al más viejo. La inversión es la total prevista, en millones de
					dólares, y la fecha es la de la edición del Boletín Oficial que publicó la aprobación.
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
			</Section>

			<Section id="en-evaluacion" heading="Los que esperan">
				<p>
					Hay 16 proyectos más en evaluación, por US$ 86.906 millones. Los más grandes son de petróleo en Vaca Muerta: LLL Oil, de
					YPF (US$ 25.000 millones); El Trapial, de Chevron (US$ 13.800 millones), y Narambuena, de YPF con Chevron (US$ 11.688
					millones). También esperan El Pachón, una mina de cobre de Glencore en San Juan (US$ 9.500 millones), y el cobre de
					Lunahuasi, en la misma provincia.
				</p>
				<p>
					Completan la lista otros tres desarrollos de petróleo y un oleoducto en Neuquén, cuatro proyectos de litio en la Puna,
					arena para fractura en Río Negro, el tren de carga Nuevo Central Argentino y la recuperación de petróleo en Cerro Dragón,
					Chubut. Un solo proyecto fue rechazado: Mariana, de litio, en Salta.
				</p>
			</Section>

			<Section id="pymes" heading="Qué se le abre a una pyme">
				<p>
					Estos proyectos no se hacen solos: compran caños, válvulas, bombas, estructuras, campamentos, transporte, mantenimiento y
					obra. Y el RIGI les pide comprar acá.
				</p>
				<h3 className="text-lg font-bold text-foreground">La regla del 20 %</h3>
				<p>
					Cada proyecto se compromete a contratar proveedores locales por al menos el 20 % de lo que destina a pagar proveedores,
					siempre que haya oferta local en condiciones de mercado: precio, calidad y plazos comparables con importar.
				</p>
				<p>
					Desde noviembre de 2026 (Decreto 1366/2026), para ser «proveedor local» alcanza con ser una empresa constituida y con
					domicilio en Argentina, sin importar de dónde viene el capital. Tu pyme entra, pero también la filial local de una empresa
					extranjera.
				</p>
				<p>
					Un ejemplo: en el proyecto de Toyota, US$ 669,6 millones van a proveedores locales, el 53 % de su inversión en activos que
					cuentan para el régimen. Esa plata es para la obra y el equipamiento de la planta.
				</p>
				<h3 className="text-lg font-bold text-foreground">Las industrias que se abren</h3>
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>Petróleo y gas</strong> (Neuquén, Río Negro y Bahía Blanca): ductos, plantas de tratamiento, válvulas, bombas,
						estructuras, campamentos, transporte y mantenimiento.
					</li>
					<li>
						<strong>Cobre, oro y plata</strong> (San Juan, Catamarca y Mendoza): estructuras metálicas, plantas, piezas que se
						gastan con el uso, campamentos y el mantenimiento de equipos en la montaña.
					</li>
					<li>
						<strong>Litio</strong> (la Puna de Salta, Catamarca y Jujuy): plantas químicas, cañerías, piletas, energía y logística en
						altura.
					</li>
					<li>
						<strong>Energía eólica y solar</strong> (Olavarría y Mendoza): obra civil, montaje, estructuras y obra eléctrica.
					</li>
					<li>
						<strong>Industria y puertos</strong> (Zárate, San Nicolás y Timbúes): obra, equipamiento de planta y servicios.
					</li>
				</ul>
				<p>
					Un estudio de Fundar, hecho con ProPymes y el Consejo Federal de Inversiones, calcula que Vaca Muerta y la minería van a
					demandar más de US$ 45.000 millones en productos metalmecánicos en los próximos diez años, y que la industria argentina
					podría fabricar unos US$ 32.000 millones de eso, mitad para cada sector. Ve buenas chances en válvulas, bombas,
					estructuras metálicas y campamentos, y pocas en los camiones mineros grandes. Es demanda posible, no contratos firmados.
				</p>
				<h3 className="text-lg font-bold text-foreground">Lo que frena</h3>
				<p>
					Lo que más se repite es el capital de trabajo: la pyme tiene que comprar material y pagar sueldos antes de cobrar el
					contrato, y las grandes operadoras se financian mucho más fácil. Después vienen la escala, porque Vaca Muerta pide más de
					lo que la cadena de proveedores da hoy, y la logística hasta los yacimientos.
				</p>
				<p>
					Varias provincias arman mesas para que sus pymes lleguen. En Santa Fe, la Mesa de Gas, Minería y Petróleo reúne unas 800
					empresas; Córdoba cuenta más de 650 vinculadas a Vaca Muerta, y Rafaela creó por decreto su propia mesa para sumar
					proveedores.
				</p>
			</Section>

			<Section id="autopartistas" heading="Si tu pyme es autopartista">
				<p>
					El sector viene golpeado: según la cámara de fabricantes de autopartes (AFAC), la actividad cayó 3,9 % en 2025 y las
					importaciones de China crecieron 81 % en dólares. Mientras tanto, estos proyectos compran justo lo que una autopartista
					sabe hacer: piezas en serie, con tolerancias finas, control de calidad y entregas a tiempo.
				</p>
				<p>
					No es teoría. En Córdoba, la mayoría de las empresas del clúster de petróleo, gas y minería viene de la industria
					autopartista: diversificaron hacia insumos para Vaca Muerta y la minería del NOA sin dejar a sus clientes de siempre, y
					algunas ya exportan calibres metalúrgicos.
				</p>
				<h3 className="text-lg font-bold text-foreground">Dónde enfocarte</h3>
				<ol className="list-decimal space-y-2 pl-5">
					<li>
						<strong>Lo que más se parece a lo que ya hacés.</strong> Piezas mecanizadas, válvulas y bombas con sus repuestos,
						conexiones, calibres y estructuras livianas. El torno que hace ejes para autos también hace piezas para una bomba.
					</li>
					<li>
						<strong>Las flotas.</strong> Cada yacimiento y cada mina mueve camionetas, camiones y equipos que se rompen lejos de
						todo: repuestos, mantenimiento y reacondicionamiento.
					</li>
					<li>
						<strong>El cliente más cercano.</strong> Desde Córdoba, Santa Fe o el sur de Buenos Aires, Vaca Muerta y Bahía Blanca
						quedan a mano. En Cuyo y el NOA, la minería. En el corredor Zárate–Rosario están Toyota, Sidersa y la terminal de
						Timbúes.
					</li>
					<li>
						<strong>Toyota, con paciencia.</strong> Es el único proyecto automotor del RIGI. Hoy la plata para proveedores locales es
						para la obra y el equipamiento de la planta, no para las piezas de la pick-up, y todavía no hay fecha de inicio de
						producción. Conviene estar en su radar, sin apostar todo ahí.
					</li>
					<li>
						<strong>La mesa de tu provincia.</strong> Las mesas y los clústeres organizan rondas de negocios con las operadoras,
						capacitaciones y líneas de crédito.
					</li>
					<li>
						<strong>La plata para arrancar.</strong> Antes de cotizar, mirá cómo vas a financiar el capital de trabajo del primer
						contrato: es lo que más frena a los proveedores chicos.
					</li>
				</ol>
			</Section>

			<Section id="como-lo-arme" heading="Cómo armé el mapa">
				<p>
					Partí de una base de datos pública con los 48 proyectos (está en las fuentes): empresas, montos, estado y la resolución de
					cada uno. No trae coordenadas, así que ubiqué cada proyecto leyendo su descripción (la mina, el salar, la localidad o el
					puerto) y buscando el lugar en OpenStreetMap. Las gotas marcan la zona; donde había varias juntas, las separé un poco
					para que se lean. Los ductos van en uno de sus extremos.
				</p>
			</Section>

			<Faq items={seo.faq ?? []} />
		</ContentShell>
	)
}

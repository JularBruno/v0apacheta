import Link from "next/link"
import ContentShell from "@/components/content/content-shell"
import { DataTable, Figure, KeyFigures, Section, Summary, Toc } from "@/components/content/blocks"
import Globo from "@/components/globo/globo"
import { SYMBOLS, type GloboPin, type GloboSymbol } from "@/components/globo/globo-model"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo, SeoSource } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

// ---- sources ---------------------------------------------------------------------------------------------

const MCH: SeoSource = { name: "Minería Chilena: las exportaciones mineras de Chile superan los US$ 63.000 millones en 2025", url: "https://www.mch.cl/exportaciones-de-la-mineria-superan-los-us63-mil-millones-en-2025/" }
const EXPO_AR: SeoSource = { name: "Tiempo de San Juan: el Gobierno confirma el récord de exportaciones mineras de 2025", url: "https://www.tiempodesanjuan.com/economia/el-gobierno-nacional-confirmo-el-record-exportaciones-mineras-mas-6000-millones-dolares-2025-n421170/amp" }
const EMPLEO_CL: SeoSource = { name: "Reporte Minero: el reporte anual 2025 del Consejo Minero", url: "https://www.reporteminero.cl/noticia/noticias/2026/05/consejo-minero-reporte-2025-exportaciones-63-mil-millones" }
const EMPLEO_AR: SeoSource = { name: "Secretaría de Minería: empleo minero en Argentina, informe de octubre de 2026", url: "https://www.argentina.gob.ar/sites/default/files/2026.10_empleo_minero_en_argentina.pdf" }
const INVECQ: SeoSource = { name: "Infobae (31/01/2026): el informe de Invecq sobre la minería argentina", url: "https://www.infobae.com/economia/2026/01/31/cuales-son-las-4-condiciones-para-que-se-multipliquen-las-inversiones-las-exportaciones-y-el-empleo-minero/" }
const INVECQ_48: SeoSource = { name: "LM Neuquén: exportaciones mineras y la brecha con Chile y Perú, con los datos de Invecq", url: "https://mase.lmneuquen.com/mineria/desafios-argentina-exportaciones-mineras-suben-pero-brecha-chile-y-peru-persiste-n1229327" }

const seo: ContentSeo = {
	summary:
		"Argentina comparte la cordillera con Chile, pero en 2025 Chile exportó US$ 63.253 millones en minería y Argentina US$ 6.037 millones. Tenemos casi el 19 % de los recursos de litio del mundo y no producimos cobre desde 2018. La reforma de la Ley de Glaciares, el RIGI y proyectos como Vicuña, Los Azules y Taca Taca pueden cambiar esa foto, con control ambiental.",
	sources: [
		MCH,
		EXPO_AR,
		{ name: "Bolsa de Comercio de Rosario: la minería, el 6,9 % de las exportaciones argentinas", url: "https://www.bcr.com.ar/es/print/pdf/node/116039" },
		EMPLEO_CL,
		EMPLEO_AR,
		INVECQ,
		INVECQ_48,
		{ name: "Los Andes (11/01/2026): Argentina define su perfil minero", url: "https://www.losandes.com.ar/economia/argentina-define-su-perfil-minero-un-crecimiento-heterogeneo-y-algo-mas-exportacion-n5976391" },
		{ name: "Redimin: la minería, el 13,1 % del PIB de Chile en 2025", url: "https://www.redimin.cl/mineria-sube-a-131-del-pib-chileno-en-2025-y-refuerza-su-rol-estrategico-ante-el-ciclo-de-minerales-criticos" },
		{ name: "USGS, Mineral Commodity Summaries 2026: cobre", url: "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-copper.pdf" },
		{ name: "USGS, Mineral Commodity Summaries 2026: litio", url: "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-lithium.pdf" },
		{ name: "Universidad de Reading: la geología de un celular", url: "https://www.reading.ac.uk/ges/stories/mobile-phone-geology" },
		{ name: "S&P Global (08/01/2026): la brecha entre la oferta y la demanda de cobre", url: "https://press.spglobal.com/2026-01-08-Substantial-Shortfall-in-Copper-Supply-Widens-as-the-Race-for-AI-and-Growing-Defense-Spending-Add-to-Accelerating-Demand,-New-S-P-Global-Study-Finds" },
		{ name: "elDiarioAR (09/04/2026): Diputados sancionó la reforma de la Ley de Glaciares", url: "https://www.eldiarioar.com/politica/congreso-diputados-ley-glaciares_1_13128746.html" },
		{ name: "Greenpeace (20/11/2026): el estado de la demanda colectiva contra la reforma", url: "https://www.greenpeace.org/argentina/story/problemas/climayenergia/escandalo-judicial-dejan-fuera-las-pruebas-y-el-respaldo-de-850-000-personas-contra-la-reforma-de-la-ley-de-glaciares/" },
		{ name: "Cochilco: proyección de la demanda de agua en la minería del cobre, 2025–2034", url: "https://www.cochilco.cl/web/download/1014/2026/15581/informe-proyeccion-de-la-demanda-de-agua-en-la-mineria-del-cobre-en-chile-periodo-2025-2034.pdf" },
		{ name: "Mining Association of Canada: cómo funciona Towards Sustainable Mining", url: "https://mining.ca/towards-sustainable-mining/how-tsm-works/components-of-tsm/" },
		{ name: "Mining Association of Canada: la verificación externa del TSM", url: "https://mining.ca/towards-sustainable-mining/external-verification/" },
		{ name: "Gobierno de Australia Occidental: el Mining Rehabilitation Fund", url: "https://www.wa.gov.au/organisation/department-of-mines-petroleum-and-exploration/about-the-mining-rehabilitation-fund" },
		{ name: "Gobierno de Queensland: el Financial Provisioning Scheme", url: "https://www.treasury.qld.gov.au/programs-and-policies/improving-rehabilitation-financial-assurance-outcomes-resources-sector/financial-provisioning-scheme" },
		{ name: "Ley 24.585 de protección ambiental para la actividad minera", url: "https://www.argentina.gob.ar/normativa/nacional/ley-24585-30096/texto" },
		{ name: "Monitor de Proyectos RIGI (DESIP · IIEP)", url: "https://monitor-rigi-desip-iiep.github.io/RIGI/" },
		{ name: "iProfesional: Los Azules, la primera mina de cobre nueva desde Alumbrera", url: "https://www.iprofesional.com/energia/450858-contundente-dato-confirma-por-que-argentina-sera-potencia-mundial-mineria-cobre" },
		{ name: "Mining Weekly (23/02/2026): First Quantum y Taca Taca", url: "https://www.miningweekly.com/article/first-quantum-minerals-eyes-5bn-argentina-copper-mine-2026-02-23" },
		{ name: "Ámbito: First Quantum avanza con el RIGI de Taca Taca", url: "https://www.ambito.com/energia/first-quantum-avanza-el-rigi-taca-taca-inversion-us5250-millones-y-6000-empleos-n6253949" },
		{ name: "El Ancasti: Glencore adelanta la producción de Alumbrera", url: "https://elancasti.com.ar/politica-y-economia/glencore-adelanta-la-produccion-alumbrera-n627506" },
		{ name: "Wikimedia Commons: las fotos de este post, con su autor y su licencia", url: "https://commons.wikimedia.org/" },
		{ name: "OpenStreetMap: ubicación de minas y salares", url: "https://www.openstreetmap.org/" },
	],
}

// ---- the map: Chile's big mines, Argentina's mines in production and its big projects ---------------------

type Side = "chile" | "produce" | "proyecto"

// the color says the side of the cordillera and the stage; the shape says the mineral
const SIDES: Record<Side, { name: string; color: string }> = {
	chile: { name: "Chile, en producción", color: "#6d3f6b" },
	produce: { name: "Argentina, en producción", color: "#a3542c" },
	proyecto: { name: "Argentina, proyectos grandes", color: "#2f6f86" },
}

type Mineral = "metales" | "litio"

const MINERALS: Record<Mineral, { name: string; symbol: GloboSymbol }> = {
	metales: { name: "Cobre, oro y plata", symbol: "mine" },
	litio: { name: "Litio", symbol: "battery" },
}

type Mine = { side: Side; mineral: Mineral; name: string; who: string; where: string; what: string; state: string; lat: number; lng: number }

const MINES: Mine[] = [
	// Chile, north to south
	{ side: "chile", mineral: "metales", name: "Collahuasi", who: "Anglo American y Glencore", where: "Tarapacá", what: "Cobre", state: "En producción", lat: -20.98, lng: -68.64 },
	{ side: "chile", mineral: "metales", name: "Chuquicamata", who: "Codelco", where: "Calama, Antofagasta", what: "Cobre", state: "En producción", lat: -22.28, lng: -68.9 },
	{ side: "chile", mineral: "litio", name: "Salar de Atacama", who: "SQM y Albemarle", where: "Antofagasta", what: "Litio", state: "En producción", lat: -23.5, lng: -68.25 },
	{ side: "chile", mineral: "metales", name: "Escondida", who: "BHP", where: "Antofagasta", what: "Cobre", state: "En producción", lat: -24.27, lng: -69.07 },
	{ side: "chile", mineral: "metales", name: "Los Pelambres", who: "Antofagasta Minerals", where: "Coquimbo", what: "Cobre", state: "En producción", lat: -31.72, lng: -70.49 },
	{ side: "chile", mineral: "metales", name: "El Teniente", who: "Codelco", where: "O'Higgins", what: "Cobre", state: "En producción", lat: -34.08, lng: -70.37 },
	// Argentina, in production
	{ side: "produce", mineral: "litio", name: "Olaroz y Caucharí-Olaroz", who: "Rio Tinto; Ganfeng, Lithium Argentina y JEMSE", where: "Susques, Jujuy", what: "Litio", state: "En producción", lat: -23.5, lng: -66.72 },
	{ side: "produce", mineral: "litio", name: "Fénix", who: "Rio Tinto", where: "Salar del Hombre Muerto, Catamarca", what: "Litio", state: "En producción", lat: -25.45, lng: -67.0 },
	{ side: "produce", mineral: "metales", name: "Veladero", who: "Barrick y Shandong Gold", where: "Iglesia, San Juan", what: "Oro y plata", state: "En producción", lat: -29.37, lng: -69.95 },
	{ side: "produce", mineral: "metales", name: "Las minas del Macizo del Deseado", who: "Varias empresas", where: "Santa Cruz", what: "Oro y plata", state: "Seis minas de oro y una de plata en producción", lat: -47.6, lng: -69.3 },
	// Argentina, the big projects
	{ side: "proyecto", mineral: "metales", name: "Taca Taca", who: "First Quantum", where: "Tolar Grande, Salta", what: "Cobre, oro y molibdeno", state: "Prepara su pedido al RIGI: unos US$ 5.250 millones", lat: -24.52, lng: -67.7 },
	{ side: "proyecto", mineral: "metales", name: "MARA: Alumbrera y Agua Rica", who: "Glencore", where: "Belén y Andalgalá, Catamarca", what: "Cobre, oro, plata y molibdeno", state: "Agua Rica entró al RIGI (US$ 6.394 millones); Alumbrera vuelve a producir en 2027", lat: -27.35, lng: -66.45 },
	{ side: "proyecto", mineral: "metales", name: "Vicuña (Josemaría y Filo del Sol)", who: "BHP y Lundin Mining", where: "Iglesia, San Juan", what: "Cobre, oro y plata", state: "En el RIGI: US$ 9.737 millones", lat: -28.45, lng: -69.55 },
	{ side: "proyecto", mineral: "metales", name: "Los Azules", who: "McEwen Copper", where: "Calingasta, San Juan", what: "Cobre", state: "En el RIGI: US$ 2.672 millones", lat: -31.08, lng: -70.22 },
	{ side: "proyecto", mineral: "metales", name: "PSJ Cobre Mendocino", who: "Zonda Metals y Alberdi Energy", where: "Uspallata, Mendoza", what: "Cobre y oro", state: "En el RIGI: US$ 891 millones", lat: -32.4, lng: -69.35 },
]

const NUMBERED = MINES.map((m, i) => ({ ...m, n: i + 1 }))

const PINS: GloboPin[] = NUMBERED.map((m) => ({
	lat: m.lat,
	lng: m.lng,
	label: `${m.n}. ${m.name} (${SIDES[m.side].name}): ${m.what.toLowerCase()} en ${m.where}. ${m.state}.`,
	color: SIDES[m.side].color,
	icon: MINERALS[m.mineral].symbol,
	mark: String(m.n),
}))

function LegendSymbol({ symbol, color }: { symbol: GloboSymbol; color: string }) {
	const shape = SYMBOLS[symbol]
	return (
		<svg viewBox="-15 -15 30 30" width={24} height={24} aria-hidden="true" className="shrink-0">
			<path d={shape.d} fill={color} stroke="#1b0e0a" strokeWidth={1.2} strokeLinejoin="round" />
			{shape.detail && <path d={shape.detail} fill="#fbf6ea" />}
		</svg>
	)
}

// ---- the photos, all from Wikimedia Commons --------------------------------------------------------------

const IMG = "/blog/mineria-en-argentina"
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`

const sections = [
	{ id: "intro", label: "Intro" },
	{ id: "tu-bolsillo-es-una-mina", label: "Tu bolsillo es una mina" },
	{ id: "radiografia-del-retraso", label: "Radiografía del retraso" },
	{ id: "ley-de-glaciares-y-agua", label: "Ley de Glaciares y agua" },
	{ id: "el-mito-del-agua", label: "El mito del agua" },
	{ id: "el-renacimiento-y-los-3-gigantes", label: "El renacimiento y los 3 gigantes" },
	{ id: "conclusion", label: "Conclusión" },
]

export default function MineriaEnArgentinaPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Summary text={seo.summary} />
			<Toc items={sections} />

			<Section id="intro" heading="Intro: la misma cordillera, dos resultados">
				<Figure
					src={`${IMG}/cordillera-aconcagua.webp`}
					alt="La cordillera de los Andes vista desde un avión, con el Aconcagua nevado en el centro"
					width={1600}
					height={1200}
					caption="La cordillera de los Andes desde el avión, con el Aconcagua"
					credit="Foto: Carlos Teixidor Cadenas (CC BY 4.0), vía Wikimedia Commons"
					creditUrl={commons("2._El_Aconcagua_nevado_desde_un_avi%C3%B3n._Cordillera_de_los_Andes._Argentina.jpg")}
					priority
				/>
				<p>
					Esta es la cordillera de los Andes. Argentina y Chile la comparten de punta a punta: es casi toda la frontera entre los
					dos países. Es una fábrica natural de minerales fundamentales, como el cobre, el oro, la plata o el litio. Sin embargo, a
					cada lado de la montaña se viven dos experiencias muy distintas.
				</p>
				<p>
					Chile es una potencia minera. En 2025 exportó US$ 63.253 millones en minerales, el 59 % de todo lo que le vende al mundo,
					y unas 305.000 personas trabajan directamente en la minería. Del lado argentino, la foto es muy distinta: exportamos US$
					6.037 millones, un récord para nosotros, pero más de diez veces menos que Chile. Y el empleo minero directo y registrado
					llega a 40.836 personas.
				</p>
				<KeyFigures
					figures={[
						{ label: "Exportaciones mineras de Chile", value: "US$ 63.253 M", asOf: "2025", source: MCH },
						{ label: "Exportaciones mineras de Argentina", value: "US$ 6.037 M", asOf: "2025", source: EXPO_AR },
						{ label: "Empleo minero directo en Chile", value: "305.000", asOf: "2025", source: EMPLEO_CL },
						{ label: "Empleo minero directo en Argentina", value: "40.836", asOf: "julio de 2026", source: EMPLEO_AR },
					]}
				/>
				<p>
					Es la misma cordillera, pero los resultados son distintos. A principios de este año, el Congreso discutía cambiar la Ley de
					Glaciares, que podía abrir a la minería zonas donde estaba prohibida. En abril la reforma se aprobó. Pero, ¿alcanza con una
					ley, o el cambio tiene que ser más profundo? ¿Cuánta plata puede traer la minería y en qué nos puede cambiar la vida a los
					argentinos? ¿La minería contamina nuestros ríos, nuestra agua? Vamos a ver qué hay realmente debajo de nuestro suelo y
					cuánto nos está costando no ser una potencia minera.
				</p>
				<p>
					En el mapa están las grandes minas de Chile, las que hoy producen en Argentina y los proyectos grandes que están en camino. El
					color dice de qué lado está y en qué etapa, y la forma dice el mineral. Pasá el mouse por uno para ver cuál es.
				</p>
				<Globo
					pins={PINS}
					label="Globo centrado en Argentina con un símbolo numerado por cada mina: violeta para las grandes minas de Chile, óxido para las minas argentinas en producción y azul para los proyectos grandes de Argentina. La montaña es cobre, oro y plata; la batería, litio. Las flechas del teclado lo giran; la lista completa está debajo del mapa."
					caption="Cada símbolo marca la zona de la mina o del proyecto, a diciembre de 2026"
				/>
				<ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Referencias del mapa">
					{(Object.keys(SIDES) as Side[]).map((key) => (
						<li key={key} className="flex items-center gap-2 text-sm">
							<LegendSymbol symbol="mine" color={SIDES[key].color} />
							<strong>{SIDES[key].name}</strong>
						</li>
					))}
					{(Object.keys(MINERALS) as Mineral[]).map((key) => (
						<li key={key} className="flex items-center gap-2 text-sm">
							<LegendSymbol symbol={MINERALS[key].symbol} color="#e8dcc0" />
							<span>{MINERALS[key].name}</span>
						</li>
					))}
				</ul>
				<DataTable
					caption="Las minas y los proyectos del mapa"
					columns={["#", "Mina o proyecto", "Dónde", "Qué saca", "En qué está"]}
					rows={NUMBERED.map((m) => [String(m.n), `${m.name} (${m.who})`, `${m.where}${m.side === "chile" ? ", Chile" : ""}`, m.what, m.state])}
				/>
			</Section>

			<Section id="tu-bolsillo-es-una-mina" heading="Tu bolsillo es una mina">
				<p>
					Para hablar de minería no hace falta irse a San Juan o a Salta. La minería está en todas las cosas: está en tu bolsillo, en
					el aparato con el que estás leyendo esto. Un celular es una especie de rompecabezas de minerales refinados. Si lo desarmás,
					encontrás unos 60 elementos de la tabla periódica.
				</p>
				<Figure
					src={`${IMG}/celular-por-dentro.webp`}
					alt="Las piezas de un iPhone 4 desarmado sobre un fondo blanco: pantalla, placa, batería, cámara y tornillos"
					width={1600}
					height={1200}
					caption="Un iPhone 4 desarmado: casi cada pieza empezó siendo un mineral"
					credit="Foto: DYVER (CC BY-SA 4.0), vía Wikimedia Commons"
					creditUrl={commons("Komponenten_des_iPhone_4.jpg")}
				/>
				<p>
					Mirá el cobre. Cada teléfono lleva unos gramos, que parecen muy poco hasta que los multiplicás por todos los celulares que se
					venden por año en el mundo. Y eso sin contar las computadoras, las tablets y todo lo que se enchufa. El cobre es como el
					sistema nervioso de la modernidad: sin cobre no hay electricidad, no hay chips, no hay autos eléctricos, no hay internet. El
					mundo hoy pide cobre a gritos para la transición energética.
				</p>
				<p>
					Mirá el litio, que está en la batería de cada celular y te da la autonomía. Argentina tiene casi el 19 % de los recursos de
					litio del mundo: 28 millones de toneladas de unas 150 millones, según el Servicio Geológico de Estados Unidos. Somos el
					corazón del triángulo del litio, junto con Chile y Bolivia, y de los tres somos el que más tiene.
				</p>
				<Figure
					src={`${IMG}/hombre-muerto.webp`}
					alt="Imagen satelital del Salar del Hombre Muerto: el salar blanco, la sierra oscura y las piletas de evaporación de colores"
					width={1600}
					height={890}
					caption="El Salar del Hombre Muerto, en la Puna de Catamarca, desde un satélite: las manchas de colores son las piletas de litio"
					credit="Imagen: Coordenação-Geral de Observação da Terra/INPE (CC BY-SA 2.0), vía Wikimedia Commons"
					creditUrl={commons("Lithium_Mining_at_Salar_del_Hombre_Muerto,_Argentina.jpg")}
				/>
				<p>
					También tenemos oro y plata, que la electrónica usa en soldaduras y contactos porque no se oxidan. Argentina puede ser líder
					en todos estos materiales. Y en cobre, Invecq calcula reservas identificadas por 17,1 millones de toneladas, con recursos
					mucho más grandes todavía. Pero hoy nuestra producción de cobre es cero. La última mina, Bajo de la Alumbrera, dejó de
					producir en 2018. Chile, del otro lado, sacó unos 5,3 millones de toneladas en 2025: casi la cuarta parte del cobre del
					mundo.
				</p>
			</Section>

			<Section id="radiografia-del-retraso" heading="Radiografía del retraso">
				<p>
					Hablemos de datos duros, de esos que duelen. A fines de enero de 2026 salió un informe de la consultora Invecq, y la foto
					que muestra es preocupante. Argentina tiene 310 proyectos de minería metalífera registrados. Si miramos la letra chica, solo
					48 están avanzados, alrededor del 15 %, y apenas 26 están en producción.
				</p>
				<KeyFigures
					figures={[
						{ label: "Proyectos metalíferos", value: "310", asOf: "enero de 2026", source: INVECQ },
						{ label: "Avanzados", value: "48", asOf: "enero de 2026", source: INVECQ_48 },
						{ label: "En producción", value: "26", asOf: "enero de 2026", source: INVECQ },
						{ label: "Exportaciones mineras / PIB", value: "menos del 1 %", asOf: "2025", source: INVECQ },
					]}
				/>
				<p>
					La gran mayoría es lo que en el sector se llama minería de PowerPoint: proyectos que existen, con carpetas de colores y
					PDFs impecables que circulan por los despachos de inversores en Toronto o en Londres, pero que no mueven una piedra en el
					territorio argentino.
				</p>
				<Figure
					src={`${IMG}/veladero.webp`}
					alt="Una perforadora grande sobre un terreno nevado en la mina Veladero, con cerros blancos de fondo"
					width={1600}
					height={1200}
					caption="Una perforadora en Veladero, la mina de oro y plata de Iglesia, San Juan: una de las pocas grandes que producen"
					credit="Foto: Antonio Gritta (CC BY 3.0), vía Wikimedia Commons"
					creditUrl={commons("Perforadora_en_la_Mina_Veladero_(San_Juan_-_Argentina).jpg")}
				/>
				<p>
					¿Y por qué pasa esto? Porque para que alguien ponga US$ 4.000 millones en la Puna, donde tal vez no hay rutas, no hay
					energía y falta hasta el oxígeno, se necesita una cosa que se llama seguridad jurídica y económica. Y Argentina fue,
					históricamente, una máquina de generar incertidumbre.
				</p>
				<p>
					Miremos la comparación regional. En Chile y en Perú, las exportaciones mineras equivalen a entre el 17 % y el 18 % del PIB.
					En Argentina, a menos del 1 %. Ese menos del 1 % es el resumen de nuestro fracaso.
				</p>
				<DataTable
					caption="La misma cordillera, de los dos lados"
					columns={["", "Chile", "Argentina"]}
					rows={[
						["Exportaciones mineras (2025)", "US$ 63.253 millones", "US$ 6.037 millones"],
						["Parte de todo lo que exporta (2025)", "59 %", "6,9 %"],
						["Exportaciones mineras sobre el PIB", "Entre 17 % y 18 % (igual que Perú)", "Menos del 1 %"],
						["Cobre producido (2025)", "Unos 5,3 millones de toneladas", "Cero"],
						["Empleo minero directo", "Unas 305.000 personas (2025)", "40.836 personas (julio de 2026)"],
					]}
				/>
				<Figure
					src={`${IMG}/chuquicamata.webp`}
					alt="Panorámica del tajo de Chuquicamata: un pozo gigante con terrazas escalonadas en el desierto"
					width={1400}
					height={698}
					caption="Chuquicamata, en el desierto de Atacama: uno de los tajos de cobre más grandes del mundo"
					credit="Foto: Diego Delso (CC BY-SA 4.0), vía Wikimedia Commons"
					creditUrl={commons("Mina_de_Chuquicamata,_Calama,_Chile,_2016-02-01,_DD_110-112_PAN.JPG")}
				/>
				<p>
					Estamos jugando en la reserva de la liga local mientras nuestros vecinos levantan la Copa del Mundo de las inversiones. Y no
					es que ellos tengan más minerales. Tienen un par de cosas importantes: reglas claras y controles. Y, sobre todo, una
					política para desarrollar esa industria.
				</p>
			</Section>

			<Section id="ley-de-glaciares-y-agua" heading="Ley de Glaciares y agua">
				<p>
					Acá la cosa se pone un poco técnica, pero es vital para entender por qué estamos trabados. Las empresas del sector siempre
					sostuvieron que un gran freno era la Ley de Glaciares, de 2010. Yo no pienso que sea el único motivo por el que la
					industria no se desarrolla, pero hay algo en ese argumento que es interesante.
				</p>
				<p>
					Para hacerla simple: la ley prohíbe la minería en los glaciares, y también en las zonas de alrededor que pueden guardar
					reservas estratégicas de agua dulce, lo que se llama ambiente periglaciar. Esa segunda parte era la ambigua.
				</p>
				<Figure
					src={`${IMG}/glaciar-horcones.webp`}
					alt="Un glaciar cubierto de rocas oscuras en un valle de alta montaña, con hielo asomando entre las piedras"
					width={1400}
					height={1048}
					caption="El glaciar cubierto del valle de Horcones Inferior, en el Parque Aconcagua: hielo debajo de las piedras"
					credit="Foto: Apcbg (CC BY-SA 3.0), vía Wikimedia Commons"
					creditUrl={commons("Black-Glacier.jpg")}
				/>
				<p>
					El otro tema importante es quién decide si se puede minar ahí o no. Desde la reforma constitucional de 1994, los recursos
					naturales son de cada provincia. Pero desde 2010, todo lo que figuraba en el Inventario Nacional de Glaciares, que hace un
					instituto nacional, el IANIGLA, quedaba protegido por estar ahí.
				</p>
				<p>
					Esa discusión ya pasó por el Congreso. En la madrugada del 9 de abril de 2026, Diputados aprobó la reforma con 137 votos a
					favor y 111 en contra: es la Ley 27.804. Ahora la protección depende de que la autoridad de cada provincia verifique que el
					glaciar o la zona periglaciar cumplen una función hídrica, y las provincias pueden pedir que se saquen geoformas del
					inventario. Lo que se definió es la autonomía de las provincias. La reforma está cuestionada en la Justicia, con una demanda
					colectiva que todavía no se resolvió.
				</p>
				<p>
					Quienes están en contra dicen que los sistemas provinciales son más permeables a la corrupción, porque tienen instituciones
					más débiles y con menos control. Y eso a mí me hace mucho ruido, porque entonces el problema no sería la minería: el
					problema sería la corrupción. Obvio que tiene que haber un control social continuo y un seguimiento ambiental serio. Pero{" "}
					<strong>el desarrollo de la minería para Argentina no es una opción.</strong>
				</p>
				<p>
					Este debate nunca fue para derretir hielo. Es para aclarar qué zonas tienen una función hídrica real. Si una zona de alta
					montaña está congelada pero no le aporta ni una gota de agua a los ríos, a los campos o a la gente, ¿tiene sentido prohibir
					una actividad que podría sacar a un pueblo entero de la pobreza? Me parece que vale la pena discutirlo.
				</p>
			</Section>

			<Section id="el-mito-del-agua" heading="El mito del agua">
				<p>
					No podemos hablar de minería sin tocar el tema más áspero de todos: el agua. Para sacar los metales de la roca se usa agua,
					y en algunas regiones mineras el agua escasea, como en Mendoza, donde los ríos riegan las viñas, los frutales y las
					verduras. Entonces, ¿la minería es enemiga de los cultivos? Mi respuesta es clara: no necesariamente.
				</p>
				<Figure
					src={`${IMG}/vinedo-uco-andes.webp`}
					alt="El Valle de Uco con campos y álamos en primer plano y la cordillera nevada de fondo"
					width={1600}
					height={1202}
					caption="El Valle de Uco, en Mendoza: el agua que riega las viñas baja de esa cordillera"
					credit="Foto: Cornelius Kibelka (CC BY-SA 2.0), vía Wikimedia Commons"
					creditUrl={commons("El_Valle_de_Uco_y_los_Andes_(4775311449).jpg")}
				/>
				<p>
					En primer lugar, el agua se puede usar con eficiencia, y el mejor ejemplo lo volvemos a tener del otro lado de la
					cordillera. En Chile, las mineras recirculan el agua y, además, desalinizan agua de mar y la suben por cañerías hasta la
					montaña, para no tocar las reservas de la zona. En 2024, el 40,7 % del agua que usó la minería del cobre chilena fue agua de
					mar, y Cochilco, el organismo público del cobre, proyecta que llegue a cerca de dos tercios en 2034.
				</p>
				<Figure
					src={`${IMG}/escondida.webp`}
					alt="Un camino de tierra entre grandes escombreras rojizas en la mina Escondida, en el desierto"
					width={1600}
					height={1062}
					caption="Escondida, en el desierto de Atacama: una de las minas de cobre más grandes del mundo"
					credit="Foto: Pierre J-P Bachelot (CC BY-SA 3.0), vía Wikimedia Commons"
					creditUrl={commons("Mina_La_Escondida_(Chile).jpg")}
				/>
				<p>
					Las empresas mineras podrían ser un gran aliado para cuidar el agua. Con las regalías se podría invertir, por ejemplo, en
					riego por goteo para la vitivinicultura de Mendoza.
				</p>
				<p>
					¿Entonces la minería no gasta agua? No digo eso. Lo que planteo es que se hace minería en todo el mundo, y en todo el mundo
					se hace con el control ambiental que corresponde. En general se hace en las zonas menos pobladas, pero muchas veces en
					lugares con una belleza natural enorme. ¿Se puede hacer minería ahí? Sí, y se puede hacer con control ambiental. Cada
					sociedad tiene que exigirle a su gobierno, y cada gobierno a sus empresas, que se haga de la manera correcta.
				</p>
				<p>
					Miremos Canadá. La cámara minera del país tiene un estándar que se llama Towards Sustainable Mining, TSM. No es una
					sugerencia: es obligatorio para sus socios en sus operaciones canadienses. Cada año informan cómo manejan la biodiversidad,
					los residuos, el agua y la relación con las comunidades, y cada tres años un verificador externo revisa lo que informaron.
				</p>
				<Figure
					src={`${IMG}/highland-valley.webp`}
					alt="Vista de la mina Highland Valley Copper con sus terrazas y el dique de colas, entre bosques"
					width={1600}
					height={1200}
					caption="Highland Valley Copper, en la Columbia Británica: una de las minas de cobre más grandes de Canadá, con su dique de colas"
					credit="Foto: Alvestrand (CC BY-SA 3.0), vía Wikimedia Commons"
					creditUrl={commons("Highland_Valley_Copper_Mine.JPG")}
				/>
				<p>
					Ahora miremos Australia, que tiene garantías para la remediación. En Queensland, desde 2019, una minera tiene que dejar una
					garantía o hacer un aporte a un fondo del Estado antes de operar. En Australia Occidental, por una ley de 2012, las mineras
					aportan todos los años a un fondo de rehabilitación. Si una mina cierra y el lugar no quedó recuperado, el Estado usa esa plata para
					hacer el trabajo.
				</p>
				<Figure
					src={`${IMG}/super-pit.webp`}
					alt="El Super Pit de Kalgoorlie: un tajo enorme con terrazas grises y rojizas bajo un cielo azul"
					width={1400}
					height={631}
					caption="El Super Pit de Kalgoorlie, en Australia Occidental: una de las minas de oro a cielo abierto más grandes del país"
					credit="Foto: Chuq (CC BY-SA 4.0), vía Wikimedia Commons"
					creditUrl={commons("Kalgoorlie_Super_Pit,_October_2023_01.jpg")}
				/>
				<p>
					Argentina también tiene reglas. La Ley 24.585 exige un informe de impacto ambiental antes de empezar, y que la declaración
					de impacto ambiental se actualice como máximo cada dos años. Y hoy existe la tecnología para monitorear el agua en tiempo
					real, involucrando a las comunidades locales.
				</p>
				<p>
					Y hasta acá no lo dije, pero es muy importante: el efecto multiplicador que se genera alrededor de la minería. Está muy
					instalada la idea de que las empresas vienen, se llevan los recursos y nos dejan un agujero en la montaña. La realidad puede
					ser otra, y depende de cuán bien la gestionemos. Hablemos de lo que le llega a la gente.
				</p>
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>Trabajo en blanco.</strong> Según Invecq, la informalidad en la minería es prácticamente inexistente. Casi todos
						los mineros argentinos tienen aportes, obra social y jubilación.
					</li>
					<li>
						<strong>Sueldos altos.</strong> Lo que te vuela la cabeza es el monto: el sueldo minero es casi cuatro veces el promedio
						del empleo privado formal. Es la diferencia, en una sola generación, entre una familia que sobrevive y una familia de
						clase media.
					</li>
					<li>
						<strong>Pymes alrededor.</strong> La minería no son solo las multinacionales: alrededor de cada yacimiento se arma una red
						de proveedores. Metalmecánicas en San Juan, talleres que mantienen flotas de camiones en Salta, servicios médicos donde
						antes no había ni una salita, catering y hotelería para alojar a miles de personas a 4.000 metros de altura. Buloneras,
						corralones y ferreterías industriales que crecen a la par de los yacimientos. Los proyectos del RIGI se comprometen a
						comprarles a proveedores locales, y algunas provincias exigen más (lo conté en el post de{" "}
						<Link href="/blog/proyectos-del-rigi" className="underline underline-offset-2">
							los proyectos del RIGI
						</Link>
						).
					</li>
					<li>
						<strong>Federalismo real.</strong> No hay minería en la Ciudad de Buenos Aires. San Juan y Santa Cruz explican el 68,7 %
						de las exportaciones mineras del país, y en las dos la minería es más del 85 % de lo que exportan. Muchas veces se hace en
						provincias donde no hay otras industrias que compitan con ella, lejos de donde se juntan{" "}
						<Link href="/blog/donde-estan-las-pymes" className="underline underline-offset-2">
							la mayoría de las pymes
						</Link>
						.
					</li>
				</ul>
			</Section>

			<Section id="el-renacimiento-y-los-3-gigantes" heading="El renacimiento y los 3 gigantes">
				<p>
					El mundo está cambiando a una velocidad que Argentina no termina de entender. Estamos en plena transición energética: para
					dejar de usar petróleo necesitamos electricidad, y para mover la electricidad necesitamos cobre. S&amp;P Global calcula que
					la demanda mundial de cobre va a crecer un 50 % hacia 2040, empujada también por los centros de datos y la inteligencia
					artificial. Y Argentina hoy produce cero. Repito: cero. Estamos sentados arriba de una mina de oro, mirando cómo pasa el
					tren.
				</p>
				<p>
					Pero acá es donde la historia puede cambiar: el RIGI. Le dio a la minería, y a otros sectores, reglas fijas por 30 años,
					menos impuestos y acceso a las divisas. Gracias a ese marco empezaron a avanzar proyectos muy grandes, que pueden cambiar la
					matriz exportadora del país. Hay tres gigantes.
				</p>
				<h3 className="text-lg font-semibold">Vicuña, en San Juan</h3>
				<p>
					El yacimiento Josemaría, en Iglesia, hoy es parte de Vicuña, el proyecto de BHP y Lundin Mining que lo junta con Filo del
					Sol. Entró al RIGI en 2026 con una inversión de US$ 9.737 millones, la más grande de la minería en el régimen. Solo la etapa
					de construcción puede revolucionar la región de Cuyo.
				</p>
				<Figure
					src={`${IMG}/iglesia-cordillera.webp`}
					alt="Un camino de tierra en un valle seco con arbustos, una camioneta y la cordillera de fondo"
					width={1600}
					height={1067}
					caption="La cordillera desde Maliman, en el departamento Iglesia, San Juan, donde está Vicuña"
					credit="Foto: Enrique Guardia (CC BY-SA 4.0), vía Wikimedia Commons"
					creditUrl={commons("Cordillera_de_los_Andes,_desde_Maliman,_departamento_Iglesia,_provincia_de_San_Juan_(Argentina).JPG")}
				/>
				<h3 className="text-lg font-semibold">Los Azules, también en San Juan</h3>
				<p>
					En Calingasta, Los Azules, de McEwen Copper, entró al RIGI en octubre de 2025 por US$ 2.672 millones. Va a producir cátodos
					de cobre en el lugar, y la empresa lo presenta como una mina de cobre de baja huella de carbono. Sería la primera mina de
					cobre nueva del país desde Alumbrera.
				</p>
				<Figure
					src={`${IMG}/calingasta.webp`}
					alt="El río de los Patos entre arbustos verdes, con cerros áridos de colores de fondo"
					width={1400}
					height={930}
					caption="El río de los Patos en Calingasta, San Juan, el departamento de Los Azules"
					credit="Foto: Miguel (CC BY-SA 2.0), vía Wikimedia Commons"
					creditUrl={commons("Calingasta_-_San_Juan_(11471345076).jpg")}
				/>
				<h3 className="text-lg font-semibold">Taca Taca, en Salta</h3>
				<p>
					En plena Puna salteña, cerca de Tolar Grande, First Quantum calcula una inversión de unos US$ 5.250 millones para producir
					alrededor de 291.000 toneladas de cobre por año en la primera década. Está preparando su pedido para entrar al RIGI.
				</p>
				<Figure
					src={`${IMG}/cono-de-arita.webp`}
					alt="El Cono de Arita, un cerro cónico perfecto en medio de un salar, con montañas de fondo"
					width={1400}
					height={925}
					caption="El Cono de Arita, en el Salar de Arizaro, cerca de Tolar Grande: el paisaje de la Puna donde está Taca Taca"
					credit="Foto: rodoluca88 (CC BY 2.0), vía Wikimedia Commons"
					creditUrl={commons("Cono_de_Arita,_Salta._(Argentina).jpg")}
				/>
				<p>
					Y en estos meses aparecieron más novedades. En Catamarca, Glencore adelantó la vuelta de Bajo de la Alumbrera para el
					segundo semestre de 2027, y su proyecto Agua Rica entró al RIGI por US$ 6.394 millones. En Mendoza, PSJ Cobre Mendocino
					también está aprobado.
				</p>
				<p>
					Según las proyecciones de Invecq, si las reglas se mantienen y estas minas avanzan en tiempo y forma, hacia 2030 Argentina
					podría exportar más de US$ 15.000 millones por año en minería: más del doble que hoy. Y hacia 2035, unos US$ 18.000
					millones, el triple.
				</p>
			</Section>

			<Section id="conclusion" heading="Conclusión">
				<p>
					Después de todo esto, para mí la pregunta ya no es si queremos minería o no. La pregunta es cuánto tiempo más vamos a
					perder sin desarrollarla.
				</p>
				<p>
					La minería es una posibilidad de desarrollo para muchas provincias. Es la posibilidad de que San Juan, Catamarca o Salta
					tengan recursos nuevos para pagar mejores escuelas, hospitales y rutas, con la riqueza de su propio suelo. Dejar esa riqueza
					bajo tierra mientras tantos de nuestros chicos son pobres no es defender la naturaleza: es casi una crueldad.
				</p>
				<Figure
					src={`${IMG}/tolar-grande.webp`}
					alt="Las casas bajas de Tolar Grande al atardecer, al pie de cerros áridos"
					width={1600}
					height={1064}
					caption="Tolar Grande, un pueblo de la Puna salteña: Taca Taca está en su municipio"
					credit="Foto: kevin.j (CC BY-SA 2.0), vía Wikimedia Commons"
					creditUrl={commons("TolarGrandeSalta.jpg")}
				/>
				<blockquote className="my-4 border-l-4 border-primary py-1 pl-5 text-xl font-semibold leading-snug text-foreground sm:text-2xl">
					Proteger el ambiente es una obligación y una responsabilidad de todos los argentinos. Pero usar el ambiente como excusa
					para condenar al subdesarrollo a regiones enteras es una decisión que Argentina no se puede permitir más.
				</blockquote>
			</Section>
		</ContentShell>
	)
}

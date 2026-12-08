import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, Figure, Section, Summary, Toc } from "@/components/content/blocks"
import Globo from "@/components/globo/globo"
import { CORZUELA_PATH, type GloboPin } from "@/components/globo/globo-model"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

const seo: ContentSeo = {
	summary:
		"La corzuela es un venado chico y solitario de los montes del norte y el centro de Argentina. En las sierras de Córdoba y San Luis aparece en sitios arqueológicos: primero se cazaba sobre todo guanaco, y la corzuela gana lugar hace unos 6000 años. Hoy no está en peligro, pero su monte se achica.",
	faq: [
		{
			question: "¿Qué es la corzuela?",
			answer:
				"Es un venado chico, de pelaje pardo grisáceo, que vive solo en los montes del norte y el centro de Argentina. También se la llama corzuela parda o guazuncho, y su nombre científico es Subulo gouazoubira.",
		},
		{
			question: "¿Cuántas corzuelas hay en Argentina?",
			answer:
				"Tres: la parda, la más común, en el centro y el norte del país; la colorada, más grande y rojiza, en la selva de Misiones y en las Yungas; y la enana, la más chica, que vive solo en la selva de Misiones.",
		},
		{
			question: "¿Qué come la corzuela?",
			answer:
				"Sobre todo hojas y brotes de arbustos y árboles, y frutos. En la Reserva Chancaní, en Córdoba, más de dos tercios de lo que comía en la época seca eran plantas leñosas, como el piquillín, y come poco pasto.",
		},
		{
			question: "¿La corzuela está en peligro de extinción?",
			answer:
				"La parda no. En la categorización de 2019 de los mamíferos de Argentina figura como Preocupación Menor. Pero depende del monte, y el monte se sigue desmontando.",
		},
		{
			question: "¿Dónde se puede ver una corzuela?",
			answer:
				"En parques y reservas del norte y el centro del país, como la Reserva Chancaní y Vaquerías en Córdoba, Sierra de las Quijadas en San Luis, Copo, El Impenetrable, Chaco, El Rey, Mburucuyá, El Palmar y los Esteros del Iberá. Conviene ir temprano o al atardecer, en silencio.",
		},
	],
	sources: [
		{ name: "Berberián y otros (2008): El Alto 3, Pampa de Achala. Comechingonia", url: "https://revistas.unc.edu.ar/index.php/comechingonia/article/download/17875/17762/49944" },
		{ name: "Rivero y Medina (2016): colonización humana y dieta en las Sierras de Córdoba durante el Holoceno", url: "https://www.researchgate.net/publication/290974054" },
		{ name: "Alero Deodoro Roca, valle de Ongamira: estudio zooarqueológico", url: "https://www.researchgate.net/publication/326382383" },
		{ name: "Quebrada del Real 1 (ca. 6000-500 AP), Córdoba", url: "https://www.researchgate.net/publication/258207987" },
		{ name: "Mazama en el Pleistoceno de Argentina. Revista Brasileira de Paleontologia (2013)", url: "https://ri.conicet.gov.ar/bitstream/handle/11336/13614/CONICET_Digital_Nro.16973.pdf" },
		{ name: "Bernegossi y otros (2022): el género Subulo para la corzuela parda. Journal of Mammalogy", url: "https://repositorio.unesp.br/handle/11449/237883" },
		{ name: "Serbent, Periago y Leynaud (2011): dieta de la corzuela en el Chaco árido de Córdoba", url: "https://ri.conicet.gov.ar/handle/11336/14525" },
		{ name: "Patrón de actividad de la corzuela en Desaguadero, Mendoza. Therya", url: "https://therya.mastozoologiamexicana.com/index.php/THERYA/article/download/6120/1412/19431" },
		{ name: "Registro de la corzuela en Santa Rosa, Mendoza. Notas sobre Mamíferos Sudamericanos (SAREM)", url: "https://ojs.sarem.org.ar/index.php/nms/article/view/1018" },
		{ name: "Categorización 2019 de los mamíferos de Argentina (SAyDS y SAREM): corzuela parda", url: "https://cma.sarem.org.ar/es/especie-nativa/mazama-gouazoubira" },
		{ name: "Gobierno de Córdoba: informe ambiental con la pérdida de bosques 1998-2002", url: "https://www.cba.gov.ar/wp-content/4p96humuzp/2014/11/Informe-12-2014_ambientall.pdf" },
		{ name: "Animales Argentinos: las tres corzuelas y dónde viven", url: "https://www.animalesargentinos.com.ar/corzuela.html" },
		{ name: "iNaturalist: observaciones de corzuela parda en Argentina", url: "https://www.inaturalist.org/taxa/1596103" },
		{ name: "iNaturalist: observaciones de corzuela colorada", url: "https://www.inaturalist.org/taxa/1596105" },
		{ name: "iNaturalist: observaciones de corzuela enana", url: "https://www.inaturalist.org/taxa/42178" },
		{ name: "Natural Earth: países, lagos y ríos", url: "https://www.naturalearthdata.com/" },
		{ name: "Georef (IGN y datos.gob.ar): provincias", url: "https://datosgobar.github.io/georef-ar-api/" },
		{ name: "AWS Terrain Tiles: altura y profundidad", url: "https://registry.opendata.aws/terrain-tiles/" },
	],
}

const sections = [
	{ id: "mapa", label: "Dónde viven las corzuelas" },
	{ id: "como-sabemos", label: "Cómo sabemos lo que sabemos" },
	{ id: "los-sitios", label: "Los sitios" },
	{ id: "el-clima", label: "El clima de entonces" },
	{ id: "guanaco-primero", label: "Guanaco primero, corzuela después" },
	{ id: "quien-es", label: "Quién es" },
	{ id: "que-come", label: "Qué come" },
	{ id: "costumbres", label: "Costumbres curiosas" },
	{ id: "su-monte", label: "Su monte se achica" },
	{ id: "donde-verla", label: "Dónde encontrarla hoy" },
	{ id: "mas-fotos", label: "Más fotos" },
]

// ---- the map: one little corzuela per area, coloured and sized by species --------------------------

type Species = "parda" | "colorada" | "enana"

// each species in its own coat colour, and at its own size next to the others
const SPECIES: Record<Species, { name: string; color: string; size: number; where: string }> = {
	parda: { name: "Corzuela parda", color: "#7c6650", size: 1, where: "centro y norte" },
	colorada: { name: "Corzuela colorada", color: "#b8432b", size: 1.25, where: "Misiones y Yungas" },
	enana: { name: "Corzuela enana", color: "#4a2c1d", size: 0.8, where: "solo Misiones" },
}

type Place = { species: Species; name: string; province: string; what: string; lat: number; lng: number }

// Each place is an area, not an exact sighting: iNaturalist research-grade observations (8/12/2026)
// grouped around each area, the corzuela at the area's centre. The enana's own points are hidden by
// iNaturalist because it's threatened, so its corzuela only marks the zone.
const PLACES: Place[] = [
	{ species: "parda", name: "Reserva Chancaní", province: "Córdoba", what: "Estudio de su dieta y observaciones", lat: -31.37, lng: -65.47 },
	{ species: "parda", name: "Reserva Natural Vaquerías, Sierras Chicas", province: "Córdoba", what: "Observaciones", lat: -31.12, lng: -64.47 },
	{ species: "parda", name: "Valle de Traslasierra", province: "Córdoba y San Luis", what: "Observaciones, de San Javier a Merlo", lat: -32.1, lng: -65.07 },
	{ species: "parda", name: "Parque Nacional Sierra de las Quijadas", province: "San Luis", what: "Observaciones", lat: -32.47, lng: -67.0 },
	{ species: "parda", name: "Parque Nacional Copo", province: "Santiago del Estero", what: "Observaciones", lat: -25.9, lng: -61.8 },
	{ species: "parda", name: "Parque Nacional El Impenetrable", province: "Chaco", what: "Observaciones", lat: -25.0, lng: -61.0 },
	{ species: "parda", name: "Parque Nacional Chaco", province: "Chaco", what: "Observaciones", lat: -26.8, lng: -59.62 },
	{ species: "parda", name: "Parque Nacional Río Pilcomayo", province: "Formosa", what: "Observaciones", lat: -25.06, lng: -58.11 },
	{ species: "parda", name: "Parque Nacional El Rey", province: "Salta", what: "Observaciones", lat: -24.72, lng: -64.63 },
	{ species: "parda", name: "Esteros del Iberá", province: "Corrientes", what: "Observaciones, las más numerosas del país", lat: -28.54, lng: -57.24 },
	{ species: "parda", name: "Parque Nacional Mburucuyá", province: "Corrientes", what: "Observaciones", lat: -28.02, lng: -58.03 },
	{ species: "parda", name: "Parque Nacional El Palmar", province: "Entre Ríos", what: "Observaciones", lat: -31.87, lng: -58.24 },
	{ species: "parda", name: "Reserva de Biosfera Ñacuñán", province: "Mendoza", what: "Cámaras trampa: el registro más al suroeste conocido", lat: -34.04, lng: -67.95 },
	{ species: "parda", name: "Desaguadero", province: "Mendoza", what: "Cámaras trampa: estudio de sus horarios", lat: -33.42, lng: -67.12 },
	{ species: "colorada", name: "Parque Nacional Iguazú", province: "Misiones", what: "Observaciones", lat: -25.65, lng: -54.45 },
	{ species: "colorada", name: "Moconá", province: "Misiones", what: "Observaciones", lat: -27.12, lng: -54.0 },
	{ species: "colorada", name: "Parque Nacional Calilegua", province: "Jujuy", what: "Observaciones", lat: -23.7, lng: -64.86 },
	{ species: "enana", name: "Selva de Iguazú y Urugua-í", province: "Misiones", what: "Observaciones; su ubicación exacta se oculta porque está amenazada", lat: -25.95, lng: -54.05 },
]

const PINS: GloboPin[] = PLACES.map((p) => ({
	lat: p.lat,
	lng: p.lng,
	label: `${SPECIES[p.species].name} en ${p.name}, ${p.province}: ${p.what}`,
	color: SPECIES[p.species].color,
	size: SPECIES[p.species].size,
	icon: "corzuela",
}))

function CorzuelaIcon({ color, size }: { color: string; size: number }) {
	return (
		<svg viewBox="-12 -21 26 24" width={Math.round(30 * size)} height={Math.round(28 * size)} aria-hidden="true" className="shrink-0">
			<ellipse rx={9} ry={1.8} fill="rgba(27, 14, 10, 0.3)" />
			<path d={CORZUELA_PATH} fill={color} stroke="#1b0e0a" strokeWidth={1.2} strokeLinejoin="round" />
		</svg>
	)
}

// ---- the photos: iNaturalist observations under Creative Commons, each credited with a link -----------

type Photo = { src: string; alt: string; caption: string; credit: string; creditUrl: string; height: number }

const obs = (id: number) => `https://www.inaturalist.org/observations/${id}`

const HERO: Photo = {
	src: "/blog/la-corzuela/corzuela-charbonier-cordoba.webp",
	alt: "Una corzuela parda gris parada entre pastos altos y arbustos del monte, mirando a la cámara",
	caption: "Una corzuela parda en Charbonier, Córdoba, en febrero de 2026",
	credit: "Foto: Laura Veronica Bianchi (CC BY-SA), vía iNaturalist",
	creditUrl: obs(338508689),
	height: 768,
}

const EATING: Photo = {
	src: "/blog/la-corzuela/corzuela-comiendo-ibera.webp",
	alt: "Primer plano de una corzuela comiendo hojas del suelo del monte; entre las orejas asoma un cuerno corto",
	caption: "Comiendo hojas del suelo del monte, en Mercedes, Corrientes, cerca de los Esteros del Iberá",
	credit: "Foto: Ezequiel Vera (CC BY), vía iNaturalist",
	creditUrl: obs(181894341),
	height: 768,
}

const MALE: Photo = {
	src: "/blog/la-corzuela/corzuela-macho-ramoneando.webp",
	alt: "Un macho de corzuela con la cabeza baja entre plantas verdes, con sus dos cuernos cortos y rectos",
	caption: "Un macho ramoneando: se ven sus cuernos cortos, rectos y sin ramas. Mercedes, Corrientes",
	credit: "Foto: Ezequiel Vera (CC BY), vía iNaturalist",
	creditUrl: obs(193825318),
	height: 768,
}

const BROWSING: Photo = {
	src: "/blog/la-corzuela/corzuela-ramoneando-pellegrini.webp",
	alt: "Una corzuela de perfil comiendo plantas bajas en un claro del monte",
	caption: "Ramoneando en Colonia Carlos Pellegrini, a orillas del Iberá",
	credit: "Foto: Ezequiel Racker (CC BY), vía iNaturalist",
	creditUrl: obs(101238890),
	height: 768,
}

const GALLERY: Photo[] = [
	{
		src: "/blog/la-corzuela/corzuela-cria-manchada.webp",
		alt: "Una cría de corzuela con el lomo lleno de manchas blancas caminando entre pastos dorados",
		caption: "Una cría con sus manchas, en Mercedes, Corrientes",
		credit: "Foto: Leonel Roget (CC BY), vía iNaturalist",
		creditUrl: obs(208588004),
		height: 768,
	},
	{
		src: "/blog/la-corzuela/corzuelas-belgrano-san-luis.webp",
		alt: "Tres corzuelas en un pastizal seco, con árboles y arbustos al fondo",
		caption: "Tres corzuelas en el pastizal seco de Belgrano, San Luis",
		credit: "Foto: Agustín Zarco (CC BY), vía iNaturalist",
		creditUrl: obs(195437124),
		height: 768,
	},
	{
		src: "/blog/la-corzuela/corzuela-ruta-san-luis.webp",
		alt: "Una corzuela cruza la banquina de una ruta, con árboles y sierras al fondo",
		caption: "Al borde de la ruta, con las sierras atrás. Belgrano, San Luis",
		credit: "Foto: Agustín Zarco (CC BY), vía iNaturalist",
		creditUrl: obs(195437124),
		height: 768,
	},
	{
		src: "/blog/la-corzuela/corzuela-los-chanares-san-luis.webp",
		alt: "Una corzuela oscura entre arbustos secos y piedras del monte",
		caption: "En el monte seco y pedregoso de Los Chañares, San Luis",
		credit: "Foto: Agustín Zarco (CC BY), vía iNaturalist",
		creditUrl: obs(371032844),
		height: 768,
	},
	{
		src: "/blog/la-corzuela/corzuela-rio-chaco.webp",
		alt: "Una corzuela metida en el agua marrón de un río, junto a la orilla, con el monte detrás",
		caption: "En la orilla de un río en General Güemes, Chaco, cerca de El Impenetrable",
		credit: "Foto: Tomás Tamagno (CC BY), vía iNaturalist",
		creditUrl: obs(193311815),
		height: 768,
	},
	{
		src: "/blog/la-corzuela/corzuela-caraguatas-ibera.webp",
		alt: "Una corzuela come con la cabeza baja entre caraguatás de hojas puntiagudas",
		caption: "Entre caraguatás, en el departamento Mercedes, Corrientes",
		credit: "Foto: Jan Ebr e Ivana Ebrová (CC BY), vía iNaturalist",
		creditUrl: obs(69783450),
		height: 683,
	},
	{
		src: "/blog/la-corzuela/corzuela-camara-trampa-santa-fe.webp",
		alt: "Foto nocturna en blanco y negro de una corzuela mirando de frente a una cámara trampa",
		caption: "De noche, frente a una cámara trampa en San Cristóbal, Santa Fe",
		credit: "Foto: Museo de Ciencias Naturales del Departamento San Cristóbal (CC0), vía iNaturalist",
		creditUrl: obs(57610081),
		height: 768,
	},
]

const Photo = ({ photo, priority = false }: { photo: Photo; priority?: boolean }) => (
	<Figure
		src={photo.src}
		alt={photo.alt}
		width={1024}
		height={photo.height}
		caption={photo.caption}
		credit={photo.credit}
		creditUrl={photo.creditUrl}
		priority={priority}
	/>
)

export default function LaCorzuelaPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Photo photo={HERO} priority />
			<Summary text={seo.summary} />
			<Toc items={sections} />

			<Section id="mapa" heading="Dónde viven las corzuelas">
				<p>
					Cada corzuelita marca una zona con registros confirmados; su color y su tamaño dicen cuál de las tres es. Arrastrá el globo
					para recorrerlo y pasá el mouse por una para ver el lugar. La lista completa está en{" "}
					<a href="#donde-verla" className="underline underline-offset-2">
						Dónde encontrarla hoy
					</a>
					.
				</p>
				<Globo
					pins={PINS}
					label="Globo centrado en Argentina con una corzuela dibujada en cada zona donde hay registros: parda, colorada o enana. Las flechas del teclado lo giran; los lugares están también en la tabla de Dónde encontrarla hoy."
					caption="Cada corzuela marca una zona, no un avistaje exacto"
				/>
				<ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Referencias del mapa">
					{(Object.keys(SPECIES) as Species[]).map((key) => (
						<li key={key} className="flex items-end gap-2 text-sm">
							<CorzuelaIcon color={SPECIES[key].color} size={SPECIES[key].size} />
							<span>
								<strong>{SPECIES[key].name}</strong> <span className="text-muted-foreground">({SPECIES[key].where})</span>
							</span>
						</li>
					))}
				</ul>
			</Section>

			<Section id="como-sabemos" heading="Cómo sabemos lo que sabemos">
				<p>
					Para esta parte nos guiamos por <cite>Sociedades indígenas de las Sierras Centrales. Arqueología de Córdoba y San Luis</cite>,
					de Andrés Laguens y Mirta Bonnin (Editorial de la Universidad Nacional de Córdoba). El libro arranca por los principios de
					la arqueología latinoamericana: mucho de lo que la conquista española destruyó, o nunca escribió, se recuperó después
					excavando.
				</p>
				<p>
					Fogones, puntas de piedra y huesos de lo que se comía, guardados en aleros y cuevas de las sierras, cuentan cómo vivía la
					gente hace miles de años. Entre esos huesos aparece la corzuela.
				</p>
			</Section>

			<Section id="los-sitios" heading="Los sitios">
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>El Alto 3</strong>, en la Pampa de Achala (Córdoba): la ocupación fechada más antigua de las sierras de Córdoba,
						de hace unos 11.000 a 9.800 años.
					</li>
					<li>
						<strong>Intihuasi</strong> (San Luis) y <strong>Ongamira</strong> (Córdoba): las cuevas con las que se armó la secuencia
						de la región. En sus capas más antiguas están las puntas de lanza que los arqueólogos llaman Ayampitín.
					</li>
					<li>
						<strong>Alero Deodoro Roca</strong>, en el valle de Ongamira: hace unos 3000 años, los venados y el guanaco eran las
						presas principales.
					</li>
					<li>
						<strong>Quebrada del Real 1</strong>, en las sierras de Córdoba: un alero ocupado desde hace unos 6000 años hasta hace
						unos 500.
					</li>
				</ul>
			</Section>

			<Section id="el-clima" heading="El clima de entonces">
				<p>
					Al final de la última glaciación, cuando llegaron las primeras personas, las sierras eran más frías y secas que hoy, y el
					bosque serrano estaba poco desarrollado. Ese paisaje fue cambiando a lo largo del Holoceno, y con él lo que había para cazar
					y juntar.
				</p>
			</Section>

			<Section id="guanaco-primero" heading="Guanaco primero, corzuela después">
				<p>
					En el Holoceno temprano, la carne de las sierras era sobre todo guanaco. También se cazaban presas más chicas: el venado de
					las pampas, el ñandú y roedores. Desde hace unos 6000 años, la corzuela empieza a pesar más en la dieta.
				</p>
				<p>
					No es que haya llegado tarde a la región: hay restos de corzuelas en el Pleistoceno de Argentina. Lo que cambió fue su lugar
					en la mesa.
				</p>
			</Section>

			<Section id="quien-es" heading="Quién es">
				<p>
					En Argentina hay tres corzuelas. La <strong>parda</strong>, o guazuncho, es la de este post: la más común, la que vive en el
					centro y el norte del país. La <strong>colorada</strong> es más grande y rojiza, y vive en la selva de Misiones y en las
					Yungas. La <strong>enana</strong> es la más chica, vive solo en la selva de Misiones y es la más vulnerable.
				</p>
				<p>
					La corzuela parda es un venado chico de pelaje pardo grisáceo que vive solo y se esconde en el monte. En 2022 le cambiaron
					el nombre científico: ya no es <em>Mazama gouazoubira</em> sino <em>Subulo gouazoubira</em>, porque los estudios genéticos
					mostraron que las <em>Mazama</em> no eran un solo grupo.
				</p>
				<Photo photo={MALE} />
			</Section>

			<Section id="que-come" heading="Qué come">
				<p>
					Ramonea: come hojas y brotes de arbustos y árboles, y frutos. En la Reserva Chancaní, en el Chaco árido de Córdoba, un
					estudio de la época seca encontró 33 especies de plantas en su dieta. Más de dos tercios eran leñosas, como el piquillín y
					el moradillo; los frutos eran cerca del 12 %. Come menos pasto del que tiene a mano.
				</p>
				<Photo photo={EATING} />
			</Section>

			<Section id="costumbres" heading="Costumbres curiosas">
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>Esquiva el calor.</strong> En Desaguadero (Mendoza), las cámaras trampa la registraron sobre todo de 16 a 19 y de
						8 a 9, lejos de las horas de más sol.
					</li>
					<li>
						<strong>Cuernos simples.</strong> Los machos tienen cuernos cortos y rectos, sin ramas.
					</li>
					<li>
						<strong>Crías camufladas.</strong> Como muchos venados, las crías nacen con manchas claras que las esconden entre las
						hojas.
					</li>
				</ul>
				<Photo photo={BROWSING} />
			</Section>

			<Section id="su-monte" heading="Su monte se achica">
				<p>
					La corzuela parda no está en peligro: en la categorización de 2019 de los mamíferos de Argentina figura como Preocupación
					Menor. Pero vive del monte y prefiere los bosques tupidos. Entre 1998 y 2002, Córdoba perdió por año casi el 3 % de sus
					bosques. Sin monte se queda sin comida y sin dónde esconderse.
				</p>
			</Section>

			<Section id="donde-verla" heading="Dónde encontrarla hoy">
				<p>
					La parda vive en el norte y el centro del país: del Chaco y Corrientes a Salta, y hacia el sur hasta Córdoba, San Luis y el
					este de Mendoza. En Ñacuñán, Mendoza, las cámaras trampa la registraron en el punto más al suroeste que se conoce. La
					colorada y la enana se buscan en la selva de Misiones, y la colorada también en las Yungas de Jujuy.
				</p>
				<DataTable
					caption="Lugares con registros de corzuela. Observaciones confirmadas en iNaturalist, consultadas el 8 de diciembre de 2026"
					columns={["Lugar", "Provincia", "Corzuela", "Qué hay"]}
					rows={PLACES.map((p) => [p.name, p.province, SPECIES[p.species].name.replace("Corzuela ", ""), p.what])}
				/>
				<p>Si vas a buscarla: andá temprano o al atardecer, en silencio, y nunca le des de comer.</p>
			</Section>

			<Faq items={seo.faq ?? []} />

			<Section id="mas-fotos" heading="Más fotos">
				<div className="grid gap-4 sm:grid-cols-2">
					{GALLERY.map((photo, i) => (
						// with an odd count, the last photo takes the whole row instead of sitting alone
						<div key={photo.src} className={i === GALLERY.length - 1 && GALLERY.length % 2 === 1 ? "sm:col-span-2" : undefined}>
							<Photo photo={photo} />
						</div>
					))}
				</div>
			</Section>
		</ContentShell>
	)
}

import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, Figure, Section, Summary, Toc } from "@/components/content/blocks"
import Globo from "@/components/globo/globo"
import { CUIS_EYE, CUIS_PATH, type GloboPin } from "@/components/globo/globo-model"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

const seo: ContentSeo = {
	summary:
		"El cuis es un roedor chico, redondo y sin cola, primo salvaje del cuy. En Argentina los más comunes son tres: el cuis grande, de los pastizales húmedos; el cuis chico, de la estepa y el monte seco, que hasta trepa arbustos; y el cuis de dientes amarillos, de las sierras. Ninguno de los tres está en peligro, y el grande vive hasta en plena ciudad.",
	faq: [
		{
			question: "¿Qué es un cuis?",
			answer:
				"Un roedor chico y redondo, sin cola, de la misma familia que el cuy y el carpincho. Come plantas, anda de día y vive en grupos. En Argentina hay varias especies; las más comunes son el cuis grande, el cuis chico y el cuis de dientes amarillos.",
		},
		{
			question: "¿El cuis es lo mismo que el cuy o el cobayo?",
			answer:
				"No. El cuy, o cobayo, es un animal doméstico: se domesticó en los Andes hace miles de años, a partir de cuises salvajes. Los cuises de este post son sus primos salvajes.",
		},
		{
			question: "¿Qué come el cuis?",
			answer:
				"Plantas. El cuis grande come sobre todo pasto; el cuis chico prefiere las hojas, y trepa arbustos y árboles para alcanzarlas. También comen semillas, frutos y raíces.",
		},
		{
			question: "¿El cuis está en peligro de extinción?",
			answer:
				"No. La Lista Roja de la UICN pone al cuis grande, al cuis chico y al cuis de dientes amarillos en Preocupación Menor. El cuis grande vive incluso en las reservas y los parques de la Ciudad de Buenos Aires.",
		},
		{
			question: "¿Dónde se puede ver un cuis?",
			answer:
				"El cuis grande, en las reservas de Buenos Aires, Santa Fe y Mar del Plata, y en el Iberá. El cuis chico, en Península Valdés, Punta Tombo, Lihué Calel o El Leoncito. El de dientes amarillos, en las sierras de Córdoba, San Luis y el sur de Buenos Aires. Conviene ir temprano, en silencio, y mirar los bordes de los caminos.",
		},
	],
	sources: [
		{ name: "iNaturalist: observaciones de cuis grande (Cavia aperea) en Argentina", url: "https://www.inaturalist.org/taxa/43813" },
		{ name: "iNaturalist: observaciones de cuis chico (Microcavia australis) en Argentina", url: "https://www.inaturalist.org/taxa/43804" },
		{ name: "iNaturalist: observaciones de cuis de dientes amarillos (Galea leucoblephara) en Argentina", url: "https://www.inaturalist.org/taxa/607207" },
		{ name: "Animal Diversity Web: Cavia aperea", url: "https://animaldiversity.org/accounts/Cavia_aperea/" },
		{ name: "Animal Diversity Web: Microcavia australis", url: "https://animaldiversity.org/accounts/Microcavia_australis/" },
		{ name: "Wikipedia: Southern mountain cavy (Microcavia australis)", url: "https://en.wikipedia.org/wiki/Southern_mountain_cavy" },
		{ name: "Wikipedia: Brazilian guinea pig (Cavia aperea)", url: "https://en.wikipedia.org/wiki/Brazilian_guinea_pig" },
		{ name: "Wikipedia: Lowland yellow-toothed cavy (Galea leucoblephara)", url: "https://en.wikipedia.org/wiki/Lowland_yellow-toothed_cavy" },
		{ name: "Wikipedia: Guinea pig, el origen del cuy", url: "https://en.wikipedia.org/wiki/Guinea_pig" },
		{ name: "Natural Earth: países, lagos y ríos", url: "https://www.naturalearthdata.com/" },
		{ name: "Georef (IGN y datos.gob.ar): provincias", url: "https://datosgobar.github.io/georef-ar-api/" },
		{ name: "AWS Terrain Tiles: altura y profundidad", url: "https://registry.opendata.aws/terrain-tiles/" },
	],
}

const sections = [
	{ id: "mapa", label: "Dónde viven los cuises" },
	{ id: "quien-es", label: "Quién es" },
	{ id: "el-cuy", label: "El cuis y el cuy" },
	{ id: "que-come", label: "Qué come" },
	{ id: "costumbres", label: "Costumbres curiosas" },
	{ id: "en-peligro", label: "¿Está en peligro?" },
	{ id: "donde-verlo", label: "Dónde encontrarlo hoy" },
	{ id: "mas-fotos", label: "Más fotos" },
]

// ---- the map: one little cuis per area, coloured and sized by species --------------------------------

type Species = "grande" | "chico" | "amarillos"

// each species in its own coat colour, and at its own size next to the others
const SPECIES: Record<Species, { name: string; short: string; color: string; size: number; where: string }> = {
	grande: { name: "Cuis grande", short: "Grande", color: "#4f4130", size: 1.15, where: "pastizales húmedos del este" },
	chico: { name: "Cuis chico", short: "Chico", color: "#9c9078", size: 0.9, where: "estepa y monte seco" },
	amarillos: { name: "Cuis de dientes amarillos", short: "Dientes amarillos", color: "#b07a2e", size: 0.95, where: "sierras y llanuras del centro" },
}

type Place = { species: Species; name: string; province: string; what: string; lat: number; lng: number }

// Each place is an area, not an exact sighting: iNaturalist research-grade observations (14/12/2026)
// grouped around each area, the cuis at the area's centre. In Lihué Calel both species live together,
// so their two cuises sit a little apart.
const PLACES: Place[] = [
	{ species: "grande", name: "Reservas y parques de la ciudad", province: "Ciudad de Buenos Aires", what: "Observaciones, las más numerosas del país", lat: -34.61, lng: -58.41 },
	{ species: "grande", name: "Laguna de Monte", province: "Buenos Aires", what: "Observaciones", lat: -35.46, lng: -58.82 },
	{ species: "grande", name: "Mar del Plata", province: "Buenos Aires", what: "Observaciones", lat: -37.98, lng: -57.57 },
	{ species: "grande", name: "General Pico", province: "La Pampa", what: "Observaciones", lat: -35.68, lng: -63.73 },
	{ species: "grande", name: "Santa Fe y Paraná", province: "Santa Fe y Entre Ríos", what: "Observaciones", lat: -31.65, lng: -60.71 },
	{ species: "grande", name: "Esteros del Iberá", province: "Corrientes", what: "Observaciones", lat: -28.52, lng: -57.18 },
	{ species: "grande", name: "Iguazú", province: "Misiones", what: "Observaciones", lat: -25.69, lng: -54.45 },
	{ species: "chico", name: "Península Valdés", province: "Chubut", what: "Observaciones", lat: -42.52, lng: -63.71 },
	{ species: "chico", name: "Puerto Madryn", province: "Chubut", what: "Observaciones", lat: -42.72, lng: -64.98 },
	{ species: "chico", name: "Punta Tombo", province: "Chubut", what: "Observaciones", lat: -44.04, lng: -65.22 },
	{ species: "chico", name: "San Antonio Oeste y Las Grutas", province: "Río Negro", what: "Observaciones", lat: -40.8, lng: -65.08 },
	{ species: "chico", name: "Bahía Blanca", province: "Buenos Aires", what: "Observaciones", lat: -38.72, lng: -62.27 },
	{ species: "chico", name: "Parque Nacional Lihué Calel", province: "La Pampa", what: "Observaciones", lat: -37.92, lng: -65.85 },
	{ species: "chico", name: "Reserva de Biosfera Ñacuñán", province: "Mendoza", what: "Observaciones y estudios de sus colonias", lat: -34.05, lng: -67.91 },
	{ species: "chico", name: "Parque Nacional El Leoncito", province: "San Juan", what: "Observaciones y estudios de sus colonias", lat: -31.79, lng: -69.32 },
	{ species: "chico", name: "Parque Nacional Talampaya", province: "La Rioja", what: "Observaciones", lat: -29.83, lng: -67.94 },
	{ species: "chico", name: "Cueva de las Manos", province: "Santa Cruz", what: "Observaciones", lat: -47.16, lng: -70.72 },
	{ species: "amarillos", name: "Valle de Punilla", province: "Córdoba", what: "Observaciones", lat: -30.99, lng: -64.48 },
	{ species: "amarillos", name: "Mar de Ansenuza", province: "Córdoba", what: "Observaciones", lat: -30.92, lng: -62.75 },
	{ species: "amarillos", name: "Traslasierra", province: "Córdoba", what: "Observaciones", lat: -31.67, lng: -64.79 },
	{ species: "amarillos", name: "Potrero de los Funes", province: "San Luis", what: "Observaciones", lat: -33.12, lng: -66.2 },
	{ species: "amarillos", name: "Luján de Cuyo", province: "Mendoza", what: "Observaciones", lat: -33.0, lng: -68.94 },
	{ species: "amarillos", name: "Parque Nacional Lihué Calel", province: "La Pampa", what: "Observaciones", lat: -38.12, lng: -65.38 },
	{ species: "amarillos", name: "Santa Rosa y Toay", province: "La Pampa", what: "Observaciones", lat: -36.72, lng: -64.3 },
	{ species: "amarillos", name: "Sierra de la Ventana", province: "Buenos Aires", what: "Observaciones", lat: -38.08, lng: -62.02 },
	{ species: "amarillos", name: "Tandil", province: "Buenos Aires", what: "Observaciones", lat: -37.34, lng: -59.16 },
	{ species: "amarillos", name: "Neuquén", province: "Neuquén", what: "Observaciones", lat: -38.96, lng: -68.05 },
]

const PINS: GloboPin[] = PLACES.map((p) => ({
	lat: p.lat,
	lng: p.lng,
	label: `${SPECIES[p.species].name} en ${p.name}, ${p.province}: ${p.what}`,
	color: SPECIES[p.species].color,
	size: SPECIES[p.species].size,
	icon: "cuis",
}))

function CuisIcon({ species }: { species: Species }) {
	const { color, size } = SPECIES[species]
	return (
		<svg viewBox="-12 -14 26 16" width={Math.round(30 * size)} height={Math.round(19 * size)} aria-hidden="true" className="shrink-0">
			<ellipse rx={9} ry={1.6} fill="rgba(27, 14, 10, 0.3)" />
			<path d={CUIS_PATH} fill={color} stroke="#1b0e0a" strokeWidth={1.2} strokeLinejoin="round" />
			<path d={CUIS_EYE} fill="#fbf6ea" />
		</svg>
	)
}

// ---- the photos: iNaturalist observations under Creative Commons, each credited with a link -----------

type Photo = { src: string; alt: string; caption: string; credit: string; creditUrl: string; height: number }

const obs = (id: number) => `https://www.inaturalist.org/observations/${id}`

const HERO: Photo = {
	src: "/blog/el-cuis/cuis-chico-san-antonio-rio-negro.webp",
	alt: "Primer plano de un cuis chico gris echado en el suelo de arena, con un anillo claro alrededor del ojo",
	caption: "Un cuis chico en San Antonio, Río Negro, en enero de 2020. Se ve el anillo claro alrededor del ojo",
	credit: "Foto: Nicolas Olejnik (CC BY), vía iNaturalist",
	creditUrl: obs(37757147),
	height: 768,
}

const GRANDE: Photo = {
	src: "/blog/el-cuis/cuis-grande-escobar.webp",
	alt: "Un cuis grande pardo, de perfil, parado en el pasto",
	caption: "Un cuis grande en el pasto, en Belén de Escobar, Buenos Aires",
	credit: "Foto: Naelin (CC BY), vía iNaturalist",
	creditUrl: obs(313429359),
	height: 768,
}

const AMARILLOS: Photo = {
	src: "/blog/el-cuis/cuis-dientes-amarillos-miramar.webp",
	alt: "Un cuis de dientes amarillos pardo echado en el pasto, mirando a la cámara",
	caption: "Un cuis de dientes amarillos en Miramar de Ansenuza, Córdoba",
	credit: "Foto: Johannes S. (CC BY), vía iNaturalist",
	creditUrl: obs(328512992),
	height: 683,
}

const CLIMBER: Photo = {
	src: "/blog/el-cuis/cuis-chico-parado-junto-a-un-arbusto.webp",
	alt: "Un cuis chico parado en dos patas, estirándose hacia las ramas de un arbusto verde",
	caption: "Un cuis chico parado en dos patas junto a un arbusto, en San Antonio, Río Negro",
	credit: "Foto: Facundo Chieffo (CC BY), vía iNaturalist",
	creditUrl: obs(201398339),
	height: 703,
}

const PATH: Photo = {
	src: "/blog/el-cuis/cuises-grandes-borde-del-camino.webp",
	alt: "Dos cuises grandes en el borde de un camino de tierra, junto a pastos secos",
	caption: "Dos cuises grandes en el borde de un camino, en Las Colonias, Santa Fe",
	credit: "Foto: María Zeta (CC BY), vía iNaturalist",
	creditUrl: obs(137400854),
	height: 768,
}

const GALLERY: Photo[] = [
	{
		src: "/blog/el-cuis/cuis-chico-crias-punta-tombo.webp",
		alt: "Tres crías de cuis chico apretadas entre sí bajo unas ramas secas",
		caption: "Tres crías juntas bajo las ramas, en Punta Tombo, Chubut",
		credit: "Foto: Nicolas Olejnik (CC BY), vía iNaturalist",
		creditUrl: obs(1799145),
		height: 574,
	},
	{
		src: "/blog/el-cuis/cuises-chicos-entre-piedras-santa-cruz.webp",
		alt: "Tres cuises chicos juntos entre piedras redondeadas y ramas",
		caption: "Un grupo entre las piedras, cerca del lago Buenos Aires, Santa Cruz",
		credit: "Foto: Hugo Hulsberg (CC0), vía iNaturalist",
		creditUrl: obs(62001051),
		height: 675,
	},
	{
		src: "/blog/el-cuis/cuis-chico-entrada-de-la-cueva.webp",
		alt: "Un cuis chico asomado en la entrada de su cueva, en tierra seca con ramitas",
		caption: "En la entrada de su cueva, en Collón Curá, Neuquén",
		credit: "Foto: Nicolas Olejnik (CC BY), vía iNaturalist",
		creditUrl: obs(180643123),
		height: 768,
	},
	{
		src: "/blog/el-cuis/cuis-grande-ituzaingo.webp",
		alt: "Primer plano de un cuis grande de pelaje oscuro entre el pasto",
		caption: "Un cuis grande de pelaje oscuro, en Ituzaingó, Corrientes",
		credit: "Foto: Hugo Hulsberg (CC0), vía iNaturalist",
		creditUrl: obs(103218260),
		height: 683,
	},
	{
		src: "/blog/el-cuis/cuis-dientes-amarillos-tulumba.webp",
		alt: "Un cuis de dientes amarillos entre pastos, con las orejas redondas bien visibles",
		caption: "Entre los pastos, en Tulumba, Córdoba",
		credit: "Foto: Analía Belaus (CC0), vía iNaturalist",
		creditUrl: obs(245065506),
		height: 683,
	},
	{
		src: "/blog/el-cuis/cuis-dientes-amarillos-sobre-una-piedra.webp",
		alt: "Un cuis de dientes amarillos echado sobre una piedra grande, entre pastos altos",
		caption: "Sobre una piedra, en San Alberto, Córdoba",
		credit: "Foto: Ezequiel Vera (CC BY), vía iNaturalist",
		creditUrl: obs(199396834),
		height: 768,
	},
	{
		src: "/blog/el-cuis/cuis-grande-entre-pajaros.webp",
		alt: "Un cuis grande cruza un camino de tierra entre varios pájaros negros",
		caption: "En un camino de tierra, entre pájaros, en el norte de Santa Fe",
		credit: "Foto: Eduardo Luis Beltrocco (CC BY), vía iNaturalist",
		creditUrl: obs(263235353),
		height: 768,
	},
	{
		src: "/blog/el-cuis/cuis-dientes-amarillos-san-rafael.webp",
		alt: "Primer plano de un cuis de dientes amarillos entre hojas de pasto verde",
		caption: "Entre el pasto, en San Rafael, Mendoza",
		credit: "Foto: Andrew Parker (CC BY), vía iNaturalist",
		creditUrl: obs(318148665),
		height: 701,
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

export default function ElCuisPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Photo photo={HERO} priority />
			<Summary text={seo.summary} />
			<Toc items={sections} />

			<Section id="mapa" heading="Dónde viven los cuises">
				<p>
					Cada cuisito marca una zona con registros confirmados; su color y su tamaño dicen cuál de los tres es. Arrastrá el globo para
					recorrerlo y pasá el mouse por uno para ver el lugar. La lista completa está en{" "}
					<a href="#donde-verlo" className="underline underline-offset-2">
						Dónde encontrarlo hoy
					</a>
					.
				</p>
				<Globo
					pins={PINS}
					label="Globo centrado en Argentina con un cuis dibujado en cada zona donde hay registros: cuis grande, cuis chico o cuis de dientes amarillos. Las flechas del teclado lo giran; los lugares están también en la tabla de Dónde encontrarlo hoy."
					caption="Cada cuis marca una zona, no un avistaje exacto"
				/>
				<ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Referencias del mapa">
					{(Object.keys(SPECIES) as Species[]).map((key) => (
						<li key={key} className="flex items-end gap-2 text-sm">
							<CuisIcon species={key} />
							<span>
								<strong>{SPECIES[key].name}</strong> <span className="text-muted-foreground">({SPECIES[key].where})</span>
							</span>
						</li>
					))}
				</ul>
			</Section>

			<Section id="quien-es" heading="Quién es">
				<p>
					El cuis es un roedor chico y redondo, sin cola, de orejas cortas. Es de la familia del cuy y del carpincho, y como ellos come
					solo plantas. En Argentina hay varias especies; las más comunes, y las del mapa, son tres.
				</p>
				<p>
					El <strong>cuis grande</strong> (<em>Cavia aperea</em>) es el más pesado: un adulto anda por los 600 gramos. Es pardo oscuro, y
					vive en los pastizales húmedos del este, cerca de lagunas y ríos.
				</p>
				<Photo photo={GRANDE} />
				<p>
					El <strong>cuis chico</strong> (<em>Microcavia australis</em>) pesa la mitad, unos 300 gramos. Es gris amarillento, con un anillo
					blanco alrededor del ojo, y vive en la estepa patagónica y en el monte seco del oeste, entre arbustos espinosos.
				</p>
				<p>
					El <strong>cuis de dientes amarillos</strong> (<em>Galea leucoblephara</em>) se reconoce, de cerca, por sus incisivos amarillos. Su
					nombre científico quiere decir «párpado blanco». Vive en el centro del país: en las sierras de Córdoba y San Luis, y hacia el sur
					hasta Mendoza, La Pampa, Neuquén y el sur de Buenos Aires.
				</p>
				<Photo photo={AMARILLOS} />
				<p>
					En la Puna y los Andes del norte viven otros cuises, mucho más difíciles de ver, como el cuis puneño y el cuis andino.
				</p>
			</Section>

			<Section id="el-cuy" heading="El cuis y el cuy">
				<p>
					El cuy, o cobayo, el de las mascotas, no existe en estado salvaje. Se domesticó en los Andes hace miles de años, para comer su
					carne, y su nombre viene del quechua <em>quwi</em>. Los estudios genéticos señalan como su pariente salvaje más probable a un cuis
					de los Andes, <em>Cavia tschudii</em>, que también vive en el noroeste argentino.
				</p>
				<p>El cuis grande es otro primo cercano: puede cruzarse con el cuy doméstico.</p>
			</Section>

			<Section id="que-come" heading="Qué come">
				<p>
					Plantas. El cuis grande pasta: come sobre todo pastos, y también semillas, tallos y raíces. El cuis chico prefiere las hojas, y
					para alcanzarlas trepa arbustos y hasta árboles. Le gustan las hojas del algarrobo, y en épocas duras roe la corteza de la
					jarilla.
				</p>
				<Photo photo={CLIMBER} />
			</Section>

			<Section id="costumbres" heading="Costumbres curiosas">
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>Caminitos en el pasto.</strong> El cuis grande no cava cuevas: arma una red de senderos y túneles entre el pasto tupido,
						por donde corre a esconderse.
					</li>
					<li>
						<strong>Cuevas en colonia.</strong> El cuis chico vive en grupos que comparten cuevas bajo los arbustos espinosos, y se avisan
						del peligro con llamados de alarma.
					</li>
					<li>
						<strong>Crías listas para correr.</strong> Después de casi dos meses de gestación, las crías nacen con los ojos abiertos y
						corren casi enseguida. Las del cuis grande ya comen plantas a los pocos días.
					</li>
					<li>
						<strong>De día.</strong> El cuis grande sale sobre todo temprano y al atardecer; el chico anda todo el día, salvo cuando hace
						mucho calor. Los cazan zorros, hurones, lechuzas, aves rapaces y víboras.
					</li>
				</ul>
				<Photo photo={PATH} />
			</Section>

			<Section id="en-peligro" heading="¿Está en peligro?">
				<p>
					No. La Lista Roja de la UICN pone a los tres en Preocupación Menor. El cuis grande se acomodó tan bien que vive en las reservas y
					los parques de la Ciudad de Buenos Aires, donde se junta la mayor cantidad de registros del país. Cerca de la gente, también lo
					cazan perros y gatos.
				</p>
			</Section>

			<Section id="donde-verlo" heading="Dónde encontrarlo hoy">
				<p>
					El cuis grande se busca en los pastizales húmedos del este: Buenos Aires, Santa Fe, Entre Ríos, Corrientes y Misiones. El cuis
					chico, en la estepa y el monte seco, de Santa Cruz y Chubut a San Juan y La Rioja. El de dientes amarillos, en las sierras de
					Córdoba y San Luis, en La Pampa y en el sur de Buenos Aires. En Lihué Calel, La Pampa, viven el chico y el de dientes amarillos.
				</p>
				<DataTable
					caption="Lugares con registros de cuis. Observaciones confirmadas en iNaturalist, consultadas el 14 de diciembre de 2026"
					columns={["Lugar", "Provincia", "Cuis", "Qué hay"]}
					rows={PLACES.map((p) => [p.name, p.province, SPECIES[p.species].short, p.what])}
				/>
				<p>Si vas a buscarlo: andá temprano, en silencio, mirá los bordes de los caminos y nunca le des de comer.</p>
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

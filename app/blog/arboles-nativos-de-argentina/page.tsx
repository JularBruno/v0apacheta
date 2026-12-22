import Link from "next/link"
import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, Figure, Section, Summary, Toc } from "@/components/content/blocks"
import Globo from "@/components/globo/globo"
import { SYMBOLS, type GloboPin } from "@/components/globo/globo-model"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

const seo: ContentSeo = {
	summary:
		"Argentina tiene siete grandes regiones de bosque nativo, desde la selva de Misiones hasta los bosques fríos de la cordillera. Este es un top de diez árboles, al menos uno por región: el pehuén, el alerce y el arrayán en la Patagonia; el palo rosa en Misiones; el lapacho rosado y la tipa en las yungas; el quebracho colorado en el Chaco; el caldén en La Pampa; el algarrobo dulce en el monte, y el ceibo en el delta. Cómo reconocerlos y dónde verlos, con un mapa.",
	faq: [
		{
			question: "¿Cuáles son las regiones forestales de Argentina?",
			answer:
				"Son siete: el Bosque andino patagónico, la Selva paranaense, las Yungas, el Parque chaqueño, el Espinal, el Monte y el Delta e islas del Paraná.",
		},
		{
			question: "¿Cuál es el árbol nacional de Argentina?",
			answer:
				"El quebracho colorado chaqueño es el Árbol Forestal Nacional desde 1956. La flor nacional es la del ceibo, desde un decreto de 1942.",
		},
		{
			question: "¿Cuál es el árbol que más años vive en Argentina?",
			answer:
				"De los de esta lista, el alerce: en el Parque Nacional Los Alerces hay ejemplares de más de 2.000 años. El pehuén también es longevo y puede pasar los 1.000 años.",
		},
		{
			question: "¿Por qué «llueve» debajo de las tipas?",
			answer:
				"Por la chicharrita de la espuma, un insecto que chupa la savia de la tipa y larga el agua que le sobra. Son gotitas de agua con azúcar, y no hacen daño.",
		},
		{
			question: "¿Dónde se pueden ver estos árboles?",
			answer:
				"En los parques nacionales Lanín, Los Alerces, Los Arrayanes, Iguazú, El Rey, Calilegua y Chaco, en la Reserva Provincial Parque Luro, en La Pampa, y en la Reserva de Biosfera Ñacuñán, en Mendoza. El ceibo crece a la orilla de los ríos Paraná y Uruguay, y la tipa y el lapacho están plantados en las veredas de muchas ciudades.",
		},
	],
	sources: [
		{ name: "datos.gob.ar: regiones forestales de la Argentina", url: "https://datos.gob.ar/dataset/ambiente-regiones-forestales" },
		{ name: "Greenpeace: los siete bosques de la Argentina", url: "https://www.greenpeace.org/argentina/participa/siete-bosques/" },
		{ name: "iNaturalist: observaciones de pehuén (Araucaria araucana)", url: "https://www.inaturalist.org/taxa/126404" },
		{ name: "iNaturalist: observaciones de alerce (Fitzroya cupressoides)", url: "https://www.inaturalist.org/taxa/135931" },
		{ name: "iNaturalist: observaciones de arrayán (Luma apiculata)", url: "https://www.inaturalist.org/taxa/77844" },
		{ name: "iNaturalist: observaciones de palo rosa (Aspidosperma polyneuron)", url: "https://www.inaturalist.org/taxa/189511" },
		{ name: "iNaturalist: observaciones de lapacho rosado (Handroanthus impetiginosus)", url: "https://www.inaturalist.org/taxa/281274" },
		{ name: "iNaturalist: observaciones de tipa (Tipuana tipu)", url: "https://www.inaturalist.org/taxa/121263" },
		{ name: "iNaturalist: observaciones de quebracho colorado chaqueño (Schinopsis balansae)", url: "https://www.inaturalist.org/taxa/443389" },
		{ name: "iNaturalist: observaciones de caldén (Neltuma caldenia)", url: "https://www.inaturalist.org/taxa/1493114" },
		{ name: "iNaturalist: observaciones de algarrobo dulce (Neltuma flexuosa)", url: "https://www.inaturalist.org/taxa/1493129" },
		{ name: "iNaturalist: observaciones de ceibo (Erythrina crista-galli)", url: "https://www.inaturalist.org/taxa/162718" },
		{ name: "Parques Nacionales: ficha del Parque Nacional Lanín", url: "https://www.argentina.gob.ar/parquesnacionales/regionpatagonia/parque-nacional-lanin/ficha-del-area-protegida" },
		{ name: "Parques Nacionales: se plantaron cerca de 3.000 araucarias en una zona incendiada del Lanín", url: "https://www.argentina.gob.ar/noticias/se-plantaron-cerca-de-3000-araucarias-en-una-zona-incendiada-del-parque-nacional-lanin" },
		{ name: "Universidad Nacional de Cuyo: Araucaria araucana", url: "https://bdigital.uncu.edu.ar/objetos_digitales/20034/12-araucaria-araucana-corregido.pdf" },
		{ name: "Wikipedia: Parque Nacional Los Alerces", url: "https://en.wikipedia.org/wiki/Los_Alerces_National_Park" },
		{ name: "EcuRed: Parque Nacional Los Arrayanes", url: "https://www.ecured.cu/Parque_Nacional_Los_Arrayanes" },
		{ name: "Wikipedia: Luma apiculata", url: "https://en.wikipedia.org/wiki/Luma_apiculata" },
		{ name: "IMiBio: los monumentos naturales de Misiones", url: "https://imibio.misiones.gob.ar/files/MonumentosNaturalesdeMisiones.pdf" },
		{ name: "Misiones Online: cortaron un palo rosa de más de 500 años en Andresito", url: "https://misionesonline.net/2020/05/02/cortaron-un-arbol-palo-rosa-de-mas-de-500-anos-de-antiguedad-en-la-localidad-de-andresito-misiones/" },
		{ name: "Mongabay: un palo rosa gigante en la selva misionera", url: "https://es.mongabay.com/2024/05/palo-rosa-gigante-en-profundidades-selva-misionera/" },
		{ name: "Parques Nacionales: primavera en los parques, el color de la flora nativa", url: "https://www.argentina.gob.ar/noticias/primavera-en-los-parques-el-color-de-la-flora-nativa" },
		{ name: "Ciudad de Buenos Aires: la floración de los lapachos", url: "https://buenosaires.gob.ar/gcaba_historico/noticias/floracion-de-lapachos-0" },
		{ name: "Parques Nacionales: ficha del Parque Nacional Calilegua", url: "https://www.argentina.gob.ar/parquesnacionales/region-noroeste/parque-nacional-calilegua/ficha-del-area-protegida" },
		{ name: "Ciudad de Buenos Aires: la tipa", url: "https://buenosaires.gob.ar/gcaba_historico/noticias/tipuana-tipu" },
		{ name: "Perfil: qué es la lluvia finita de las tipas", url: "https://www.perfil.com/sociedad/el-secreto-detras-del-llanto-de-las-tipas-en-buenos-aires-que-es-realmente-esa-lluvia-finita-aM6W14i3bPLh" },
		{ name: "La Nación: lloran las tipas en Buenos Aires", url: "https://www.lanacion.com.ar/revista-jardin/lloran-las-tipas-en-buenos-aires-y-a-veces-tambien-se-van-por-las-ramas-nid25112021/" },
		{ name: "CONICET: el quebracho colorado, el árbol forestal argentino", url: "https://www.conicet.gov.ar/quebracho-colorado-el-arbol-forestal-argentino-que-era-desconocido-para-la-ciencia/" },
		{ name: "Billiken: el quebracho colorado chaqueño, árbol forestal nacional", url: "https://billiken.lat/interesante/sabias-que-el-quebracho-colorado-chaqueno-es-el-arbol-forestal-nacional-argentino/" },
		{ name: "Wikipedia: Schinopsis balansae", url: "https://en.wikipedia.org/wiki/Schinopsis_balansae" },
		{ name: "Parques Nacionales: Parque Nacional Chaco", url: "https://www.argentina.gob.ar/node/149831" },
		{ name: "Revista Geográfica de América Central: el bosque de caldén en Parque Luro", url: "https://www.redalyc.org/journal/4517/451755940007/451755940007.pdf" },
		{ name: "Gobierno de Mendoza: Ñacuñán, orgullo de compartir", url: "https://www.mendoza.gov.ar/prensa/nacunan-orgullo-de-compartir/" },
		{ name: "Los Andes: a 65 años de la creación de Ñacuñán", url: "https://www.losandes.com.ar/sociedad/a-65-anos-la-creacion-nacunan-el-monte-que-enseno-mendoza-proteger-su-naturaleza-n5999139" },
		{ name: "Argentina.gob.ar: el ceibo, flor nacional", url: "https://www.argentina.gob.ar/pais/ceibo" },
		{ name: "La Nación: Día de la Flor Nacional, cuál es y cómo se eligió", url: "https://www.lanacion.com.ar/sociedad/dia-de-la-flor-nacional-en-la-argentina-cual-es-y-como-se-eligio-nid22112024/" },
	],
}

const sections = [
	{ id: "siete-bosques", label: "Los siete bosques del país" },
	{ id: "pehuen", label: "10. Pehuén" },
	{ id: "alerce", label: "9. Alerce" },
	{ id: "arrayan", label: "8. Arrayán" },
	{ id: "palo-rosa", label: "7. Palo rosa" },
	{ id: "lapacho-rosado", label: "6. Lapacho rosado" },
	{ id: "tipa", label: "5. Tipa" },
	{ id: "quebracho-colorado", label: "4. Quebracho colorado chaqueño" },
	{ id: "calden", label: "3. Caldén" },
	{ id: "algarrobo-dulce", label: "2. Algarrobo dulce" },
	{ id: "ceibo", label: "1. Ceibo" },
	{ id: "donde-verlos", label: "Dónde verlos" },
]

// ---- the map: one tree per pin, numbered as in the list, colored by forest region ----

type Region = "patagonia" | "paranaense" | "yungas" | "chaco" | "espinal" | "monte" | "delta"

const REGIONS: Record<Region, { name: string; color: string }> = {
	patagonia: { name: "Bosque andino patagónico", color: "#2f6f86" },
	paranaense: { name: "Selva paranaense", color: "#4d6b26" },
	yungas: { name: "Yungas", color: "#6d3f6b" },
	chaco: { name: "Parque chaqueño", color: "#a3542c" },
	espinal: { name: "Espinal", color: "#b8862b" },
	monte: { name: "Monte", color: "#2a201b" },
	delta: { name: "Delta e islas del Paraná", color: "#b3263a" },
}

type Tree = { name: string; region: Region; where: string; look: string; lat: number; lng: number }

const TREES: Tree[] = [
	{ name: "Pehuén", region: "patagonia", where: "Norte del Parque Nacional Lanín, Neuquén", look: "Copa de paraguas y hojas duras y punzantes", lat: -39.25, lng: -71.2 },
	{ name: "Alerce", region: "patagonia", where: "Parque Nacional Los Alerces, Chubut", look: "Tronco enorme, de corteza en tiras largas", lat: -42.62, lng: -71.9 },
	{ name: "Arrayán", region: "patagonia", where: "Parque Nacional Los Arrayanes, Neuquén", look: "Tronco liso color canela, con manchas claras", lat: -40.83, lng: -71.63 },
	{ name: "Palo rosa", region: "paranaense", where: "Parque Nacional Iguazú y el norte de Misiones", look: "Altísimo, de tronco claro y recto", lat: -25.68, lng: -54.44 },
	{ name: "Lapacho rosado", region: "yungas", where: "Parque Nacional El Rey, Salta, y Calilegua, Jujuy", look: "Flores rosadas a fin del invierno, sin hojas", lat: -24.72, lng: -64.63 },
	{ name: "Tipa", region: "yungas", where: "Parque Nacional Calilegua, Jujuy, y las veredas de muchas ciudades", look: "Copa ancha y flores amarillas en primavera", lat: -23.72, lng: -64.85 },
	{ name: "Quebracho colorado chaqueño", region: "chaco", where: "Parque Nacional Chaco", look: "Copa alta y abierta, de madera rojiza", lat: -26.8, lng: -59.6 },
	{ name: "Caldén", region: "espinal", where: "Reserva Provincial Parque Luro, La Pampa", look: "Copa redonda y ancha, como un paraguas", lat: -36.92, lng: -64.27 },
	{ name: "Algarrobo dulce", region: "monte", where: "Reserva de Biosfera Ñacuñán, Mendoza", look: "Ramas espinosas y vainas dulces", lat: -34.05, lng: -67.91 },
	{ name: "Ceibo", region: "delta", where: "Delta del Paraná, en Entre Ríos", look: "Flores rojas en primavera y verano", lat: -33.6, lng: -58.85 },
]

// a countdown: the first tree on the page is number 10 and the last one is number 1
const NUMBERED = TREES.map((t, i) => ({ ...t, n: TREES.length - i }))

const PINS: GloboPin[] = NUMBERED.map((t) => ({
	lat: t.lat,
	lng: t.lng,
	label: `${t.n}. ${t.name} (${REGIONS[t.region].name}): ${t.where}.`,
	color: REGIONS[t.region].color,
	icon: "tree",
	mark: String(t.n),
}))

function LegendTree({ color }: { color: string }) {
	return (
		<svg viewBox="-15 -15 30 30" width={24} height={24} aria-hidden="true" className="shrink-0">
			<path d={SYMBOLS.tree.d} fill={color} stroke="#1b0e0a" strokeWidth={1.2} strokeLinejoin="round" />
		</svg>
	)
}

// ---- the photos: iNaturalist observations in Argentina under Creative Commons, each credited with a link ----

type Photo = { file: string; alt: string; caption: string; credit: string; obs: number; width?: number; height: number }

const IMG = "/blog/arboles-nativos-de-argentina"

const PHOTOS = {
	pehuen: {
		file: "pehuen-norquin",
		alt: "Varios pehuenes altos, de tronco recto y copa en forma de paraguas, sobre un suelo de rocas claras, con montañas al fondo",
		caption: "Pehuenes en el departamento Ñorquín, en el norte de Neuquén",
		credit: "Foto: Nelson Atencio (CC BY), vía iNaturalist",
		obs: 37681453,
		height: 768,
	},
	pehuenHojas: {
		file: "pehuen-hojas",
		alt: "Ramas de pehuén vistas desde abajo, cubiertas de hojas verdes, duras y puntiagudas, superpuestas como escamas",
		caption: "Las hojas duras y puntiagudas del pehuén, en el departamento Picunches, Neuquén",
		credit: "Foto: Morten Ross (CC BY), vía iNaturalist",
		obs: 332996563,
		height: 682,
	},
	pehuenPinones: {
		file: "pehuen-pina",
		alt: "Un plantín de pehuén, una rosetita de hojas verdes y punzantes, entre piñones caídos y un cono alargado marrón, sobre suelo volcánico",
		caption: "Un pehuén recién nacido entre piñones caídos, cerca del volcán Batea Mahuida, Neuquén",
		credit: "Foto: Lauu (CC BY), vía iNaturalist",
		obs: 106442808,
		height: 678,
	},
	alerce: {
		file: "alerce-los-alerces",
		alt: "El tronco enorme de un alerce visto desde abajo, con la corteza en tiras largas y ramas cubiertas de plantas",
		caption: "Un alerce en el Parque Nacional Los Alerces, Chubut",
		credit: "Foto: Hugo Hulsberg (CC0), vía iNaturalist",
		obs: 110431147,
		width: 768,
		height: 960,
	},
	arrayanes: {
		file: "arrayanes-quetrihue",
		alt: "Troncos lisos y retorcidos de color naranja rojizo, con manchas claras, en un bosque de arrayanes",
		caption: "El bosque de arrayanes de la península de Quetrihué, en Neuquén",
		credit: "Foto: Romi Galeota Lencina (CC BY), vía iNaturalist",
		obs: 17603084,
		width: 720,
		height: 426,
	},
	paloRosa: {
		file: "palo-rosa-misiones",
		alt: "Un palo rosa altísimo visto desde abajo, con el tronco claro y la copa en grupos de hojas contra el cielo azul",
		caption: "Un palo rosa en Misiones",
		credit: "Foto: karuquebec (CC0), vía iNaturalist",
		obs: 23068450,
		width: 768,
		height: 960,
	},
	lapacho: {
		file: "lapacho-rosado-jujuy",
		alt: "Un lapacho rosado cubierto de flores rosadas y casi sin hojas, contra el cielo azul",
		caption: "Un lapacho rosado en flor en agosto, en Santa Bárbara, Jujuy",
		credit: "Foto: Hugo Hulsberg (CC0), vía iNaturalist",
		obs: 105207607,
		height: 768,
	},
	tipa: {
		file: "tipa-la-caldera",
		alt: "Varias tipas grandes, de copa ancha y aplanada, a la orilla de un río seco, con el cerro verde detrás",
		caption: "Tipas en La Caldera, Salta",
		credit: "Foto: Fede y Vani (CC0), vía iNaturalist",
		obs: 99265398,
		height: 484,
	},
	quebracho: {
		file: "quebracho-colorado-vera",
		alt: "Un quebracho colorado de copa ancha al costado de un camino de tierra, entre pastos y monte bajo",
		caption: "Un quebracho colorado chaqueño junto a un camino rural del departamento Vera, en el norte de Santa Fe",
		credit: "Foto: María Zeta (CC BY), vía iNaturalist",
		obs: 133205760,
		height: 768,
	},
	calden: {
		file: "calden-la-pampa",
		alt: "Un caldén solo, de copa redonda y tronco corto, en medio de un campo de pasto amarillo",
		caption: "Un caldén en el departamento Caleu Caleu, La Pampa",
		credit: "Foto: Tiziano Luka Pesci Rubilar (CC BY), vía iNaturalist",
		obs: 106322605,
		height: 768,
	},
	algarrobo: {
		file: "algarrobo-dulce-monte",
		alt: "Un algarrobo dulce sin hojas sobre suelo de arena, rodeado de arbustos bajos amarillentos",
		caption: "Un algarrobo dulce en invierno, sin hojas, en el departamento Santa Rosa, Mendoza",
		credit: "Foto: Guillermo Debandi (CC BY), vía iNaturalist",
		obs: 236070679,
		height: 768,
	},
	ceibo: {
		file: "ceibo-entre-rios",
		alt: "Ramas de ceibo con hojas verdes y racimos de flores rojas",
		caption: "Flores de ceibo en Ceibas, Entre Ríos",
		credit: "Foto: RAP (CC BY), vía iNaturalist",
		obs: 44183832,
		width: 900,
		height: 600,
	},
} satisfies Record<string, Photo>

const Photo = ({ photo, priority = false }: { photo: Photo; priority?: boolean }) => (
	<Figure
		src={`${IMG}/${photo.file}.webp`}
		alt={photo.alt}
		width={photo.width ?? 1024}
		height={photo.height}
		caption={photo.caption}
		credit={photo.credit}
		creditUrl={`https://www.inaturalist.org/observations/${photo.obs}`}
		priority={priority}
	/>
)

export default function ArbolesNativosDeArgentinaPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Photo photo={PHOTOS.pehuen} priority />
			<Summary text={seo.summary} />
			<Toc items={sections} numbered={false} />

			<Section id="siete-bosques" heading="Los siete bosques del país">
				<p>
					Hacer un top de árboles de un país tan largo es difícil: no tiene nada que ver un bosque de la cordillera, frío y lluvioso, con la
					selva de Misiones o con el monte seco de Mendoza. Por eso lo armamos con el mapa de los bosques nativos. Argentina tiene siete
					regiones forestales: el <strong>Bosque andino patagónico</strong>, la <strong>Selva paranaense</strong>, las{" "}
					<strong>Yungas</strong>, el <strong>Parque chaqueño</strong>, el <strong>Espinal</strong>, el <strong>Monte</strong> y el{" "}
					<strong>Delta e islas del Paraná</strong>.
				</p>
				<p>
					Elegimos diez árboles, al menos uno por región, y los ubicamos donde se los puede ver. Van en cuenta regresiva, del 10 al 1.
					El color dice la región y el número, el puesto en el top. Pasá el mouse por uno para ver cuál es.
				</p>
				<Globo
					pins={PINS}
					label="Globo centrado en Argentina con un árbol numerado por cada especie de la lista, de un color por región forestal: azul para el Bosque andino patagónico, verde para la Selva paranaense, violeta para las Yungas, óxido para el Parque chaqueño, ocre para el Espinal, marrón oscuro para el Monte y rojo para el Delta e islas del Paraná. Las flechas del teclado lo giran; la lista completa está al final del post."
					caption="Cada árbol marca un lugar donde se lo puede ver"
				/>
				<ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Referencias del mapa">
					{(Object.keys(REGIONS) as Region[]).map((key) => (
						<li key={key} className="flex items-center gap-2 text-sm">
							<LegendTree color={REGIONS[key].color} />
							<span>{REGIONS[key].name}</span>
						</li>
					))}
				</ul>
			</Section>

			<Section id="pehuen" heading="10. Pehuén: el árbol de los piñones">
				<p>
					El <strong>pehuén</strong> o araucaria (<em>Araucaria araucana</em>) es el árbol más reconocible de la Patagonia: tronco recto,
					ramas que salen en ronda y una copa en forma de paraguas. Sus hojas son duras, gruesas y terminan en punta, así que mejor no
					tocarlas. Solo crece en el noroeste de la Patagonia y en Chile: en Neuquén, en la cordillera del centro y del norte, entre los
					900 y los 1.800 metros de altura.
				</p>
				<Photo photo={PHOTOS.pehuenHojas} />
				<p>
					Crece muy despacio y puede pasar los 1.000 años. Su semilla es el piñón, que fue un alimento central para los pehuenches, «la
					gente del pehuén»: lo comían hervido o tostado, y también hacían harina para pan.
				</p>
				<Photo photo={PHOTOS.pehuenPinones} />
				<p>
					Hoy la Lista Roja de la UICN lo clasifica en
					peligro de extinción. En el norte del Parque Nacional Lanín, alrededor de los lagos Ñorquinco, Ruca Choroy y Quillén, hay
					bosques de pehuén, y las comunidades mapuches de la zona trabajan con el parque para volver a plantar los que se quemaron en un
					incendio de 2013.
				</p>
			</Section>

			<Section id="alerce" heading="9. Alerce: el abuelo del bosque">
				<p>
					El <strong>alerce</strong> (<em>Fitzroya cupressoides</em>) es un gigante de los bosques húmedos de la cordillera, con un tronco
					enorme y una corteza que se desprende en tiras largas. Es uno de los árboles que más años viven en el mundo: en Argentina hay
					ejemplares de más de 2.000 años.
				</p>
				<Photo photo={PHOTOS.alerce} />
				<p>
					Para protegerlo se creó en 1937 el Parque Nacional Los Alerces, en Chubut. Ahí está el Alerzal Milenario, un bosque de alerces
					en la costa del lago Menéndez.
				</p>
			</Section>

			<Section id="arrayan" heading="8. Arrayán: el del tronco color canela">
				<p>
					El <strong>arrayán</strong> (<em>Luma apiculata</em>) se reconoce al toque: su tronco es liso, de color naranja rojizo, y la
					corteza se le va pelando y deja manchas blancuzcas. El nombre de la península de Quetrihué
					viene del mapuche: «quetri» es el nombre de este árbol de corteza roja.
				</p>
				<Photo photo={PHOTOS.arrayanes} />
				<p>
					En la punta de esa península, cerca de Villa La Angostura, hay un bosque de arrayanes. En 1971
					una ley lo separó del Parque Nacional Nahuel Huapi y lo hizo parque propio: el Parque Nacional Los Arrayanes. Ahí hay arrayanes
					de más de 650 años y más de 15 metros de alto.
				</p>
			</Section>

			<Section id="palo-rosa" heading="7. Palo rosa: el gigante de la selva">
				<p>
					En la selva de Misiones, el <strong>palo rosa</strong> (<em>Aspidosperma polyneuron</em>) es de los árboles más altos: su copa
					sobresale por encima del resto del bosque. Es primo del quebracho blanco del monte cordobés: los dos son del mismo género,{" "}
					<em>Aspidosperma</em>.
				</p>
				<Photo photo={PHOTOS.paloRosa} />
				<p>
					Por su madera fue muy talado. Hoy, junto con el pino Paraná, es monumento natural de la provincia de Misiones, y cortarlo está
					prohibido. Igual sigue pasando: en 2020 cortaron en Andresito un palo rosa de más de 500 años. Donde mejor se lo ve es en la
					selva protegida, como la del Parque Nacional Iguazú.
				</p>
			</Section>

			<Section id="lapacho-rosado" heading="6. Lapacho rosado: el que florece sin hojas">
				<p>
					El <strong>lapacho rosado</strong> (<em>Handroanthus impetiginosus</em>) es el lapacho más difundido del país. Su truco: a fin
					del invierno, antes de que le salgan las hojas nuevas, se cubre entero de flores rosadas. Por eso se lo
					ve de lejos.
				</p>
				<Photo photo={PHOTOS.lapacho} />
				<p>
					Para verlo en su lugar, andá a las yungas: a los parques nacionales El Rey, en Salta, y Calilegua, en Jujuy. Y como es tan lindo,
					también está plantado en plazas y veredas de muchas ciudades, como Buenos Aires.
				</p>
			</Section>

			<Section id="tipa" heading="5. Tipa: la que «llueve» en diciembre">
				<p>
					La <strong>tipa</strong> (<em>Tipuana tipu</em>) es nativa de las yungas de Tucumán, Salta y Jujuy, pero seguro la viste en la
					ciudad: es muy común en las veredas de Buenos Aires y de otras ciudades. Tiene copa ancha y, en primavera y verano, flores amarillo anaranjado
					que tiñen el piso.
				</p>
				<Photo photo={PHOTOS.tipa} />
				<p>
					Si en diciembre te cayeron gotitas debajo de una tipa sin que estuviera lloviendo, no es la tipa: es la chicharrita de la espuma
					(<em>Cephisus siccifolius</em>), un insecto que chupa la savia del árbol y larga el agua que le sobra. Son gotitas de agua con
					azúcar y no hacen ningún daño.
				</p>
			</Section>

			<Section id="quebracho-colorado" heading="4. Quebracho colorado chaqueño: el árbol forestal nacional">
				<p>
					El <strong>quebracho colorado chaqueño</strong> (<em>Schinopsis balansae</em>) es el Árbol Forestal Nacional desde un decreto
					de 1956. Su madera es durísima y rojiza, y de ella se saca el tanino, que se usa para curtir cueros. Por eso se taló tanto en el
					Chaco y en el norte de Santa Fe.
				</p>
				<Photo photo={PHOTOS.quebracho} />
				<p>
					No es pariente del quebracho blanco: el colorado es de la familia del molle y del aguaribay. Hoy figura en la Lista Roja de la
					UICN como especie amenazada. Para conservar lo que quedaba de sus bosques se creó en 1954 el Parque Nacional Chaco, donde todavía
					es uno de los árboles principales.
				</p>
			</Section>

			<Section id="calden" heading="3. Caldén: el árbol de La Pampa">
				<p>
					El <strong>caldén</strong> (<em>Neltuma caldenia</em>) es pariente de los algarrobos y tiene una copa redonda y ancha, como un
					paraguas, que da mucha sombra en el campo. El bosque de caldén, el caldenal, solo existe en Argentina, y la mayor parte está en
					La Pampa, en la región del Espinal.
				</p>
				<Photo photo={PHOTOS.calden} />
				<p>
					Para conservarlo, en 1996 se creó la Reserva Provincial Parque Luro, en el centro-este de la provincia: tiene 7.608 hectáreas y está prohibido
					talar o sacar madera adentro.
				</p>
			</Section>

			<Section id="algarrobo-dulce" heading="2. Algarrobo dulce: el árbol del monte">
				<p>
					El <strong>algarrobo dulce</strong> (<em>Neltuma flexuosa</em>) es el árbol de las tierras secas al este de la cordillera, por
					ejemplo en Mendoza y San Juan. Como sus primos, el algarrobo blanco y el negro, da vainas dulces, y en invierno pierde las hojas.
				</p>
				<Photo photo={PHOTOS.algarrobo} />
				<p>
					En Mendoza, la Reserva de Ñacuñán protege un bosque de algarrobo dulce. Se creó como reserva forestal en 1961, y en 1986 la
					UNESCO la sumó a su red de reservas de biosfera. Si te interesan los algarrobos, en el{" "}
					<Link href="/blog/arboles-nativos-del-monte-cordobes">top de árboles del monte cordobés</Link> te contamos cómo se hace el
					patay con harina de algarroba.
				</p>
			</Section>

			<Section id="ceibo" heading="1. Ceibo: la flor nacional">
				<p>
					El <strong>ceibo</strong> (<em>Erythrina crista-galli</em>) crece a la orilla de los ríos Paraná y Uruguay, en Entre Ríos, Santa
					Fe y el noreste de Buenos Aires, y en las islas del delta. En primavera y verano se llena de flores rojas.
				</p>
				<Photo photo={PHOTOS.ceibo} />
				<p>
					Su flor es la flor nacional desde un decreto del 22 de diciembre de 1942. Primero se había elegido la magnolia, pero se descartó
					porque no es nativa. Y el 22 de noviembre es el Día de la Flor Nacional.
				</p>
			</Section>

			<Section id="donde-verlos" heading="Dónde verlos">
				<p>
					Casi todos tienen un parque nacional o una reserva que los protege. Acá va la lista con el lugar de cada uno, para cuando salgas
					de viaje.
				</p>
				<DataTable
					caption="Dónde ver cada árbol del top, con el número del mapa"
					columns={["#", "Árbol", "Región", "Cómo reconocerlo", "Dónde verlo"]}
					rows={NUMBERED.map((t) => [String(t.n), t.name, REGIONS[t.region].name, t.look, t.where])}
				/>
				<p>
					Si vas a buscarlos: mirá, sacá fotos y no cortes ramas. Y si subís tu foto a iNaturalist, sumás un registro más para el mapa de
					todos.
				</p>
			</Section>

			<Faq items={seo.faq ?? []} />
		</ContentShell>
	)
}

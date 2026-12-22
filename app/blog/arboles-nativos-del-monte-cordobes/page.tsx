import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, Figure, Section, Summary, Toc } from "@/components/content/blocks"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

const seo: ContentSeo = {
	summary:
		"El monte cordobés es el bosque seco del pie de las sierras, de los valles y del oeste, hacia Traslasierra. Estos son ocho de sus árboles nativos: los algarrobos blanco y negro, que dan la algarroba; el quebracho blanco, de madera durísima; el mistol, de frutos dulces; la brea, de tronco verde; el aguaribay, el de la pimienta rosa; la tusca, de pompones perfumados, y el sauce criollo, el único sauce nativo del país. Cómo reconocerlos, para qué se usan y dónde verlos.",
	faq: [
		{
			question: "¿Qué árboles nativos crecen en el monte de Córdoba?",
			answer:
				"Al pie de las sierras, en los valles y en el oeste crecen, entre otros, el algarrobo blanco, el algarrobo negro, el quebracho blanco, el mistol, la brea, el aguaribay, la tusca y, a la orilla de los ríos, el sauce criollo.",
		},
		{
			question: "¿En qué se diferencian el algarrobo blanco y el negro?",
			answer:
				"El blanco suele ser más grande y su vaina es de color amarillo paja. El negro suele ser más chico y su vaina es más corta, con manchas violáceas oscuras. Se cruzan con facilidad, así que a veces cuesta distinguirlos.",
		},
		{
			question: "¿Qué es el patay?",
			answer:
				"Un pan sin levadura hecho con harina de algarroba y agua, que se tuesta al rescoldo. Lo comían los comechingones y los sanavirones, entre otros pueblos, y todavía se hace.",
		},
		{
			question: "¿La pimienta rosa es pimienta?",
			answer:
				"No. Es el fruto del aguaribay, un árbol de la familia del mango y del pistacho. No es pariente de la pimienta negra.",
		},
		{
			question: "¿Dónde se puede ver el monte nativo del oeste de Córdoba?",
			answer:
				"En la Reserva Natural Chancaní, en el departamento Pocho, y en el Parque Nacional Traslasierra, en los departamentos Minas y Pocho. En la ciudad de Córdoba, en la Reserva Natural Urbana San Martín hay registros de mistol y de tusca.",
		},
	],
	sources: [
		{ name: "iNaturalist: observaciones de algarrobo blanco (Neltuma alba)", url: "https://www.inaturalist.org/taxa/1493104" },
		{ name: "iNaturalist: observaciones de algarrobo negro (Neltuma nigra)", url: "https://www.inaturalist.org/taxa/1493150" },
		{ name: "iNaturalist: observaciones de quebracho blanco (Aspidosperma quebracho-blanco)", url: "https://www.inaturalist.org/taxa/424095" },
		{ name: "iNaturalist: observaciones de mistol (Sarcomphalus mistol)", url: "https://www.inaturalist.org/taxa/1127919" },
		{ name: "iNaturalist: observaciones de brea (Parkinsonia praecox)", url: "https://www.inaturalist.org/taxa/209956" },
		{ name: "iNaturalist: observaciones de aguaribay (Schinus areira)", url: "https://www.inaturalist.org/taxa/486531" },
		{ name: "iNaturalist: observaciones de tusca (Vachellia aroma)", url: "https://www.inaturalist.org/taxa/871366" },
		{ name: "iNaturalist: observaciones de sauce criollo (Salix humboldtiana)", url: "https://www.inaturalist.org/taxa/209991" },
		{ name: "Wikipedia: Neltuma alba", url: "https://en.wikipedia.org/wiki/Neltuma_alba" },
		{ name: "Multequina (CONICET Mendoza): el algarrobo blanco", url: "https://www.mendoza.conicet.gov.ar/portal/multequina/indice/pdf/09/9_5.pdf" },
		{ name: "EcuRed: algarrobo negro", url: "https://www.ecured.cu/Algarrobo_negro" },
		{ name: "Ministerio de Agricultura: la harina de algarroba", url: "https://www.argentina.gob.ar/sites/default/files/triptico_algarroba_2.pdf" },
		{ name: "Bichos de Campo: cómo se elabora el patay", url: "https://bichosdecampo.com/como-se-elabora-el-patay-miguel-reinoso-y-su-familia-producen-ese-pan-de-harina-de-algarroba-en-aimogasta-y-buscan-que-prenda-en-las-nuevas-generaciones/" },
		{ name: "Wikipedia: Aspidosperma quebracho-blanco", url: "https://en.wikipedia.org/wiki/Aspidosperma_quebracho-blanco" },
		{ name: "Revisión sobre los usos medicinales del quebracho blanco (PMC)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5258420/" },
		{ name: "Wikipedia: Sarcomphalus mistol", url: "https://en.wikipedia.org/wiki/Sarcomphalus_mistol" },
		{ name: "Río Negro: el árbol que produce la goma brea", url: "https://www.rionegro.com.ar/en-casa/plantas-autoctonas-el-arbol-que-produce-la-goma-brea-2271404/" },
		{ name: "Centro Cultural de la Ciencia: los árboles del Parque de las Ciencias (aguaribay)", url: "https://www.argentina.gob.ar/centro-cultural-de-la-ciencia/arboles-y-juegos-del-parque-de-las-ciencias/arboles" },
		{ name: "Revisión sobre el género Schinus (Redalyc)", url: "https://www.redalyc.org/pdf/461/46125176007.pdf" },
		{ name: "Tiempo de San Juan: la tusca y sus usos populares", url: "https://www.tiempodesanjuan.com/san-juan/la-planta-magica-sanjuanina-que-dicen-que-baja-la-presion-y-es-cicatrizante-n416849" },
		{ name: "INTA Bariloche: el sauce criollo", url: "https://repositorio.inta.gob.ar/xmlui/bitstream/handle/20.500.12123/9721/INTA_CRPatagoniaNorte_EEABariloche_Martinez_A_Sauce_Criollo_Humboldtiana.pdf" },
		{ name: "Gobierno de Córdoba: Decreto 6573/1986, Reserva Chancaní", url: "https://www.cba.gov.ar/wp-content/4p96humuzp/2017/04/Chancan%c3%ad-Decreto-6573.pdf" },
		{ name: "Gobierno de Córdoba: áreas protegidas de la provincia", url: "https://www.cba.gov.ar/wp-content/4p96humuzp/2012/06/AreasProtegidas.pdf" },
		{ name: "Boletín Oficial: Ley 27.435, Parque Nacional Traslasierra", url: "https://www.boletinoficial.gob.ar/detalleAviso/primera/181842/20180418" },
		{ name: "Parques Nacionales: ficha del Parque Nacional Traslasierra", url: "https://argentina.gob.ar/sites/default/files/2019/06/ficha_-_pn_traslasierra.pdf" },
	],
}

const sections = [
	{ id: "el-monte", label: "El monte cordobés" },
	{ id: "algarrobo-blanco", label: "Algarrobo blanco" },
	{ id: "algarrobo-negro", label: "Algarrobo negro" },
	{ id: "quebracho-blanco", label: "Quebracho blanco" },
	{ id: "mistol", label: "Mistol" },
	{ id: "brea", label: "Brea" },
	{ id: "aguaribay", label: "Aguaribay" },
	{ id: "tusca", label: "Tusca" },
	{ id: "sauce-criollo", label: "Sauce criollo" },
	{ id: "donde-verlos", label: "Dónde verlos" },
]

// ---- the photos: iNaturalist observations in Córdoba under Creative Commons, each credited with a link ----

type Photo = { file: string; alt: string; caption: string; credit: string; obs: number; width?: number; height: number }

const IMG = "/blog/arboles-nativos-del-monte-cordobes"

const PHOTOS = {
	hero: {
		file: "quebracho-blanco-rio-seco",
		alt: "Un quebracho blanco solo en el campo, con la copa abierta contra el cielo azul y un alambrado detrás",
		caption: "Un quebracho blanco en el campo, en el departamento Río Seco, al norte de Córdoba",
		credit: "Foto: Nicolas Olejnik (CC BY), vía iNaturalist",
		obs: 228493287,
		height: 768,
	},
	algarroboBlanco: {
		file: "algarrobo-blanco-en-flor",
		alt: "Rama de algarrobo blanco con hojas finas y espigas de flores amarillas colgando, en un bosque abierto",
		caption: "Un algarrobo blanco en flor, en el departamento Unión, Córdoba",
		credit: "Foto: Rebeca Quetglas (CC0), vía iNaturalist",
		obs: 208682440,
		width: 825,
		height: 619,
	},
	algarrobas: {
		file: "algarrobas-en-el-suelo",
		alt: "Vainas curvas de algarroba, de color amarillo paja, caídas sobre hojas secas y pasto",
		caption: "Algarrobas caídas debajo de un algarrobo blanco, en el departamento San Justo, Córdoba",
		credit: "Foto: María Regina Silva (CC BY), vía iNaturalist",
		obs: 152996062,
		height: 768,
	},
	algarroboNegro: {
		file: "algarrobo-negro",
		alt: "Un algarrobo negro de tronco torcido y copa ancha, sobre un suelo seco con pastos",
		caption: "Un algarrobo negro de tronco torcido, en Córdoba",
		credit: "Foto: florsoteras (CC BY), vía iNaturalist",
		obs: 97433064,
		height: 768,
	},
	quebrachoCorteza: {
		file: "quebracho-blanco-corteza",
		alt: "Tronco de quebracho blanco con la corteza gruesa partida en placas, entre arbustos",
		caption: "La corteza gruesa y partida en placas de un quebracho blanco, en Pocho, Córdoba",
		credit: "Foto: Diego Carús (CC0), vía iNaturalist",
		obs: 22889949,
		height: 768,
	},
	mistol: {
		file: "mistol-frutos",
		alt: "Rama de mistol con hojas verdes y varios frutos redondos de color rojizo",
		caption: "Frutos de mistol en la rama, en Córdoba",
		credit: "Foto: Tomás Carranza Perales (CC BY), vía iNaturalist",
		obs: 106645329,
		height: 768,
	},
	breaTronco: {
		file: "brea-tronco-verde",
		alt: "Troncos lisos de color verde grisáceo de una brea, que se abren en varias ramas",
		caption: "El tronco verde de una brea, en Pocho, Córdoba",
		credit: "Foto: Facundo Chieffo (CC BY), vía iNaturalist",
		obs: 103993996,
		height: 768,
	},
	breaFlor: {
		file: "brea-en-flor",
		alt: "Ramas de brea cubiertas de flores amarillas contra el cielo",
		caption: "Una brea en flor, en el departamento Ischilín, Córdoba",
		credit: "Foto: Tristan Jobin (CC BY), vía iNaturalist",
		obs: 144636448,
		height: 683,
	},
	aguaribay: {
		file: "aguaribay-pimienta-rosa",
		alt: "Ramas colgantes de aguaribay con hojas finas y racimos de frutos rojos",
		caption: "Frutos de aguaribay, la pimienta rosa, en San Javier, Traslasierra",
		credit: "Foto: pedrogarabaya (CC BY), vía iNaturalist",
		obs: 260623565,
		height: 683,
	},
	tusca: {
		file: "tusca-flor",
		alt: "Una flor de tusca, un pompón amarillo, delante de hojas finas como plumas",
		caption: "Una flor de tusca, en el departamento Colón, Córdoba",
		credit: "Foto: aacocucci (CC BY), vía iNaturalist",
		obs: 9012393,
		height: 768,
	},
	sauce: {
		file: "sauce-criollo-rio",
		alt: "Ramas de sauce criollo con hojas largas y finas sobre un arroyo con piedras",
		caption: "Un sauce criollo a la orilla de un arroyo, en Punilla, Córdoba",
		credit: "Foto: Tomás Carranza Perales (CC BY), vía iNaturalist",
		obs: 327379534,
		height: 683,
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

// ---- where each tree has records: departments of confirmed iNaturalist observations with free photos (22/12/2026) ----

const WHERE: [string, string, string][] = [
	["Algarrobo blanco", "Vaina amarillo paja, de pulpa dulce", "San Justo, Unión y la ciudad de Córdoba"],
	["Algarrobo negro", "Vaina más corta, con manchas violáceas", "Punilla, Cruz del Eje y Tulumba"],
	["Quebracho blanco", "Ramas finas que cuelgan y corteza gruesa partida en placas", "Pocho, San Javier, Río Seco, Sobremonte, Cruz del Eje y San Justo"],
	["Mistol", "Ramitas en zigzag con espinas y frutos rojizos", "Pocho, Tulumba, Punilla, Río Primero y Sobremonte"],
	["Brea", "Tronco y ramas verdes", "Pocho (en Chancaní), Ischilín y Tulumba"],
	["Aguaribay", "Ramas colgantes y racimos de frutos rosados", "San Javier, Punilla y la ciudad de Córdoba"],
	["Tusca", "Pompones amarillos perfumados", "Colón, Punilla, Santa María, San Javier, Tulumba y Pocho"],
	["Sauce criollo", "Hojas largas y finas, a la orilla del agua", "Punilla y Unión"],
]

export default function ArbolesNativosPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Photo photo={PHOTOS.hero} priority />
			<Summary text={seo.summary} />
			<Toc items={sections} />

			<Section id="el-monte" heading="El monte cordobés">
				<p>
					Cuando pensamos en los árboles de Córdoba, se nos vienen a la cabeza los molles y los cocos de las laderas. Pero al pie de las
					sierras, en los valles y hacia el oeste, en Traslasierra, crece otro bosque: el monte. Es más bajo, más seco y más espinoso, y
					es parte del Chaco seco, el gran bosque que se extiende por el norte del país, Paraguay y Bolivia.
				</p>
				<p>
					De ese bosque queda poco en buen estado. Acá van ocho de sus árboles, para que los reconozcas la próxima vez que pases al lado de
					uno.
				</p>
			</Section>

			<Section id="algarrobo-blanco" heading="1. Algarrobo blanco: el árbol del pan">
				<p>
					El <strong>algarrobo blanco</strong> (<em>Neltuma alba</em>) es el más grande de la lista: puede pasar los 12 metros. Los
					españoles le pusieron algarrobo por su parecido con el algarrobo europeo, que es otra especie. Hasta hace poco su nombre
					científico era <em>Prosopis alba</em>: en 2022 los botánicos lo pasaron, junto con otros algarrobos de América, a un género
					nuevo, <em>Neltuma</em>.
				</p>
				<Photo photo={PHOTOS.algarroboBlanco} />
				<p>
					Su fruto es la algarroba, una vaina de color amarillo paja y pulpa dulce. Molida da una harina apta para celíacos, y con harina
					de algarroba y agua se hace el patay, un pan sin levadura que se tuesta al rescoldo. Lo comían los comechingones y los
					sanavirones, y todavía se hace. Las vainas también se juntan para alimentar al ganado en las épocas secas, y las flores dan una
					miel clara.
				</p>
				<Photo photo={PHOTOS.algarrobas} />
			</Section>

			<Section id="algarrobo-negro" heading="2. Algarrobo negro: el primo morado">
				<p>
					El <strong>algarrobo negro</strong> (<em>Neltuma nigra</em>) suele ser más chico que el blanco. Se lo reconoce por la vaina: más
					corta, de 8 a 15 centímetros, y con manchas violáceas oscuras. Por eso en algunos lugares le dicen algarrobo morado, o algarrobo
					dulce.
				</p>
				<p>
					Con el blanco se cruzan con facilidad, así que a veces cuesta saber cuál es cuál, hasta para los botánicos. Su algarroba también
					es dulce y se usa igual.
				</p>
				<Photo photo={PHOTOS.algarroboNegro} />
			</Section>

			<Section id="quebracho-blanco" heading="3. Quebracho blanco: el que quiebra hachas">
				<p>
					El nombre lo dice todo: quebracho viene de «quiebra hacha», por su madera dura y pesada. El <strong>quebracho blanco</strong> (
					<em>Aspidosperma quebracho-blanco</em>) se reconoce de lejos por sus ramas finas que cuelgan, y de cerca por su corteza gruesa,
					partida en placas.
				</p>
				<Photo photo={PHOTOS.quebrachoCorteza} />
				<p>
					No es pariente del horco quebracho de las laderas ni de los quebrachos colorados del Chaco: esos son de otra familia, la del
					molle. Su madera se usó mucho para leña y carbón, y su corteza es un remedio popular en el Chaco para la fiebre, la tos y el
					asma. Ojo: en dosis altas puede ser tóxica, así que nada de automedicarse.
				</p>
			</Section>

			<Section id="mistol" heading="4. Mistol: el de los frutos dulces">
				<p>
					El <strong>mistol</strong> (<em>Sarcomphalus mistol</em>) es un árbol espinoso de ramitas en zigzag, muy común en todo el Gran
					Chaco. Hasta hace poco estaba en el mismo género que el azufaifo, un frutal de Asia.
				</p>
				<p>
					Su fruto es una bolita rojiza, dulce y con un toque amargo cuando madura. Se come fresco o se cocina en arrope, con el jugo, la
					pulpa y azúcar. Y tostado se hace el «café de mistol».
				</p>
				<Photo photo={PHOTOS.mistol} />
			</Section>

			<Section id="brea" heading="5. Brea: la del tronco verde">
				<p>
					La <strong>brea</strong> (<em>Parkinsonia praecox</em>) es inconfundible: tiene el tronco y las ramas de corteza verde, y con
					ese verde hace fotosíntesis. Sus hojas son chicas y las pierde, y muchas veces florece sin ellas, cubierta de flores amarillas.
				</p>
				<Photo photo={PHOTOS.breaTronco} />
				<p>
					De las heridas del tronco sale una goma, la goma brea: un árbol adulto puede dar entre 100 y 300 gramos por año. Es muy parecida
					a la goma arábiga, y desde 2013 el Código Alimentario Argentino la acepta como espesante, estabilizante y emulsionante.
				</p>
				<Photo photo={PHOTOS.breaFlor} />
			</Section>

			<Section id="aguaribay" heading="6. Aguaribay: el de la pimienta rosa">
				<p>
					El <strong>aguaribay</strong> (<em>Schinus areira</em>), también llamado molle o árbol de la pimienta, tiene ramas colgantes y
					hojas finas. Crece espontáneo desde Jujuy hasta Córdoba, San Luis y San Juan.
				</p>
				<p>
					Sus frutos rosados son la pimienta rosa, que no es pariente de la pimienta negra: el aguaribay es de la familia del mango y del
					pistacho. Como da buena sombra y es lindo, se planta en plazas y veredas de medio mundo. Sus frutos y su corteza se usan en la
					medicina popular para las afecciones respiratorias.
				</p>
				<Photo photo={PHOTOS.aguaribay} />
			</Section>

			<Section id="tusca" heading="7. Tusca: la de los pompones perfumados">
				<p>
					La <strong>tusca</strong> (<em>Vachellia aroma</em>) es un arbolito espinoso de hojas finitas, como plumas. Florece en pompones
					amarillos con perfume, y de ahí viene su nombre científico: <em>aroma</em>. Se parece mucho al espinillo, que también tiene
					pompones amarillos.
				</p>
				<p>
					En la medicina popular se toma la infusión de sus hojas o de sus flores, para cicatrizar o para la digestión, aunque no hay
					estudios clínicos que lo respalden.
				</p>
				<Photo photo={PHOTOS.tusca} />
			</Section>

			<Section id="sauce-criollo" heading="8. Sauce criollo: el único sauce nuestro">
				<p>
					El <strong>sauce criollo</strong> (<em>Salix humboldtiana</em>) es el único sauce nativo de la Argentina. Crece a la orilla de
					ríos y arroyos, desde Salta y Jujuy hasta la Patagonia, y en Córdoba se lo ve en los ríos serranos.
				</p>
				<Photo photo={PHOTOS.sauce} />
				<p>
					Muchos de los sauces de las orillas, como el llorón, llegaron de afuera. En la Patagonia ocupan casi todas las riberas, le ganan
					espacio al criollo y se cruzan con él, y así el sauce criollo va perdiendo lo propio. El INTA de Bariloche tiene un programa
					para rescatarlo: clona ramas de árboles adultos de las poblaciones amenazadas.
				</p>
			</Section>

			<Section id="donde-verlos" heading="Dónde verlos">
				<p>
					Lo mejor que queda de este monte está en el oeste. La Reserva Natural Chancaní, en el departamento Pocho, se creó en 1986 y
					protege una muestra del bosque chaqueño más grande que le queda a la provincia, con algarrobos, quebracho blanco, brea y mistol.
					Cerca, en los departamentos Minas y Pocho, está el Parque Nacional Traslasierra, creado por ley en 2018 sobre la antigua Estancia
					Pinas.
				</p>
				<p>
					Si estás en la ciudad de Córdoba, en la Reserva Natural Urbana San Martín hay registros de mistol y de tusca.
				</p>
				<DataTable
					caption="Dónde hay registros de cada árbol en Córdoba, por departamento. Observaciones confirmadas y con fotos de licencia libre en iNaturalist, consultadas el 22 de diciembre de 2026"
					columns={["Árbol", "Cómo reconocerlo", "Dónde hay registros"]}
					rows={WHERE}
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

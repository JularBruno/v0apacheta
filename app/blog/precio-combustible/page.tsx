import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, KeyFigures, Section, Summary, Toc } from "@/components/content/blocks"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import MapaPrecios from "./mapa-precios"
import { meta } from "./meta"
import { PRICES, PRODUCTS, median, pesos, priceOf, type ProductIndex, type Station } from "./precios"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
/** "2026-09-01" -> "1 de septiembre de 2026" */
const fechaLarga = (iso: string) => {
	const [y, m, d] = iso.split("-").map(Number)
	return `${d} de ${MONTHS[m - 1]} de ${y}`
}

const { stations, brands, since, latest, dropped } = PRICES
const SINCE = fechaLarga(since)
const LATEST = fechaLarga(latest)
const ypf = stations.filter((s) => brands[s[2]] === "YPF").length

const DATASET = { name: "Secretaría de Energía, Precios en Surtidor", url: "https://datos.energia.gob.ar/dataset/precios-en-surtidor" }

const seo: ContentSeo = {
	summary: `El precio de la nafta súper, la premium y el gasoil en las ${stations.length} estaciones de servicio que lo informaron a la Secretaría de Energía entre el ${SINCE} y el ${LATEST}. Casi ninguna YPF figura: desde junio de 2025 informar el precio ya no es obligatorio.`,
	faq: [
		{
			question: "¿Por qué casi no aparecen estaciones YPF?",
			answer: `Porque desde junio de 2025 las estaciones ya no están obligadas a informar sus precios (la Resolución 717/2025 derogó la 314/2016), y casi todas las YPF dejaron de hacerlo. En el archivo, solo ${ypf} estaciones YPF informaron un precio desde el ${SINCE}.`,
		},
		{
			question: "¿El precio de cada punto es el de hoy?",
			answer: `Es el último que esa estación informó, entre el ${SINCE} y el ${LATEST}. Si lo cambió después y no lo informó, el mapa no lo sabe.`,
		},
		{
			question: "¿Qué precio muestran las tablas?",
			answer: "La mediana: la mitad de las estaciones cobra menos y la otra mitad, más. Así una estación con un precio raro no mueve el número.",
		},
	],
	sources: [
		DATASET,
		{ name: "Resolución 717/2025 del Ministerio de Economía (deroga la 314/2016)", url: "https://www.argentina.gob.ar/normativa/nacional/norma-413477/texto" },
		{ name: "Resolución 314/2016 del ex Ministerio de Energía y Minería", url: "https://www.argentina.gob.ar/normativa/nacional/270106/texto" },
	],
}

const sections = [
	{ id: "mapa", label: "El mapa" },
	{ id: "por-provincia", label: "Por provincia" },
	{ id: "por-bandera", label: "Por bandera" },
	{ id: "los-datos", label: "De dónde salen los datos" },
]

const ALL: ProductIndex[] = [0, 1, 2, 3]
/** the median of each fuel over a group of stations, "—" where none has it; few stations get an asterisk */
function medians(group: Station[]): string[] {
	return ALL.map((p) => {
		const xs = group.map((s) => priceOf(s, p)).filter((x): x is number => x !== null)
		if (xs.length === 0) return "—"
		return pesos(median(xs)) + (xs.length < 5 ? " *" : "")
	})
}

function groupBy(key: (s: Station) => string): Array<[string, Station[]]> {
	const groups = new Map<string, Station[]>()
	for (const s of stations) groups.set(key(s), [...(groups.get(key(s)) ?? []), s])
	return [...groups.entries()]
}

const byProvince = groupBy((s) => s[4]).sort(([a], [b]) => a.localeCompare(b, "es"))
const byBrand = groupBy((s) => brands[s[2]]).sort(([, a], [, b]) => b.length - a.length)
const columns = ["Estaciones", ...PRODUCTS.map((p) => p.name)]

export default function Page() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Summary text={seo.summary} />
			<KeyFigures
				figures={ALL.map((p) => ({
					label: `${PRODUCTS[p].name}, mediana del país`,
					value: pesos(median(stations.map((s) => priceOf(s, p)).filter((x): x is number => x !== null))),
					asOf: LATEST,
					source: DATASET,
				}))}
			/>
			<Toc items={sections} />

			<Section id="mapa" heading="El mapa">
				<p>
					Cada punto es una estación de servicio que informó su precio. Cuanto más oscuro, más caro: los cuatro tonos parten las estaciones en cuatro grupos
					del mismo tamaño, de la más barata a la más cara. Elegí el combustible arriba del mapa y pasá el mouse por un punto para ver la estación.
				</p>
				<MapaPrecios />
			</Section>

			<Section id="por-provincia" heading="Por provincia">
				<p>
					La mediana de cada combustible en cada provincia, por litro. Con un asterisco, las que tienen menos de cinco estaciones con ese precio: ahí el número
					dice poco.
				</p>
				<DataTable
					caption={`Precio mediano por litro y por provincia. Estaciones que lo informaron entre el ${SINCE} y el ${LATEST}`}
					columns={["Provincia", ...columns]}
					rows={[
						["Todo el país", String(stations.length), ...medians(stations)],
						...byProvince.map(([name, group]) => [name, String(group.length), ...medians(group)]),
					]}
				/>
			</Section>

			<Section id="por-bandera" heading="Por bandera">
				<p>Lo mismo, por la marca de la estación. &quot;Sin bandera&quot; son las estaciones blancas, que no llevan la marca de ninguna petrolera.</p>
				<DataTable
					caption={`Precio mediano por litro y por bandera. Estaciones que lo informaron entre el ${SINCE} y el ${LATEST}`}
					columns={["Bandera", ...columns]}
					rows={byBrand.map(([name, group]) => [name, String(group.length), ...medians(group)])}
				/>
			</Section>

			<Section id="los-datos" heading="De dónde salen los datos">
				<p>
					De la base de precios en surtidor de la Secretaría de Energía, que publica el último precio que informó cada estación del país. La Resolución
					314/2016 obligaba a las estaciones a informarlo; la Resolución 717/2025, publicada en el Boletín Oficial el 2 de junio de 2025, la derogó. Desde
					entonces lo informa quien quiere, y casi todas las YPF, la bandera más grande del país, dejaron de hacerlo: en el archivo, solo {ypf} estaciones YPF
					informaron un precio desde el {SINCE}.
				</p>
				<p>
					Por eso el mapa muestra solo las estaciones que informaron un precio desde el {SINCE}: las demás tienen precios viejos, de antes de los últimos
					aumentos. De esas quedaron afuera {dropped} precios que se alejaban mucho del resto del país, porque parecen errores de carga. El precio que se ve es
					el de día, por litro, con impuestos.
				</p>
			</Section>

			<Faq items={seo.faq ?? []} />
		</ContentShell>
	)
}

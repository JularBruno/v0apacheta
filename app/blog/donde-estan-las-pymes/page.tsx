import Link from "next/link"

import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, KeyFigures, Section, Summary, Toc } from "@/components/content/blocks"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { MAP_TOTAL, MAP_YEAR, PLACES, miles, pct } from "./lugares"
import MapaPymes from "./mapa-pymes"
import { meta } from "./meta"
import { PROVINCES, type ProvinceRow } from "./provincias"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

const OEDE = { name: "Ministerio de Trabajo, OEDE: estadísticas por provincia", url: "https://www.argentina.gob.ar/node/142211" }
const CENSO = { name: "INDEC, Censo 2022: resultados definitivos", url: "https://www.indec.gob.ar/Nivel4/Tema/2/41/165" }
const CEP = { name: "CEP XXI, Distribución geográfica de los establecimientos productivos", url: "https://datos.gob.ar/dataset/produccion-distribucion-geografica-establecimientos-productivos" }
const SRT = {
	name: "Infobae, 16/11/2026: informe de Politikon Chaco con datos de la SRT",
	url: "https://www.infobae.com/economia/2026/11/16/el-cierre-de-empresas-no-da-tregua-las-provincias-mas-afectadas-y-los-sectores-que-lideran-las-perdidas/",
}

/* ---------- the figures, all from the official tables ---------- */
const pymes = (p: ProvinceRow) => p.micro + p.small + p.medium
const sum = (f: (p: ProvinceRow) => number, rows = PROVINCES) => rows.reduce((s, p) => s + f(p), 0)
const TOTAL = sum(pymes)
const INDUSTRY = sum((p) => p.industry)
const PEOPLE = sum((p) => p.population)
const FOUR = PROVINCES.filter((p) => ["Ciudad de Buenos Aires", "Conurbano (24 partidos)", "Resto de Buenos Aires", "Córdoba", "Santa Fe"].includes(p.name))
const AMBA = PROVINCES.filter((p) => ["Ciudad de Buenos Aires", "Conurbano (24 partidos)"].includes(p.name))
const byName = (name: string) => PROVINCES.find((p) => p.name === name) as ProvinceRow
const perThousand = (p: ProvinceRow) => (pymes(p) / p.population) * 1000
const share = (n: number, of: number) => pct((n / of) * 100, 0)
const comma = (x: number) => x.toFixed(1).replace(".", ",")
const ranked = [...PROVINCES].sort((a, b) => perThousand(b) - perThousand(a))
const top30 = [...PLACES].sort((a, b) => b.premises - a.premises).slice(0, 30)
const topIndustry = [...PLACES].sort((a, b) => b.industry - a.industry)

const seo: ContentSeo = {
	summary: `En Argentina hay unas ${miles(Math.round(TOTAL / 1000) * 1000)} pymes con empleados en la industria, el comercio y los servicios, y tres de cada cuatro están en la Ciudad de Buenos Aires, la provincia de Buenos Aires, Córdoba y Santa Fe. La Ciudad tiene ${comma(perThousand(byName("Ciudad de Buenos Aires")))} cada mil habitantes; Formosa, ${comma(perThousand(byName("Formosa")))}.`,
	faq: [
		{
			question: "¿Qué cuenta como pyme en estos datos?",
			answer:
				"Una empresa privada con empleados registrados que, por la cantidad de personal que tiene según su rama, entra como micro, pequeña o mediana. El Ministerio de Trabajo arma esos tramos a partir de los topes de ventas que fija la Secretaría PyME. No entran los monotributistas sin empleados ni el sector público.",
		},
		{
			question: "¿Por qué la suma de las provincias da más que el total del país?",
			answer: "Porque una empresa con empleados en dos provincias cuenta en las dos. Por eso hablamos de unas 490.000 pymes y no de un número exacto.",
		},
		{
			question: "¿Por qué el mapa es de 2022 y las tablas de 2024?",
			answer: `Las tablas son las del Ministerio de Trabajo, que llegan a 2024. El mapa necesita saber dónde está cada local, y la base pública que lo tiene, la del CEP XXI, llega a ${MAP_YEAR}. Dónde se juntan las empresas cambia despacio, así que el mapa sigue sirviendo para ver el dibujo.`,
		},
	],
	sources: [OEDE, CENSO, CEP, SRT],
}

const sections = [
	{ id: "mapa", label: "Ciudad por ciudad" },
	{ id: "cuantas", label: "Cuántas son" },
	{ id: "donde", label: "Dónde se juntan" },
	{ id: "por-habitante", label: "Por habitante" },
	{ id: "industriales", label: "Las industriales" },
	{ id: "que-cambio", label: "Qué cambió desde 2023" },
	{ id: "rigi", label: "Y los proyectos del RIGI" },
	{ id: "como-lo-arme", label: "Cómo lo armé" },
]

export default function Page() {
	const caba = byName("Ciudad de Buenos Aires")
	const conurbano = byName("Conurbano (24 partidos)")
	return (
		<ContentShell meta={meta} seo={seo}>
			<Summary text={seo.summary} />
			<KeyFigures
				figures={[
					{ label: "Pymes con empleados (industria, comercio y servicios)", value: miles(Math.round(TOTAL / 1000) * 1000), asOf: "2024", source: OEDE },
					{ label: "En la Ciudad, Buenos Aires, Córdoba y Santa Fe", value: share(sum(pymes, FOUR), TOTAL), asOf: "2024", source: OEDE },
					{ label: "Solo en la Ciudad y el conurbano", value: share(sum(pymes, AMBA), TOTAL), asOf: "2024", source: OEDE },
					{ label: "Pymes cada mil habitantes, en todo el país", value: comma((TOTAL / PEOPLE) * 1000), asOf: "2024 (población: Censo 2022)", source: OEDE },
				]}
			/>
			<Toc items={sections} />

			<Section id="mapa" heading="Ciudad por ciudad">
				<p>
					Cada círculo es un partido o departamento, de los 30 con más locales de pymes del país; cuanto más grande, más locales tiene. Se ve el corredor que va
					de Rosario a La Plata pasando por el conurbano, y después Córdoba, Mar del Plata, Tucumán, Neuquén, Mendoza y Salta. Con el botón &quot;Solo
					industria&quot; el dibujo se aprieta todavía más. Pasá el mouse por un círculo para ver el lugar.
				</p>
				<MapaPymes />
				<p>
					Los 30 lugares con más locales reúnen el {share(top30.reduce((s, p) => s + p.premises, 0), MAP_TOTAL.all)} de los locales de pymes del país. Solo la
					Ciudad de Buenos Aires tiene el {share(PLACES[0].premises, MAP_TOTAL.all)}.
				</p>
			</Section>

			<Section id="cuantas" heading="Cuántas son">
				<p>
					En 2024 había unas {miles(Math.round(TOTAL / 1000) * 1000)} pymes con empleados registrados en la industria, el comercio y los servicios. La gran
					mayoría son chiquitas: el {share(sum((p) => p.micro), TOTAL)} son microempresas, el {share(sum((p) => p.small), TOTAL)} pequeñas y el{" "}
					{share(sum((p) => p.medium), TOTAL)} medianas. Las empresas grandes, en cambio, son unas {miles(Math.round(sum((p) => p.large) / 1000) * 1000)}{" "}
					contadas provincia por provincia.
				</p>
				<p>
					Son las que tienen al menos un empleado en blanco. No entran los monotributistas que trabajan solos, ni el campo, la minería y la construcción, que el
					Ministerio de Trabajo no separa por tamaño en estas tablas.
				</p>
			</Section>

			<Section id="donde" heading="Dónde se juntan">
				<p>
					Tres de cada cuatro pymes ({share(sum(pymes, FOUR), TOTAL)}) están en la Ciudad de Buenos Aires, la provincia de Buenos Aires, Córdoba y Santa Fe,
					donde vive el {share(sum((p) => p.population, FOUR), PEOPLE)} de la gente. Solo la Ciudad y el conurbano juntan el {share(sum(pymes, AMBA), TOTAL)}.
				</p>
				<DataTable
					caption="Pymes con empleados en la industria, el comercio y los servicios, por provincia, en 2024, y cuántas hay cada mil habitantes (población del Censo 2022)"
					columns={["Provincia", "Pymes", "Del país", "Cada mil habitantes", "Industriales"]}
					rows={[...PROVINCES]
						.sort((a, b) => pymes(b) - pymes(a))
						.map((p) => [p.name, miles(pymes(p)), pct((pymes(p) / TOTAL) * 100), comma(perThousand(p)), miles(p.industry)])}
				/>
			</Section>

			<Section id="por-habitante" heading="Por habitante">
				<p>
					En todo el país hay {comma((TOTAL / PEOPLE) * 1000)} pymes cada mil habitantes. La Ciudad de Buenos Aires tiene {comma(perThousand(caba))}, casi cuatro
					veces más; después vienen {ranked.slice(1, 6).map((p) => `${p.name} (${comma(perThousand(p))})`).join(", ")}. Las que menos tienen son{" "}
					{ranked
						.slice(-3)
						.reverse()
						.map((p) => `${p.name} (${comma(perThousand(p))})`)
						.join(", ")}
					: todo el norte queda por debajo de 6,5.
				</p>
				<p>
					El conurbano tiene {comma(perThousand(conurbano))}, menos que el promedio del país, aunque viva ahí casi uno de cada cuatro argentinos. Las empresas se
					cuentan donde tienen a su gente trabajando, y mucha gente del conurbano trabaja en la Ciudad.
				</p>
			</Section>

			<Section id="industriales" heading="Las industriales">
				<p>
					Con las pymes industriales la concentración es mayor: el {share(sum((p) => p.industry, FOUR), INDUSTRY)} está en la Ciudad, la provincia de Buenos Aires,
					Córdoba y Santa Fe. El conurbano tiene el {share(conurbano.industry, INDUSTRY)} de las pymes industriales del país, mucho más que su parte del total (
					{share(pymes(conurbano), TOTAL)}).
				</p>
				<p>
					Por lugar, después de la Ciudad, los que tienen más locales de pymes industriales son{" "}
					{topIndustry
						.slice(1, 8)
						.map((p) => `${p.name} (${miles(p.industry)})`)
						.join(", ")}
					.
				</p>
				<DataTable
					caption={`Partidos y departamentos con más locales de pymes, en ${MAP_YEAR}. Los mismos del mapa`}
					columns={["Lugar", "Provincia", "Locales de pymes", "De industria"]}
					rows={PLACES.map((p) => [p.name, p.province, miles(p.premises), miles(p.industry)])}
				/>
			</Section>

			<Section id="que-cambio" heading="Qué cambió desde 2023">
				<p>
					Desde noviembre de 2023 se perdieron 32.163 empresas empleadoras, el 6,3 %: en agosto de 2026 quedaban 475.685. Son datos de la Superintendencia de
					Riesgos del Trabajo, procesados por la consultora Politikon Chaco, y cuentan empresas de todos los tamaños. Las que más perdieron en número fueron
					Buenos Aires (8.965), Córdoba (5.038), Santa Fe (3.309) y la Ciudad (3.260); en proporción, La Rioja (18,4 %), Tierra del Fuego (16,6 %) y Catamarca
					(14,6 %).
				</p>
				<p>Neuquén fue la única provincia que sumó empresas: 169 más que en noviembre de 2023, un 1,9 %.</p>
			</Section>

			<Section id="rigi" heading="Y los proyectos del RIGI">
				<p>
					Las pymes están en el centro y el este del país. Los{" "}
					<Link href="/blog/proyectos-del-rigi" className="underline underline-offset-2">
						31 proyectos aprobados en el RIGI
					</Link>{" "}
					están casi todos en la cordillera, la Puna y Vaca Muerta, lejos de donde se juntan las pymes. Y la única provincia que sumó empresas desde 2023 es la de
					Vaca Muerta.
				</p>
			</Section>

			<Section id="como-lo-arme" heading="Cómo lo armé">
				<p>
					Las cifras por provincia son las del Observatorio de Empleo y Dinámica Empresarial del Ministerio de Trabajo para 2024, que cuenta empresas privadas
					con empleados registrados a partir del SIPA. Esa tabla separa la provincia de Buenos Aires en los partidos del Gran Buenos Aires y el resto; tomé los
					24 partidos del censo para la población.
				</p>
				<p>
					El mapa sale de la base del CEP XXI, que ubica cada local de cada empresa con empleados ({MAP_YEAR}, la más nueva). Sumé los empleados de todos los
					locales de cada empresa y me quedé con las que tienen menos de 200, así una sucursal de una cadena grande no cuenta como pyme. Es una estimación: la
					base da rangos de empleados, no el número exacto, ni las ventas. Industria son las ramas 10 a 33 del clasificador de actividades.
				</p>
			</Section>

			<Faq items={seo.faq ?? []} />
		</ContentShell>
	)
}

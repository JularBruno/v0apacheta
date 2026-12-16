import Link from "next/link"

import ContentShell from "@/components/content/content-shell"
import { DataTable, Faq, KeyFigures, Section, Summary, Toc } from "@/components/content/blocks"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { TAX_BREAKS, TAX_BREAKS_YEAR } from "./beneficios"
import CobraYRecibe from "./cobra-y-recibe"
import { BY_PROVINCE, IIBB_SHARE, comma, pesosFromMillions, pesosPerHead, provinceNamed, pymesOf, whole } from "./cuentas"
import { RATES } from "./fiscal"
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
const TOP = {
	name: "Ministerio de Economía, Recursos Tributarios de Origen Provincial",
	url: "https://www.argentina.gob.ar/economia/sechacienda/asuntosprovinciales/direccion-de-recursos-provinciales/recursos-tributarios-de-origen-provincial-top",
}
const RON = { name: "Ministerio de Economía, Recursos Tributarios de Origen Nacional", url: "https://www.argentina.gob.ar/economia/sechacienda/asuntosprovinciales/ron" }
const IIBB = {
	name: "Ministerio de Economía, Alícuotas de Ingresos Brutos",
	url: "https://www.argentina.gob.ar/economia/sechacienda/asuntosprovinciales/direccion-de-recursos-provinciales/ingresos-brutos",
}
const GASTOS = {
	name: "Ministerio de Economía, Informe sobre gastos tributarios 2024–2026",
	url: "https://www.argentina.gob.ar/sites/default/files/informe_sobre_gastos_tributarios._anos_2024-2026.pdf",
}

/* ---------- the figures, all from the official tables ---------- */
const sum = (f: (p: ProvinceRow) => number, rows = PROVINCES) => rows.reduce((s, p) => s + f(p), 0)
const TOTAL = sum(pymesOf)
const INDUSTRY = sum((p) => p.industry)
const PEOPLE = sum((p) => p.population)
const FOUR = PROVINCES.filter((p) => ["Ciudad de Buenos Aires", "Conurbano (24 partidos)", "Resto de Buenos Aires", "Córdoba", "Santa Fe"].includes(p.name))
const AMBA = PROVINCES.filter((p) => ["Ciudad de Buenos Aires", "Conurbano (24 partidos)"].includes(p.name))
const byName = (name: string) => PROVINCES.find((p) => p.name === name) as ProvinceRow
const perThousand = (p: ProvinceRow) => (pymesOf(p) / p.population) * 1000
const share = (n: number, of: number) => pct((n / of) * 100, 0)
const ranked = [...PROVINCES].sort((a, b) => perThousand(b) - perThousand(a))
const top30 = [...PLACES].sort((a, b) => b.premises - a.premises).slice(0, 30)
const topIndustry = [...PLACES].sort((a, b) => b.industry - a.industry)
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`)

/* the fiscal side, provinces whole */
const withData = BY_PROVINCE.filter((p) => p.ownShare !== null)
const byOwnShare = [...withData].sort((a, b) => (b.ownShare as number) - (a.ownShare as number))
const byNational = [...BY_PROVINCE].sort((a, b) => b.nationalPerHead - a.nationalPerHead)
const ownOf = (name: string) => whole(provinceNamed(name).ownShare as number)
const rateOf = (name: string) => RATES.find((r) => r.name === name)
const industryFree = RATES.filter((r) => r.industrySmall === "0 %" || r.industrySmall === "exenta").map((r) => r.name)
const TDF = TAX_BREAKS.find((t) => t.name.includes("Tierra del Fuego"))!
const LEY_PYME = TAX_BREAKS.find((t) => t.name.includes("Ley PyME"))!
const tdf = provinceNamed("Tierra del Fuego")

const seo: ContentSeo = {
	summary: `En Argentina hay unas ${miles(Math.round(TOTAL / 1000) * 1000)} pymes con empleados, y tres de cada cuatro están en la Ciudad de Buenos Aires, la provincia de Buenos Aires, Córdoba y Santa Fe. Donde hay más pymes, las provincias dependen menos de la Nación: de cada 100 pesos que juntan entre sus impuestos y lo que les gira la Nación, la Ciudad pone ${ownOf("Ciudad de Buenos Aires")} y Formosa, ${ownOf("Formosa")}. Y las que más pymes tienen no son las que menos Ingresos Brutos cobran.`,
	faq: [
		{
			question: "¿Qué cuenta como pyme en estos datos?",
			answer:
				"Una empresa privada con empleados registrados que, por la cantidad de personal que tiene según su rama, entra como micro, pequeña o mediana. El Ministerio de Trabajo arma esos tramos a partir de los topes de ventas que fija la Secretaría PyME. No entran los monotributistas sin empleados ni el sector público.",
		},
		{
			question: "¿Qué es la coparticipación?",
			answer:
				"Es la parte de los impuestos nacionales, como el IVA y Ganancias, que la Nación reparte entre las provincias. Cada provincia recibe un porcentaje fijo que marca la ley de 1988, y la Ciudad de Buenos Aires tiene un régimen aparte. Por eso lo que recibe cada una no sigue a su población.",
		},
		{
			question: "¿Por qué falta La Pampa en algunas cifras?",
			answer:
				"El Ministerio de Economía no publica lo que cobró La Pampa con sus impuestos en 2025 porque no tiene la información completa de la provincia. Sí está lo que le giró la Nación.",
		},
		{
			question: "¿Por qué el mapa es de 2022 y las tablas de 2024 y 2025?",
			answer: `Las tablas de pymes son las del Ministerio de Trabajo, que llegan a 2024, y las de impuestos, las del Ministerio de Economía de 2025. El mapa necesita saber dónde está cada local, y la base pública que lo tiene, la del CEP XXI, llega a ${MAP_YEAR}. Dónde se juntan las empresas cambia despacio, así que el mapa sigue sirviendo para ver el dibujo.`,
		},
	],
	sources: [OEDE, CENSO, CEP, IIBB, TOP, RON, GASTOS],
}

const sections = [
	{ id: "mapa", label: "Ciudad por ciudad" },
	{ id: "donde", label: "Dónde se juntan" },
	{ id: "industriales", label: "Las industriales" },
	{ id: "ingresos-brutos", label: "Lo que paga una pyme a su provincia" },
	{ id: "provincias", label: "Lo que cobra cada provincia y lo que gira la Nación" },
	{ id: "beneficios", label: "Los beneficios impositivos" },
	{ id: "rigi", label: "Y el RIGI" },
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
					{ label: "En la Ciudad, Buenos Aires, Córdoba y Santa Fe", value: share(sum(pymesOf, FOUR), TOTAL), asOf: "2024", source: OEDE },
					{
						label: "Lo que la Nación deja de cobrar por el régimen de Tierra del Fuego",
						value: pesosFromMillions(TDF.millions),
						asOf: `${TAX_BREAKS_YEAR} (estimado)`,
						source: GASTOS,
					},
					{
						label: "Lo que deja de cobrar por la Ley PyME, en todo el país",
						value: pesosFromMillions(LEY_PYME.millions),
						asOf: `${TAX_BREAKS_YEAR} (estimado)`,
						source: GASTOS,
					},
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

			<Section id="donde" heading="Dónde se juntan">
				<p>
					En 2024 había unas {miles(Math.round(TOTAL / 1000) * 1000)} pymes con empleados registrados en la industria, el comercio y los servicios; el{" "}
					{share(sum((p) => p.micro), TOTAL)} son microempresas. Tres de cada cuatro ({share(sum(pymesOf, FOUR), TOTAL)}) están en la Ciudad de Buenos Aires, la
					provincia de Buenos Aires, Córdoba y Santa Fe, donde vive el {share(sum((p) => p.population, FOUR), PEOPLE)} de la gente. Solo la Ciudad y el conurbano
					juntan el {share(sum(pymesOf, AMBA), TOTAL)}.
				</p>
				<p>
					En todo el país hay {comma((TOTAL / PEOPLE) * 1000)} pymes cada mil habitantes. La Ciudad tiene {comma(perThousand(caba))}; después vienen{" "}
					{list(ranked.slice(1, 6).map((p) => `${p.name} (${comma(perThousand(p))})`))}. Las que menos tienen son{" "}
					{list(
						ranked
							.slice(-3)
							.reverse()
							.map((p) => `${p.name} (${comma(perThousand(p))})`),
					)}
					. El conurbano tiene {comma(perThousand(conurbano))}, menos que el promedio: las empresas se cuentan donde tienen a su gente trabajando, y mucha gente del
					conurbano trabaja en la Ciudad.
				</p>
				<DataTable
					caption="Pymes con empleados en la industria, el comercio y los servicios, por provincia, en 2024, y cuántas hay cada mil habitantes (población del Censo 2022)"
					columns={["Provincia", "Pymes", "Del país", "Cada mil habitantes", "Industriales"]}
					rows={[...PROVINCES]
						.sort((a, b) => pymesOf(b) - pymesOf(a))
						.map((p) => [p.name, miles(pymesOf(p)), pct((pymesOf(p) / TOTAL) * 100), comma(perThousand(p)), miles(p.industry)])}
				/>
			</Section>

			<Section id="industriales" heading="Las industriales">
				<p>
					Con las pymes industriales la concentración es mayor: el {share(sum((p) => p.industry, FOUR), INDUSTRY)} está en la Ciudad, la provincia de Buenos Aires,
					Córdoba y Santa Fe, y el conurbano solo tiene el {share(conurbano.industry, INDUSTRY)}. Por lugar, después de la Ciudad, los que tienen más locales de
					pymes industriales son{" "}
					{list(
						topIndustry.slice(1, 8).map((p) => `${p.name} (${miles(p.industry)})`),
					)}
					.
				</p>
				<DataTable
					caption={`Partidos y departamentos con más locales de pymes, en ${MAP_YEAR}. Los mismos del mapa`}
					columns={["Lugar", "Provincia", "Locales de pymes", "De industria"]}
					rows={PLACES.map((p) => [p.name, p.province, miles(p.premises), miles(p.industry)])}
				/>
			</Section>

			<Section id="ingresos-brutos" heading="Lo que paga una pyme a su provincia">
				<p>
					El impuesto que cobra cada provincia y que más pesa es Ingresos Brutos: en 2025 fue el {pct(IIBB_SHARE, 0)} de lo que cobraron las provincias con sus
					propios impuestos. Se paga sobre lo que se vende, no sobre lo que se gana, y cada provincia fija cuánto.
				</p>
				<p>
					Para un comercio, la alícuota general va del 2,9 % de Corrientes al 5 % que cobra la mitad de las provincias; para una industria, del 1 % al 2 %, con 1,5 %
					en la mayoría. Varias provincias cobran menos a los más chicos: en Buenos Aires un comercio chico paga {rateOf("Buenos Aires")?.shopSmall}, y la industria chica no paga en {list(industryFree)}.
				</p>
				<p>
					Lo que cobra cada provincia no explica dónde están las pymes. Santa Fe, Neuquén, Chubut, Río Negro y Tierra del Fuego, que están entre las que más pymes
					tienen por habitante, cobran a los comercios la alícuota más alta, el 5 %. Formosa y Santiago del Estero, las que menos tienen, cobran el 3 %.
				</p>
				<DataTable
					caption="Alícuotas de Ingresos Brutos de 2025 para el comercio y la industria, según las leyes de cada provincia. Cada provincia decide con su propio tope de ventas quién es chico. El Ministerio de Economía las publica como provisorias. * En Tierra del Fuego una parte va a un fondo provincial: 1,5 puntos en el comercio y 1,25 en la industria."
					columns={["Provincia", "Comercio chico", "Comercio grande", "Industria chica", "Industria grande"]}
					rows={RATES.map((r) => [r.name, r.shopSmall, r.shopLarge, r.industrySmall, r.industryLarge])}
				/>
				<p>
					Son las alícuotas que fija cada ley, no lo que termina pagando cada empresa: hay actividades con alícuotas propias, exenciones y retenciones a cuenta.
				</p>
			</Section>

			<Section id="provincias" heading="Lo que cobra cada provincia y lo que gira la Nación">
				<p>
					Las provincias se financian, sobre todo, con dos cosas: los impuestos que cobran ellas y lo que les gira la Nación por ley, la coparticipación y otras
					transferencias automáticas. En 2025, de cada 100 pesos que juntaron entre las dos, la Ciudad de Buenos Aires puso {ownOf("Ciudad de Buenos Aires")} con
					sus impuestos; la provincia de Buenos Aires, {ownOf("Buenos Aires")}; Córdoba, {ownOf("Córdoba")}; y Santa Fe, {ownOf("Santa Fe")}. En el otro extremo
					están{" "}
					{list(
						byOwnShare
							.slice(-4)
							.reverse()
							.map((p) => `${p.name} (${whole(p.ownShare as number)})`),
					)}
					.
				</p>
				<CobraYRecibe rows={BY_PROVINCE} />
				<p>
					Ordenadas por cuántas pymes tienen, se ve la relación: las provincias con más pymes por habitante se pagan una parte más grande con sus propios
					impuestos, y las del norte, con menos pymes, dependen más de lo que gira la Nación. Neuquén, con Vaca Muerta, es la que más Ingresos Brutos cobra por
					habitante después de la Ciudad.
				</p>
				<p>
					Por habitante, lo que gira la Nación va de {pesosPerHead(provinceNamed("Ciudad de Buenos Aires").nationalPerHead)} en la Ciudad y{" "}
					{pesosPerHead(provinceNamed("Buenos Aires").nationalPerHead)} en la provincia de Buenos Aires a{" "}
					{list(byNational.slice(0, 3).map((p) => `${pesosPerHead(p.nationalPerHead)} en ${p.name}`))}. Es por cómo está armada la coparticipación: cada provincia
					recibe un porcentaje fijo que no sigue a su población.
				</p>
				<DataTable
					caption="Por provincia, en 2025: pymes cada mil habitantes, impuestos propios y lo que giró la Nación por ley, por habitante, y cuántos de cada 100 pesos son propios. Sin regalías ni transferencias discrecionales. La Pampa no tiene datos de sus impuestos."
					columns={["Provincia", "Pymes cada mil hab.", "Impuestos propios por hab.", "De la Nación por hab.", "Propios, de cada $100"]}
					rows={BY_PROVINCE.map((p) => [
						p.name,
						comma(p.perThousand),
						p.ownPerHead === null ? "sin datos" : pesosPerHead(p.ownPerHead),
						pesosPerHead(p.nationalPerHead),
						p.ownShare === null ? "sin datos" : whole(p.ownShare),
					])}
				/>
			</Section>

			<Section id="beneficios" heading="Los beneficios impositivos">
				<p>
					La Nación también deja de cobrar impuestos para promover una actividad o un lugar. El Ministerio de Economía lo llama gasto tributario y lo estima cada
					año. Estos son los beneficios para los chicos y los que dependen del lugar, según lo estimado para {TAX_BREAKS_YEAR}:
				</p>
				<DataTable
					caption={`Lo que la Nación estima dejar de cobrar en ${TAX_BREAKS_YEAR} por cada beneficio, en pesos de ese año y en porcentaje del PBI. Estimación de septiembre de 2025.`}
					columns={["Beneficio", "Para quién", `Estimado ${TAX_BREAKS_YEAR}`, "Del PBI"]}
					rows={TAX_BREAKS.map((t) => [t.name, t.who, pesosFromMillions(t.millions), `${t.gdp} %`])}
				/>
				<p>
					El régimen de Tierra del Fuego le cuesta a la Nación más que la Ley PyME para todas las pymes del país: {pesosFromMillions(TDF.millions)} contra{" "}
					{pesosFromMillions(LEY_PYME.millions)}. Dividido por los {miles(tdf.population)} habitantes de la provincia, son{" "}
					{pesosPerHead((TDF.millions * 1e6) / tdf.population)} por persona. Y Tierra del Fuego es, además, la provincia que más recibe de la Nación por habitante.
				</p>
				<p>
					Para las pymes de cualquier provincia, el beneficio más grande es el de la Ley PyME: las que tienen el certificado MiPyME descuentan de Ganancias lo que
					pagaron de impuesto al cheque. El Monotributo es el más grande de todos, pero es para los contribuyentes chicos, no solo para las pymes.
				</p>
			</Section>

			<Section id="rigi" heading="Y el RIGI">
				<p>
					El{" "}
					<Link href="/blog/proyectos-del-rigi" className="underline underline-offset-2">
						RIGI
					</Link>{" "}
					también es un beneficio impositivo, pero para proyectos de más de US$ 200 millones. Los 31 aprobados están casi todos en la cordillera, la Puna y Vaca
					Muerta, lejos de donde se juntan las pymes.
				</p>
			</Section>

			<Section id="como-lo-arme" heading="Cómo lo armé">
				<p>
					Las pymes por provincia son las del Observatorio de Empleo y Dinámica Empresarial del Ministerio de Trabajo para 2024, que cuenta empresas privadas con
					empleados registrados. Una empresa con empleados en dos provincias cuenta en las dos, por eso hablamos de unas{" "}
					{miles(Math.round(TOTAL / 1000) * 1000)} y no de un número exacto. Para la población usé el Censo 2022, con los 24 partidos del Gran Buenos Aires
					aparte del resto de la provincia.
				</p>
				<p>
					El mapa sale de la base del CEP XXI, que ubica cada local de cada empresa con empleados ({MAP_YEAR}, la más nueva). Sumé los empleados de todos los
					locales de cada empresa y me quedé con las que tienen menos de 200, así una sucursal de una cadena grande no cuenta como pyme. Es una estimación: la
					base da rangos de empleados, no el número exacto, ni las ventas.
				</p>
				<p>
					Los impuestos y las transferencias son las planillas del Ministerio de Economía para 2025: lo que cobró cada provincia con sus impuestos (actualizado en
					junio de 2026) y lo que le giró la Nación por ley, con la coparticipación y las compensaciones del Consenso Fiscal (provisorio, al 30 de diciembre de
					2025). Ahí la provincia de Buenos Aires va entera. Las alícuotas son las que el mismo ministerio arma con las leyes de cada provincia, y los
					beneficios, su estimación del gasto tributario para {TAX_BREAKS_YEAR}.
				</p>
			</Section>

			<Faq items={seo.faq ?? []} />
		</ContentShell>
	)
}

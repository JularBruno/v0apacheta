import Link from "next/link"
import ContentShell from "@/components/content/content-shell"
import { Section, Summary } from "@/components/content/blocks"
import GloboLuna from "@/components/globo-luna/globo-luna"
import { argClock, story } from "@/components/globo-luna/luna-model"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

// A first draft around the GloboLuna: the globe and the night step by step. The times come from the same
// model the animation uses (components/globo-luna/luna-model.ts), worked out at build time.
const beats = story()
const [rise22, full, sunset24, rise24, , top] = beats
const clock = (t: number) => argClock(t).time

const seo: ContentSeo = {
	summary: `En Nochebuena la Luna llena todavía está, pero sale tarde: en Córdoba se pone el Sol a las ${clock(sunset24.t)} y la Luna recién asoma a las ${clock(rise24.t)}, bajita, por el noreste. En diciembre la Luna llena queda del lado opuesto al Sol, muy al norte: su camino sobre la Tierra pasa por el Caribe y nunca por arriba de la Argentina.`,
	sources: [
		{ name: "NASA: fases de la Luna, 2001 a 2100", url: "https://eclipse.gsfc.nasa.gov/phase/phases2001.html" },
		{ name: "Natural Earth: países", url: "https://www.naturalearthdata.com/" },
		{ name: "Georef (IGN y datos.gob.ar): provincias", url: "https://datosgobar.github.io/georef-ar-api/" },
	],
}

export default function LunaNochebuenaPage() {
	return (
		<ContentShell meta={meta} seo={seo} hero={<GloboLuna />}>
			<p className="text-lg">
				El martes 22, a las {clock(rise22.t)}, la Luna salió casi llena cuando todavía era de día. En Nochebuena, en cambio, se pone
				el Sol y no está. El globo de arriba muestra por qué: el camino que hace la Luna sobre la Tierra, hora por hora.
			</p>
			<Summary text={seo.summary} />

			<Section id="que-ves" heading="Qué estás viendo">
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>El punto brillante sobre la Tierra</strong> es el lugar que tiene a la Luna justo arriba de la cabeza. La línea
						dorada es el camino que va dejando; la punteada, el que le falta.
					</li>
					<li>
						<strong>El círculo punteado blanco</strong> encierra todos los lugares donde la Luna está sobre el horizonte. Cuando
						Córdoba queda adentro, la Luna se ve desde ahí.
					</li>
					<li>
						<strong>La sombra</strong> es la noche, que avanza con el Sol. La parte de la noche que queda adentro del círculo es la
						que tiene luz de Luna.
					</li>
					<li>
						<strong>El cuadrito de arriba a la derecha</strong> es el cielo de Córdoba mirando al norte: el este a la derecha, el
						oeste a la izquierda.
					</li>
				</ul>
			</Section>

			<Section id="paso-a-paso" heading="La noche, paso a paso">
				<ul className="list-disc space-y-2 pl-5">
					{beats.map((b) => (
						<li key={b.t}>
							<strong>{b.title}.</strong> {b.text}
						</li>
					))}
				</ul>
				<p>
					La luna llena exacta fue el miércoles 23 a las {clock(full.t)}. Cada día la Luna sale unos 50 minutos más tarde que el
					anterior, y en Nochebuena eso alcanza para que el Sol se vaya antes. A las {clock(top.t)} llega a lo más alto de la
					noche, y ni siquiera ahí pasa por arriba nuestro.
				</p>
			</Section>

			<Section id="por-que-al-norte" heading="Por qué pasa tan al norte">
				<p>
					La Luna llena está siempre del lado opuesto al Sol. En diciembre el Sol anda por el sur, sobre el trópico de Capricornio,
					así que la Luna llena anda por el norte, a la altura del Caribe y de México. Por eso en verano la luna llena pasa baja y en
					invierno sube alto. En{" "}
					<Link href="/blog/el-sol-y-la-luna-en-el-cielo" className="text-primary hover:underline">
						Por dónde se mueven el Sol y la Luna en el cielo
					</Link>{" "}
					está el mapa del cielo para cualquier fecha.
				</p>
			</Section>
		</ContentShell>
	)
}

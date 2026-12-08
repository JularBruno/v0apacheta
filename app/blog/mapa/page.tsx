import ContentShell from "@/components/content/content-shell"
import { Section, Summary } from "@/components/content/blocks"
import Globo from "@/components/globo/globo"
import { buildMetadata } from "@/lib/content/seo"
import type { ContentSeo } from "@/lib/content/types"
import { meta } from "./meta"

export const dynamic = "force-static"

export function generateMetadata() {
	return buildMetadata(meta)
}

const seo: ContentSeo = {
	summary:
		"Un globo de Argentina y sus vecinos para recorrer arrastrándolo: las provincias, el relieve de la cordillera a la llanura, los lagos y ríos principales y la profundidad del mar.",
	sources: [
		{ name: "Natural Earth: países, lagos y ríos", url: "https://www.naturalearthdata.com/" },
		{ name: "Georef (IGN y datos.gob.ar): provincias", url: "https://datosgobar.github.io/georef-ar-api/" },
		{ name: "AWS Terrain Tiles: altura y profundidad", url: "https://registry.opendata.aws/terrain-tiles/" },
	],
}

export default function MapaPage() {
	return (
		<ContentShell meta={meta} seo={seo}>
			<Summary text={seo.summary} />

			<Section id="el-mapa" heading="El mapa">
				<p>
					Arrastralo para girarlo; si lo soltás con envión, sigue un poco solo. Con el teclado, las flechas lo mueven, y{" "}
					<strong>Volver al centro</strong> lo deja otra vez sobre Argentina.
				</p>
				<Globo />
			</Section>

			<Section id="como-leerlo" heading="Cómo leerlo">
				<ul className="list-disc space-y-2 pl-5">
					<li>
						<strong>Tierra:</strong> cuanto más oscuro el marrón, más alto. Hay un escalón en los 300, 800, 1.500, 2.500 y 3.500
						metros.
					</li>
					<li>
						<strong>Mar:</strong> el celeste claro es la plataforma continental, hasta unos 200 metros de profundidad; después el
						fondo baja a 2.000, a 4.000 y más.
					</li>
					<li>
						<strong>Agua dulce:</strong> los lagos y los ríos principales van en azul.
					</li>
					<li>
						<strong>Países:</strong> Argentina en ocre, con sus provincias separadas por líneas punteadas; los vecinos, en crema.
					</li>
				</ul>
			</Section>
		</ContentShell>
	)
}

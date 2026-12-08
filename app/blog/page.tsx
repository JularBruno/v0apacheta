import type { Metadata } from "next"
import CommunitySection from "@/components/content/community-section"
import ContentIndexLayout from "@/components/content/index-layout"
import NotebookIndex from "@/components/content/notebook-index"
import { listByKind } from "@/lib/content/registry"
import { buildPageMetadata } from "@/lib/content/seo"

export const dynamic = "force-static"

export const metadata: Metadata = buildPageMetadata({
	title: "Cuadernito",
	socialTitle: "Cuadernito | Apacheta",
	description: "El Cuadernito de Apacheta: economía explicada simple, finanzas personales y novedades de la app, para Argentina.",
	path: "/blog",
})

export default function BlogIndexPage() {
	const posts = listByKind("post")

	return (
		<ContentIndexLayout
			section="post"
			title="Cuadernito de Apacheta"
			intro="Economía explicada simple, finanzas personales y novedades de la app, pensado para Argentina."
		>
			{posts.length === 0 ? (
				<p className="text-muted-foreground">Pronto vas a encontrar artículos acá.</p>
			) : (
				<section aria-labelledby="indice-heading">
					<h2 id="indice-heading" className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
						Índice
					</h2>
					<NotebookIndex posts={posts} />
				</section>
			)}
			<CommunitySection />
		</ContentIndexLayout>
	)
}

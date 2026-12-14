import type { Metadata } from "next"
import Link from "next/link"
import Breadcrumbs from "@/components/content/breadcrumbs"
import { caveat } from "@/components/content/caveat"
import CommunitySection from "@/components/content/community-section"
import CuadernitoIndex from "@/components/content/cuadernito-index"
import JsonLd from "@/components/content/json-ld"
import { listByKind } from "@/lib/content/registry"
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/content/seo"
import { sectionCrumbs } from "@/lib/content/urls"

export const dynamic = "force-static"

export const metadata: Metadata = buildPageMetadata({
	title: "Cuadernito",
	socialTitle: "Cuadernito | Apacheta",
	description: "El Cuadernito de Apacheta: economía explicada simple, finanzas personales y novedades de la app, para Argentina.",
	path: "/blog",
})

/** The Cuadernito's index: the parchment header with its tabs, then a plain list of posts and Comunidad. */
export default function BlogIndexPage() {
	const crumbs = sectionCrumbs("post")

	return (
		<div className="min-h-screen bg-background">
			<CuadernitoIndex
				posts={listByKind("post")}
				brand={
					<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
						<p className={`${caveat.className} text-[40px] font-bold leading-none text-[#2d1a0e]`}>Cuadernito</p>
						<p className="text-[13px] text-[#5a4636]">
							Parte de{" "}
							<Link href="/" className="font-bold text-[#2d1a0e] hover:underline">
								Apacheta
							</Link>
							, la app de finanzas personales para Argentina.
						</p>
					</div>
				}
				intro={
					<>
						<Breadcrumbs crumbs={crumbs} />
						<h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Cuadernito</h1>
					</>
				}
				after={
					<div className="mt-14">
						<CommunitySection />
					</div>
				}
			/>
			<JsonLd data={[breadcrumbJsonLd(crumbs)]} />
		</div>
	)
}

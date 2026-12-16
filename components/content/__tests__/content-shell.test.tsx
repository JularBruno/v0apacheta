import { render, screen, within } from "@testing-library/react"
import ContentShell from "@/components/content/content-shell"
import { makeMeta } from "@/lib/content/__fixtures__/meta"

jest.mock("@/lib/content/registry", () => {
	const { makeMeta, makeTool } = jest.requireActual("@/lib/content/__fixtures__/meta")
	return {
		entries: [
			makeMeta({ slug: "otro-post", title: "Otro post", publishedAt: "2026-08-01" }),
			makeTool({ slug: "calculadora", title: "Calculadora de ejemplo" }),
		],
	}
})

const seo = { summary: "Resumen.", sources: [{ name: "INDEC", url: "https://www.indec.gob.ar/" }] }

function jsonLdTypes(container: HTMLElement) {
	return Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map(
		(script) => JSON.parse(script.textContent ?? "{}")["@type"],
	)
}

describe("ContentShell", () => {
	test("a post opens with the Cuadernito bar, outside the article: back to the index from anywhere, plus Apacheta, the app and the portfolio", () => {
		const { container } = render(
			<ContentShell meta={makeMeta()} seo={seo}>
				<p>Cuerpo</p>
			</ContentShell>,
		)
		const header = container.querySelector('[data-variant="header"]') as HTMLElement
		expect(header).not.toBeNull()
		expect(header.className).toMatch(/sticky/)
		expect(container.querySelector("article")).not.toContainElement(header)
		expect(container.querySelector("aside")).not.toContainElement(header)
		expect(within(header).getByRole("link", { name: "Cuadernito" })).toHaveAttribute("href", "/blog")
		expect(within(header).getByRole("link", { name: "Índice" })).toHaveAttribute("href", "/blog")
		expect(within(header).getByRole("link", { name: "Apacheta" })).toHaveAttribute("href", "/")
		expect(within(header).getByRole("link", { name: "Comenzá tu camino" })).toHaveAttribute("href", "/onboarding")
		const portfolio = within(header).getByRole("link", { name: "Mi portfolio" })
		expect(portfolio).toHaveAttribute("href", "/brunojular")
		expect(portfolio).toHaveAttribute("data-portfolio-link", "post-bar")
	})

	test("a tool keeps the Apacheta trail header", () => {
		const { container } = render(<ContentShell meta={makeMeta({ kind: "tool", category: undefined })} seo={seo}>x</ContentShell>)
		const header = container.querySelector('[data-variant="header"]') as HTMLElement
		expect(within(header).getByText("Apacheta", { selector: "p" })).toBeInTheDocument()
		expect(within(header).getByRole("link", { name: "Doná a Apacheta" })).toHaveAttribute("href", "/donaciones")
		expect(within(header).queryByRole("link", { name: "Cuadernito" })).toBeNull()
		expect(container.querySelector("[data-portfolio-link]")).toBeNull()
	})

	test("the header comes before the page content", () => {
		const { container } = render(<ContentShell meta={makeMeta()} seo={seo}>x</ContentShell>)
		const header = container.querySelector('[data-variant="header"]') as HTMLElement
		const h1 = container.querySelector("h1") as HTMLElement
		expect(header.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
	})

	test("the header adds no heading, so the h1 stays the first heading on the page", () => {
		const { container } = render(<ContentShell meta={makeMeta()} seo={seo}>x</ContentShell>)
		const first = container.querySelector("h1, h2, h3") as HTMLElement
		expect(first.tagName).toBe("H1")
	})

	test("uses the tool hosting line for tools", () => {
		render(<ContentShell meta={makeMeta({ kind: "tool", category: undefined })} seo={seo}>x</ContentShell>)
		expect(screen.getByText(/Esta herramienta está publicada en/)).toBeInTheDocument()
	})

	test("has exactly one h1 (the title) and puts children inside the article", () => {
		const { container } = render(
			<ContentShell meta={makeMeta({ title: "Mi título" })} seo={seo}>
				<p>Cuerpo</p>
			</ContentShell>,
		)
		const h1s = container.querySelectorAll("h1")
		expect(h1s).toHaveLength(1)
		expect(h1s[0]).toHaveTextContent("Mi título")
		expect(within(container.querySelector("article") as HTMLElement).getByText("Cuerpo")).toBeInTheDocument()
	})

	test("renders visible breadcrumbs ending at the current page", () => {
		render(<ContentShell meta={makeMeta({ title: "Mi título" })} seo={seo}>x</ContentShell>)
		const nav = screen.getByRole("navigation", { name: "Breadcrumb" })
		expect(within(nav).getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/blog")
		expect(within(nav).queryByRole("link", { name: "Cuadernito" })).toBeNull()
		expect(within(nav).getByText("Mi título")).toHaveAttribute("aria-current", "page")
	})

	test("sidebar aside links related entries and is not inside the article", () => {
		const { container } = render(<ContentShell meta={makeMeta()} seo={seo}>x</ContentShell>)
		const aside = container.querySelector("aside") as HTMLElement
		expect(within(aside).getByRole("link", { name: /Otro post/ })).toHaveAttribute("href", "/blog/otro-post")
		expect(within(aside).getByRole("link", { name: /Calculadora de ejemplo/ })).toHaveAttribute(
			"href",
			"/herramientas/calculadora",
		)
		expect(container.querySelector("article")).not.toContainElement(aside)
	})

	test("a post leads to the portfolio: in the bar and in a card after the body, before the sources; no donation", () => {
		const { container } = render(<ContentShell meta={makeMeta()} seo={seo}>x</ContentShell>)
		expect(screen.queryByRole("link", { name: /Doná/ })).toBeNull()
		expect(screen.queryByText(/Te sirvió este contenido/)).toBeNull()
		const card = screen.getByRole("region", { name: "Mi portfolio" })
		expect(card.tagName).toBe("SECTION")
		expect(within(card).getByText("¡Qué bueno que llegaste al final! Podés revisar mi portfolio de software.")).toBeInTheDocument()
		const link = within(card).getByRole("link", { name: "Ver mi portfolio" })
		expect(link).toHaveAttribute("href", "/brunojular")
		expect(link).toHaveAttribute("data-portfolio-link", "post-end")
		expect(within(card).queryByRole("heading")).toBeNull()
		const article = container.querySelector("article") as HTMLElement
		expect(article).toContainElement(card)
		const sources = within(article).getByRole("heading", { name: "Fuentes" })
		expect(card.compareDocumentPosition(sources) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		expect(container.querySelector("aside")).not.toContainElement(card)
	})

	test("a post can put blocks after the portfolio card, still before the sources", () => {
		const { container } = render(
			<ContentShell meta={makeMeta()} seo={seo} afterPortfolio={<p>Preguntas al final</p>}>
				<p>Cuerpo del post</p>
			</ContentShell>,
		)
		const card = screen.getByRole("region", { name: "Mi portfolio" })
		const body = screen.getByText("Cuerpo del post")
		const after = screen.getByText("Preguntas al final")
		const article = container.querySelector("article") as HTMLElement
		const sources = within(article).getByRole("heading", { name: "Fuentes" })
		expect(body.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		expect(card.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		expect(after.compareDocumentPosition(sources) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		expect(article).toContainElement(after)
	})

	test("a tool keeps one donation CTA, in the header, and no portfolio card", () => {
		const { container } = render(<ContentShell meta={makeMeta({ kind: "tool", category: undefined })} seo={seo}>x</ContentShell>)
		const donate = screen.getAllByRole("link", { name: /Doná/ })
		expect(donate).toHaveLength(1)
		expect(container.querySelector('[data-variant="header"]')).toContainElement(donate[0])
		expect(screen.queryByRole("region", { name: "Mi portfolio" })).toBeNull()
	})

	test("ends with the Comunidad section after the article, and the header's Ver redes link jumps to it", () => {
		const { container } = render(<ContentShell meta={makeMeta()} seo={seo}>x</ContentShell>)
		expect(container.querySelectorAll("#comunidad")).toHaveLength(1)
		const section = container.querySelector("main #comunidad") as HTMLElement
		expect(section.tagName).toBe("SECTION")
		const article = container.querySelector("article") as HTMLElement
		expect(article.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		expect(article).not.toContainElement(section)
		const header = container.querySelector('[data-variant="header"]') as HTMLElement
		expect(within(header).getByRole("link", { name: /Ver redes/ })).toHaveAttribute("href", "#comunidad")
	})

	test("shows Actualizado with publishedAt when there is no updatedAt, and no Publicado line", () => {
		const { container } = render(<ContentShell meta={makeMeta({ publishedAt: "2026-09-01" })} seo={seo}>x</ContentShell>)
		expect(screen.getByText(/Actualizado el 1 de septiembre de 2026/)).toBeInTheDocument()
		expect(screen.queryByText(/Publicado el/)).not.toBeInTheDocument()
		const article = JSON.parse(
			container.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}",
		)
		expect(article.dateModified).toBe("2026-09-01")
	})

	test("shows both Publicado and Actualizado when updatedAt is set", () => {
		render(
			<ContentShell meta={makeMeta({ publishedAt: "2026-09-01", updatedAt: "2026-09-20" })} seo={seo}>
				x
			</ContentShell>,
		)
		expect(screen.getByText(/Publicado el 1 de septiembre de 2026/)).toBeInTheDocument()
		expect(screen.getByText(/Actualizado el 20 de septiembre de 2026/)).toBeInTheDocument()
	})

	test("renders sources and the fixed disclaimer in the article footer", () => {
		const { container } = render(<ContentShell meta={makeMeta()} seo={seo}>x</ContentShell>)
		const footer = container.querySelector("article footer") as HTMLElement
		const source = within(footer).getByRole("link", { name: "INDEC" })
		expect(source).toHaveAttribute("href", "https://www.indec.gob.ar/")
		expect(within(footer).getByText(/no constituye asesoramiento financiero/)).toBeInTheDocument()
	})

	test("emits Article + BreadcrumbList JSON-LD, plus FAQPage only with a faq", () => {
		const plain = render(<ContentShell meta={makeMeta()} seo={seo}>x</ContentShell>)
		expect(jsonLdTypes(plain.container)).toEqual(["Article", "BreadcrumbList"])
		plain.unmount()
		const withFaq = render(
			<ContentShell meta={makeMeta()} seo={{ ...seo, faq: [{ question: "¿Q?", answer: "A." }] }}>
				x
			</ContentShell>,
		)
		expect(jsonLdTypes(withFaq.container)).toEqual(["Article", "BreadcrumbList", "FAQPage"])
	})

	test("renders for a page whose meta is not in the registry", () => {
		render(<ContentShell meta={makeMeta({ slug: "no-registrada" })} seo={seo}>x</ContentShell>)
		expect(screen.getByRole("link", { name: /Otro post/ })).toBeInTheDocument()
	})

	test("throws a clear error for invalid meta or seo (fails the static build)", () => {
		expect(() => ContentShell({ meta: makeMeta({ slug: "ejemplo", title: "x".repeat(61) }), seo, children: null })).toThrow(
			/Invalid content meta for slug "ejemplo"/,
		)
		expect(() => ContentShell({ meta: makeMeta(), seo: { ...seo, sources: [] }, children: null })).toThrow(/Invalid seo/)
	})
})

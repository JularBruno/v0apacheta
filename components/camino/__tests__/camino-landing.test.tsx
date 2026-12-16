import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import CaminoLanding from "../camino-landing"
import { CHAPTERS, CLOSING, FORK, HERO, STOPS } from "@/lib/trail/chapters"

// jsdom implements no SVG geometry; useTrail must bail out cleanly, not throw.
test("renders without SVG geometry APIs", () => {
	expect(() => render(<CaminoLanding />)).not.toThrow()
})

test("shows the hero and its call to action", () => {
	render(<CaminoLanding />)
	expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO.title)
	expect(screen.getAllByRole("link", { name: new RegExp(HERO.cta, "i") }).length).toBeGreaterThan(0)
})

test("renders every chapter as a station", () => {
	render(<CaminoLanding />)
	for (const chapter of CHAPTERS) {
		// the fork's places stay in the page while hidden
		expect(screen.getByRole("heading", { level: 2, name: chapter.place, hidden: true })).toBeInTheDocument()
		expect(screen.getByText(chapter.title)).toBeInTheDocument()
	}
	expect(document.querySelectorAll("[data-station]")).toHaveLength(STOPS.length)
	expect(document.querySelectorAll("[data-cairn]")).toHaveLength(CHAPTERS.length)
})

test("the trail opens at Casas nuevas, with its drawing above the card", () => {
	render(<CaminoLanding />)
	const first = document.querySelector<HTMLElement>("[data-station]")!
	expect(within(first).getByRole("heading", { level: 2 })).toHaveTextContent("Casas nuevas")
	const art = first.querySelector("img")!
	expect(art).toHaveAttribute("src", "/scenery/milestones/casas-nuevas.webp")
	expect(art.compareDocumentPosition(first.querySelector("[data-card]")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test("the trail forks once, into the routes with and without debts", () => {
	const forks = STOPS.filter((stop) => stop.length > 1)
	expect(forks).toHaveLength(1)
	expect(forks[0].map((chapter) => chapter.route)).toEqual(["Sin deudas", "Con deudas"])
})

test("the fork's sign starts on Sí and shows only the picked side", async () => {
	const user = userEvent.setup()
	render(<CaminoLanding />)
	const sign = screen.getByRole("group", { name: FORK.question })
	const no = within(sign).getByRole("button", { name: "No: Sendero Norte" })
	const yes = within(sign).getByRole("button", { name: "Sí: La cuesta del perro" })
	const shown = (place: string) => screen.queryByRole("heading", { level: 2, name: place })
	expect(yes).toHaveAttribute("aria-pressed", "true")
	expect(no).toHaveAttribute("aria-pressed", "false")
	expect(shown("La cuesta del perro")).toBeInTheDocument()
	expect(shown("Sendero Norte")).not.toBeInTheDocument()
	// the places never say "con/sin deudas"
	expect(screen.queryByText(/con deudas|sin deudas/i)).not.toBeInTheDocument()

	// switching waits a moment, with a cairn stacking up, before the other side shows
	await user.click(no)
	expect(no).toHaveAttribute("aria-pressed", "true")
	expect(yes).toHaveAttribute("aria-pressed", "false")
	expect(screen.getByRole("status")).toHaveTextContent(FORK.switching)
	expect(await screen.findByRole("heading", { level: 2, name: "Sendero Norte" })).toBeInTheDocument()
	expect(shown("La cuesta del perro")).not.toBeInTheDocument()
	expect(screen.getByRole("status")).toBeEmptyDOMElement()

	await user.click(yes)
	expect(await screen.findByRole("heading", { level: 2, name: "La cuesta del perro" })).toBeInTheDocument()
	expect(shown("Sendero Norte")).not.toBeInTheDocument()
})

test("the trail ends at the summit, with the closing title and the call to start below it", () => {
	render(<CaminoLanding />)
	const summit = document.querySelector("[data-trail] [data-trail-end] img")!
	expect(summit).toHaveAttribute("src", CLOSING.art.src)
	const closing = document.getElementById("empezar")!
	expect(summit.compareDocumentPosition(closing) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
	expect(within(closing).getByRole("heading", { level: 2 })).toHaveTextContent(CLOSING.title)
	expect(within(closing).getByRole("link", { name: new RegExp(CLOSING.cta) })).toHaveAttribute("href", "/onboarding")
})

test("under the call to start, it says who made it, with a link to the portfolio", () => {
	render(<CaminoLanding />)
	const closing = document.getElementById("empezar")!
	const link = within(closing).getByRole("link", { name: new RegExp(CLOSING.portfolio) })
	expect(link).toHaveAttribute("href", "/brunojular")
	expect(link).toHaveAttribute("data-portfolio-link", "landing-end")
	expect(within(closing).getByRole("link", { name: new RegExp(CLOSING.cta) }).compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import StepSheet, { type SheetStep } from "../step-sheet"
import { useStepValidation } from "@/lib/hooks/use-step-validation"

jest.mock("@/lib/hooks/use-step-validation", () => ({ useStepValidation: jest.fn() }))
jest.mock("@/components/notifications/subscription-notification-button", () => () => <button>Activar avisos</button>)
jest.mock("@/components/pwa/install-app-button", () => ({ InstallAppButton: () => <button>Instalar</button> }))

const validation = useStepValidation as jest.Mock

const step = (over: Partial<SheetStep> = {}): SheetStep => ({
	id: "1.3",
	number: "1.3",
	title: "Traé tu plata de antes",
	lead: "Elegí una: importar tu Excel, migrar con IA o poner tu saldo actual.",
	body: "No podés mejorar lo que no ves.",
	ifStuck: "Empezá por el saldo.",
	kind: "hacer",
	confirm: { check: "hasMoney", hint: "Se habilita cuando hay movimientos o un saldo cargado.", buttons: ["Arranco de cero"] },
	tools: [{ label: "Importar desde Excel", href: "/dashboard/importar" }],
	status: "unlocked",
	type: "major",
	...over,
})

function show(s: SheetStep, extra: Partial<Parameters<typeof StepSheet>[0]> = {}) {
	const onComplete = jest.fn()
	render(<StepSheet step={s} state="open" mode="current" onToggle={jest.fn()} onBack={jest.fn()} onComplete={onComplete} {...extra} />)
	return { onComplete }
}

beforeEach(() => validation.mockReturnValue({ valid: false, isLoading: false }))

test("a step shows what to do, its lesson, its links and what to do if it doesn't work out", () => {
	show(step())
	expect(screen.getByText("Paso 1.3")).toBeInTheDocument()
	expect(screen.getByText("Hacer")).toBeInTheDocument()
	expect(screen.getByText(/Elegí una: importar/)).toBeInTheDocument()
	expect(screen.getByText("No podés mejorar lo que no ves.")).toBeInTheDocument()
	expect(screen.getByRole("link", { name: /Importar desde Excel/ })).toHaveAttribute("href", "/dashboard/importar")
	expect(screen.getByText("Si no sale")).toBeInTheDocument()
})

test("while the app doesn't see it, Continuar waits and says why; the person can still say so", async () => {
	const { onComplete } = show(step())
	expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled()
	expect(screen.getByText(/Se habilita cuando hay movimientos/)).toBeInTheDocument()
	await userEvent.click(screen.getByRole("button", { name: "Arranco de cero" }))
	expect(onComplete).toHaveBeenCalledWith("1.3")
})

test("once the app sees it, Continuar goes on", async () => {
	validation.mockReturnValue({ valid: true, isLoading: false })
	const { onComplete } = show(step())
	expect(screen.queryByText(/Se habilita/)).not.toBeInTheDocument()
	await userEvent.click(screen.getByRole("button", { name: /Continuar/ }))
	expect(onComplete).toHaveBeenCalledWith("1.3")
})

test("a step the person confirms has their words as the main button", async () => {
	const { onComplete } = show(step({ id: "4.1", confirm: { buttons: ["Entendido"] } }))
	expect(screen.queryByRole("button", { name: /Continuar/ })).not.toBeInTheDocument()
	await userEvent.click(screen.getByRole("button", { name: "Entendido" }))
	expect(onComplete).toHaveBeenCalledWith("4.1")
})

test("the sign at the fork shows the side Patrimonio picked, and the way to switch", async () => {
	const onSwitch = jest.fn()
	const q = step({ id: "pregunta", number: undefined, title: "¿Tenés deudas?", kind: undefined, confirm: undefined, tools: undefined, type: "question" })
	const places = { A: "Sendero Norte", B: "La cuesta del perro" }
	render(
		<StepSheet step={{ ...q, status: "completed" }} state="open" mode="review" onToggle={jest.fn()} onBack={jest.fn()} onComplete={jest.fn()} fork={{ route: "B", places, onSwitch }} />,
	)
	expect(screen.getByText("Bifurcación")).toBeInTheDocument()
	expect(screen.queryByRole("button", { name: /^Sí/ })).not.toBeInTheDocument()
	expect(screen.getByText(/Vas por La cuesta del perro/)).toBeInTheDocument()
	await userEvent.click(screen.getByRole("button", { name: "Cambiar a Sendero Norte" }))
	expect(onSwitch).toHaveBeenCalledWith("A")
})

test("while the fork reads Patrimonio, the step waits", () => {
	validation.mockReturnValue({ valid: true, isLoading: false })
	show(step({ id: "1.7" }), { busy: true })
	expect(screen.getByRole("button", { name: "Mirando tu Patrimonio…" })).toBeDisabled()
	expect(screen.getByRole("button", { name: "Arranco de cero" })).toBeDisabled()
})

test("a stage's header has nothing to complete", () => {
	show(step({ id: "la-vertiente", number: undefined, kind: undefined, confirm: undefined, type: "chapter", status: "completed" }), { mode: "review" })
	expect(screen.getByText("Etapa")).toBeInTheDocument()
	expect(screen.queryByRole("button", { name: /Continuar/ })).not.toBeInTheDocument()
	expect(screen.getByText("← Volver al paso actual")).toBeInTheDocument()
})

test("a step reads in order: what to do and its buttons on top, then the lesson and what if it doesn't work out", () => {
	show(step())
	const text = screen.getByTestId("sheet-scroll").textContent ?? ""
	const at = (s: string) => text.indexOf(s)
	expect(at("Traé tu plata de antes")).toBeLessThan(at("Elegí una: importar"))
	expect(at("Elegí una: importar")).toBeLessThan(at("Arranco de cero"))
	expect(at("Arranco de cero")).toBeLessThan(at("Para entender"))
	expect(at("Para entender")).toBeLessThan(at("No podés mejorar"))
	expect(at("No podés mejorar")).toBeLessThan(at("Si no sale"))
	// one card that scrolls as a whole: the buttons scroll with the text
	expect(screen.getByTestId("sheet-scroll")).toContainElement(screen.getByRole("button", { name: "Arranco de cero" }))
})

test("half-open, a tap on the card's text opens it; links still go where they go", async () => {
	const onToggle = jest.fn()
	render(<StepSheet step={step()} state="peek" mode="current" onToggle={onToggle} onBack={jest.fn()} onComplete={jest.fn()} />)
	await userEvent.click(screen.getByRole("heading", { name: "Traé tu plata de antes" }))
	expect(onToggle).toHaveBeenCalledTimes(1)
	await userEvent.click(screen.getByText("Paso 1.3"))
	expect(onToggle).toHaveBeenCalledTimes(2)
	await userEvent.click(screen.getByRole("link", { name: /Importar desde Excel/ }))
	expect(onToggle).toHaveBeenCalledTimes(2)
})

test("open, a tap on the text doesn't close it", async () => {
	const onToggle = jest.fn()
	render(<StepSheet step={step()} state="open" mode="current" onToggle={onToggle} onBack={jest.fn()} onComplete={jest.fn()} />)
	await userEvent.click(screen.getByRole("heading", { name: "Traé tu plata de antes" }))
	expect(onToggle).not.toHaveBeenCalled()
})

test("installing the app is the main button until the app sees it, and you can go on without it", async () => {
	const install = step({
		id: "1.1",
		number: "1.1",
		title: "Instalá la app",
		component: "install-app",
		confirm: { check: "installed", hint: "Se habilita cuando abrís Apacheta desde el ícono.", buttons: ["Continuar sin instalar"] },
		tools: undefined,
	})
	const { onComplete } = show(install)
	expect(screen.getByRole("button", { name: "Instalar" })).toBeInTheDocument()
	// no second "Continuar" that waits, and no hint competing with the install button
	expect(screen.queryByRole("button", { name: /^Continuar$/ })).not.toBeInTheDocument()
	expect(screen.queryByText(/Se habilita cuando abrís/)).not.toBeInTheDocument()
	await userEvent.click(screen.getByRole("button", { name: "Continuar sin instalar" }))
	expect(onComplete).toHaveBeenCalledWith("1.1")
})

test("once installed, the install step goes on with Continuar", () => {
	validation.mockReturnValue({ valid: true, isLoading: false })
	show(step({ id: "1.1", number: "1.1", component: "install-app", confirm: { check: "installed", buttons: ["Continuar sin instalar"] } }))
	expect(screen.queryByRole("button", { name: "Instalar" })).not.toBeInTheDocument()
	expect(screen.getByRole("button", { name: /^Continuar$/ })).toBeEnabled()
})

test("the notices step leads with turning them on, and Continuar shows once they're on", () => {
	const notices = step({
		id: "1.2",
		number: "1.2",
		title: "Activá los avisos",
		component: "notification-button",
		confirm: { check: "notifications", hint: "Se habilita cuando activás los avisos.", buttons: ["Ahora no"] },
		tools: undefined,
	})
	show(notices)
	expect(screen.getByRole("button", { name: "Activar avisos" })).toBeInTheDocument()
	expect(screen.queryByRole("button", { name: /^Continuar$/ })).not.toBeInTheDocument()
	expect(screen.queryByText(/Se habilita cuando activás/)).not.toBeInTheDocument()
	expect(screen.getByRole("button", { name: "Ahora no" })).toBeInTheDocument()
})

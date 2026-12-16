// @jest-environment jsdom
import { createRef } from "react"
import { render } from "@testing-library/react"

import { Fire, FLAME_SIZE, kickEnvelope, type FireHandle } from "../fire"

describe("Fire", () => {
	it("shows the still night picture, carrying the habit level for its CSS", () => {
		const { container } = render(<Fire level="calm" />)
		const fire = container.firstElementChild!
		expect(fire).toHaveAttribute("data-level", "calm")
		expect(fire).toHaveAttribute("aria-hidden", "true")
		expect(container.querySelector("img")).toHaveAttribute("src", "/fogon/fogon-noche.webp")
		// no WebGL here (jsdom): the canvas never takes over
		expect(fire).not.toHaveAttribute("data-gl")
	})

	it("has no level while the numbers load (CSS dims the still to embers)", () => {
		const { container } = render(<Fire />)
		expect(container.firstElementChild).not.toHaveAttribute("data-level")
	})

	it("kick() works without WebGL: nothing throws", () => {
		const ref = createRef<FireHandle>()
		render(<Fire ref={ref} level="lit" />)
		expect(() => {
			ref.current?.kick()
			ref.current?.kick(0.7)
		}).not.toThrow()
	})

	it("a kick ducks for a beat, flares, then fades out", () => {
		expect(kickEnvelope(0.06, 1)).toBeLessThan(0)
		expect(kickEnvelope(0.34, 1)).toBeCloseTo(1)
		expect(kickEnvelope(1.5, 1)).toBeLessThan(0.1)
		expect(kickEnvelope(5, 1)).toBe(0)
		expect(kickEnvelope(-1, 1)).toBe(0)
		expect(kickEnvelope(0.34, 0.7)).toBeCloseTo(0.7)
	})

	it("the flames shrink with the habit and are gone at embers", () => {
		expect(FLAME_SIZE.lit).toBeGreaterThan(FLAME_SIZE.calm)
		expect(FLAME_SIZE.calm).toBeGreaterThan(FLAME_SIZE.low)
		expect(FLAME_SIZE.embers).toBe(0)
	})
})

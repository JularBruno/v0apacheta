/**
 * Motion for the Mochila, with no animation library: springs are simulated once and handed
 * to the Web Animations API as CSS `linear()` easings. Every animation commits its last frame
 * as inline style and then cancels itself, so nothing stays pinned by a finished animation.
 *
 * Without WAAPI (jsdom in tests) or with reduced motion, animations resolve at once and
 * `wait()` doesn't wait, so the flow is the same, only instant.
 */

export type Spring = { easing: string; duration: number }
export type Anim = { finished: Promise<void> }

function supportsLinear(): boolean {
	try {
		return typeof CSS !== "undefined" && CSS.supports("animation-timing-function", "linear(0, 1)")
	} catch {
		return false
	}
}

/** A damped spring from 0 to 1, sampled into a `linear()` easing and the time it takes to settle. */
export function spring(stiffness: number, damping: number): Spring {
	if (!supportsLinear()) return { easing: "cubic-bezier(.34, 1.45, .64, 1)", duration: 480 }
	const pts = [0]
	let x = 0
	let v = 0
	let t = 0
	const dt = 1 / 120
	while (t < 2.5) {
		v += (-stiffness * (x - 1) - damping * v) * dt
		x += v * dt
		t += dt
		pts.push(x)
		if (t > 0.2 && Math.abs(x - 1) < 0.0015 && Math.abs(v) < 0.02) break
	}
	const step = Math.max(1, Math.ceil(pts.length / 60))
	const out: number[] = []
	for (let i = 0; i < pts.length; i += step) out.push(+pts[i].toFixed(4))
	out.push(1)
	return { easing: `linear(${out.join(", ")})`, duration: Math.round(t * 1000) }
}

let cached: { SPRING: Spring; SOFT: Spring; FIRM: Spring } | null = null
/** The three springs, built on first use in the browser (CSS.supports isn't there during SSR). */
export function springs() {
	if (!cached) {
		cached = {
			SPRING: spring(260, 22), // quick, small overshoot
			SOFT: spring(180, 14), // bouncier, for things with weight
			FIRM: spring(420, 38), // fast, barely overshoots
		}
	}
	return cached
}

export function prefersReducedMotion(): boolean {
	return typeof window !== "undefined" && typeof window.matchMedia === "function"
		&& window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

const canAnimate = () => typeof Element !== "undefined" && typeof Element.prototype.animate === "function"

/** True when animations can't or shouldn't run: they then finish immediately. */
export function instant(): boolean {
	return !canAnimate() || prefersReducedMotion()
}

export function anim(node: Element | null | undefined, frames: Keyframe[], opts: KeyframeAnimationOptions = {}): Anim {
	if (!node || typeof node.animate !== "function") return { finished: Promise.resolve() }
	const o: KeyframeAnimationOptions = { duration: 400, easing: "ease", fill: "both", ...opts }
	if (prefersReducedMotion()) {
		o.duration = 1
		o.delay = 0
	}
	const a = node.animate(frames, o)
	const finished = a.finished.then(
		() => {
			try {
				a.commitStyles()
			} catch {
				// the node left the DOM mid-animation: nothing to keep
			}
			a.cancel()
		},
		() => {},
	)
	return { finished }
}

/** Cancels running animations and clears what they committed, so a node starts from its CSS again. */
export function resetMotion(nodes: Array<HTMLElement | SVGElement | null | undefined>) {
	for (const n of nodes) {
		if (!n) continue
		n.getAnimations?.().forEach((a) => a.cancel())
		n.style.transform = ""
		n.style.opacity = ""
		n.style.top = ""
	}
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, instant() ? 0 : ms))

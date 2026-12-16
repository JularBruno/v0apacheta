"use client"

import { useEffect, useImperativeHandle, useRef, type Ref } from "react"

import type { HabitLevel } from "@/lib/fogon/fogon-model"

import styles from "./fire.module.css"

/**
 * The fogón's fire: the bonfire from the "Fogón serrano" engraving, at night, alive.
 *
 * The drawing is never redrawn, only lit and moved. `scripts/fogon-art.mjs` splits it in two
 * layers: the hearth with the flames painted out, and the flames alone. A small WebGL canvas
 * puts them back together each frame:
 *
 *  - the hearth under night light: lit around the fire, falling into the dark, the light's
 *    reach breathing with a flicker;
 *  - the flames over it, licking upward: a noise field rising through them bends the engraved
 *    lines, holding still at the base and moving most at the tips. It runs at 14 frames a
 *    second, so the ink "boils" like a hand-drawn animation instead of melting;
 *  - a few sparks.
 *
 * The habit sets how big the flames stand and how far the light reaches (`level`); at
 * "Quedan brasas" only the embers glow on the bed. `kick()` is a movement logged: the fire
 * ducks for a beat and flares. Without WebGL (or before it starts) the still night picture
 * shows; with reduced motion one frame is drawn and nothing moves. Decorative only: the card
 * beside it says the same in words.
 */

export type FireHandle = {
	/** a movement was logged: the fire flares. `power` 1 for a gasto (firewood into the fire), less for an ingreso */
	kick: (power?: number) => void
}

/** the art's size (public/fogon/*.webp) and where things sit in it, as 0–1 from the top left */
const ART = { w: 500, h: 400 }
const FLAME_BASE = [0.5, 0.69] as const
const FLAME_HEIGHT = 0.54
const LIGHT_AT = [0.5, 0.52] as const

/** how big the flames stand at each level of the habit (0: only embers) */
export const FLAME_SIZE: Record<HabitLevel, number> = { lit: 1, calm: 0.74, low: 0.46, embers: 0 }
const FPS = 14

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
	vUv = vec2(aPos.x * .5 + .5, .5 - aPos.y * .5);
	gl_Position = vec4(aPos, 0., 1.);
}`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uHearth, uFlames;
uniform float uTime, uLevel, uBoost, uAspect, uFlameH;
uniform vec2 uBase, uLight;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	vec2 u = f * f * (3. - 2. * f);
	return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}

void main() {
	vec2 uv = vUv;
	float t = uTime, lv = uLevel, bo = uBoost;
	float flick = (noise(vec2(t * 3.1, 1.7)) - .5) * .6 + (noise(vec2(t * 7.3, 4.2)) - .5) * .35;

	// the hearth under night light (premultiplied: grading and glow scale with its alpha)
	vec4 hearth = texture2D(uHearth, uv);
	// the light comes from the flames, and sinks to the bed as they die down
	float d = length((uv - mix(uBase, uLight, lv)) * vec2(uAspect, 1.));
	float R = mix(.2, .58, lv) * (1. + .25 * max(bo, 0.)) * (1. + .07 * flick);
	float L = 1. - smoothstep(R * .25, R, d);
	vec3 col = mix(hearth.rgb * vec3(.2, .14, .16), hearth.rgb * vec3(1.08, .86, .64), L);
	float glow = exp(-d * d / (R * R * .12)) * .35 * (.3 + .7 * lv) * (1. + .6 * max(bo, 0.));
	col += vec3(1., .55, .2) * glow * hearth.a;
	// the embers on the bed: they carry the fire when the flames are gone, breathing slowly
	float bed = exp(-dot((uv - uBase) * vec2(uAspect * 1.3, 3.4), (uv - uBase) * vec2(uAspect * 1.3, 3.4)) / .02);
	float breath = noise(vec2(t * .8, 9.3));
	col += vec3(1., .42, .1) * bed * (.24 + .2 * breath + .1 * flick) * (1.6 - 1. * lv) * hearth.a;

	// the flames, smaller from their base as the fire gets lower, licking upward
	float s = lv * (1. + .45 * bo);
	vec4 f = vec4(0.);
	if (s > .02) {
		float sx = mix(.55, 1., min(s, 1.));
		vec2 q = vec2(uBase.x + (uv.x - uBase.x) / sx, uBase.y - (uBase.y - uv.y) / s);
		float h = clamp((uBase.y - q.y) / uFlameH, 0., 1.);
		float n1 = noise(vec2(q.x * 9., q.y * 7. + t * 2.4));
		float n2 = noise(vec2(q.x * 19. + 3., q.y * 15. + t * 4.3));
		float amp = h * h * (1. + .8 * max(bo, 0.));
		q.x += ((n1 - .5) * .05 + (n2 - .5) * .02) * amp;
		q.y += (n2 - .5) * .025 * h;
		f = texture2D(uFlames, q);
		f *= step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.);
		f.rgb *= 1.08 + .18 * flick + .25 * max(bo, 0.);
	}

	// sparks, fewer as the fire gets lower
	float sp = 0.;
	for (int i = 0; i < 12; i++) {
		float fi = float(i);
		float on = step(fi, 1. + 9. * lv + 6. * max(bo, 0.));
		float life = fract(t * (.28 + .12 * hash(vec2(fi, 1.))) + hash(vec2(fi, 2.)));
		vec2 pos = uBase + vec2((hash(vec2(fi, 3.)) - .5) * .16 + sin(t * 1.7 + fi) * .02 * life, -(.1 + life * (.5 + .2 * lv)));
		float r = .005 + .004 * hash(vec2(fi, 4.));
		sp += on * smoothstep(r, 0., length((uv - pos) * vec2(uAspect, 1.))) * (1. - life) * smoothstep(0., .1, life);
	}

	vec3 rgb = col * (1. - f.a) + f.rgb;
	float a = hearth.a + f.a * (1. - hearth.a);
	sp = min(sp, 1.);
	rgb += vec3(1., .82, .45) * sp;
	gl_FragColor = vec4(rgb, max(a, sp));
}`

type GL = {
	draw: (time: number, level: number, boost: number) => void
	resize: (w: number, h: number) => void
	dispose: () => void
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image()
		img.onload = () => resolve(img)
		img.onerror = reject
		img.src = src
	})
}

/**
 * Sets up the canvas: the two textures and the shader. Null when WebGL isn't there or fails, or
 * when `cancelled()` turns true while the art loads (a canvas has one context: a setup left
 * behind by an unmount must not touch it, or it rebinds the live one's state).
 */
async function setup(canvas: HTMLCanvasElement, cancelled: () => boolean): Promise<GL | null> {
	if (typeof window === "undefined" || typeof window.WebGLRenderingContext === "undefined") return null
	let gl: WebGLRenderingContext | null = null
	try {
		gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false })
	} catch {
		gl = null
	}
	if (!gl) return null
	const [hearthImg, flamesImg] = await Promise.all([loadImage("/fogon/hogar.webp"), loadImage("/fogon/llamas.webp")])
	if (cancelled()) return null

	const shader = (type: number, src: string) => {
		const sh = gl.createShader(type)!
		gl.shaderSource(sh, src)
		gl.compileShader(sh)
		return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null
	}
	const vs = shader(gl.VERTEX_SHADER, VERT)
	const fs = shader(gl.FRAGMENT_SHADER, FRAG)
	if (!vs || !fs) return null
	const prog = gl.createProgram()!
	gl.attachShader(prog, vs)
	gl.attachShader(prog, fs)
	gl.linkProgram(prog)
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
	gl.useProgram(prog)

	const buf = gl.createBuffer()
	gl.bindBuffer(gl.ARRAY_BUFFER, buf)
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
	const aPos = gl.getAttribLocation(prog, "aPos")
	gl.enableVertexAttribArray(aPos)
	gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
	const texture = (img: HTMLImageElement, unit: number) => {
		const tex = gl.createTexture()
		gl.activeTexture(gl.TEXTURE0 + unit)
		gl.bindTexture(gl.TEXTURE_2D, tex)
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
		return tex
	}
	const textures = [texture(hearthImg, 0), texture(flamesImg, 1)]

	const u = (name: string) => gl.getUniformLocation(prog, name)
	gl.uniform1i(u("uHearth"), 0)
	gl.uniform1i(u("uFlames"), 1)
	gl.uniform2f(u("uBase"), FLAME_BASE[0], FLAME_BASE[1])
	gl.uniform2f(u("uLight"), LIGHT_AT[0], LIGHT_AT[1])
	gl.uniform1f(u("uFlameH"), FLAME_HEIGHT)
	gl.uniform1f(u("uAspect"), ART.w / ART.h)
	const uTime = u("uTime")
	const uLevel = u("uLevel")
	const uBoost = u("uBoost")

	return {
		draw(time, level, boost) {
			// its own state on every frame: cheap, and nothing else on this context can leave it wrong
			gl.useProgram(prog)
			gl.bindBuffer(gl.ARRAY_BUFFER, buf)
			gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
			textures.forEach((t, unit) => {
				gl.activeTexture(gl.TEXTURE0 + unit)
				gl.bindTexture(gl.TEXTURE_2D, t)
			})
			gl.uniform1f(uTime, time)
			gl.uniform1f(uLevel, level)
			gl.uniform1f(uBoost, boost)
			gl.clearColor(0, 0, 0, 0)
			gl.clear(gl.COLOR_BUFFER_BIT)
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
		},
		resize(w, h) {
			const dpr = Math.min(2, window.devicePixelRatio || 1)
			canvas.width = Math.max(1, Math.round(w * dpr))
			canvas.height = Math.max(1, Math.round(h * dpr))
			gl.viewport(0, 0, canvas.width, canvas.height)
		},
		dispose() {
			textures.forEach((t) => gl.deleteTexture(t))
			gl.deleteBuffer(buf)
			gl.deleteProgram(prog)
		},
	}
}

/** A kick over time: a short duck, then the flare, fading out. `x` in seconds since the kick. */
export function kickEnvelope(x: number, power: number): number {
	if (x < 0 || x > 3) return 0
	if (x < 0.12) return -0.22 * power * Math.sin((Math.PI * x) / 0.12)
	if (x < 0.34) return power * Math.sin(((x - 0.12) / 0.22) * (Math.PI / 2))
	return power * Math.exp(-(x - 0.34) * 2.2)
}

export function Fire({ level, ref }: { level?: HabitLevel; ref?: Ref<FireHandle> }) {
	const wrapRef = useRef<HTMLDivElement>(null)
	const canvasRef = useRef<HTMLCanvasElement>(null)
	/** what the loop reads: the level it's heading to, the kick, and a way to ask for a frame */
	const live = useRef({ target: level ? FLAME_SIZE[level] : 0, kickAt: -10, power: 0, wake: () => {} })

	useEffect(() => {
		live.current.target = level ? FLAME_SIZE[level] : 0
		live.current.wake()
	}, [level])

	useImperativeHandle(ref, () => ({
		kick(power = 1) {
			live.current.kickAt = performance.now() / 1000
			live.current.power = Math.max(0.2, Math.min(1.4, power))
			live.current.wake()
		},
	}), [])

	useEffect(() => {
		const canvas = canvasRef.current
		const wrap = wrapRef.current
		if (!canvas || !wrap) return
		let gl: GL | null = null
		let raf = 0
		let visible = true
		let disposed = false
		const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
		const s = live.current
		let current = s.target
		let last = performance.now() / 1000
		let drawn = { t: -1, level: -1, boost: -9 }

		const frame = () => {
			raf = 0
			if (!gl || disposed) return
			const now = performance.now() / 1000
			// clamped both ways: a clock that jumps back (a restored tab, a test clock) must not blow the lerp up
			const dt = Math.max(0, Math.min(0.1, now - last))
			last = now
			current = still ? s.target : current + (s.target - current) * (1 - Math.exp(-dt * 2.2))
			const boost = still ? 0 : kickEnvelope(now - s.kickAt, s.power)
			const t = still ? 1.3 : Math.floor(now * FPS) / FPS
			if (t !== drawn.t || Math.abs(current - drawn.level) > 0.002 || Math.abs(boost - drawn.boost) > 0.002) {
				gl.draw(t, current, boost)
				drawn = { t, level: current, boost }
				wrap.dataset.gl = "on"
			}
			if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame)
		}
		const wake = () => {
			if (!raf && gl) raf = requestAnimationFrame(frame)
		}
		s.wake = wake

		const resize = () => {
			if (!gl) return
			gl.resize(wrap.clientWidth, wrap.clientHeight)
			drawn = { t: -1, level: -1, boost: -9 }
			wake()
		}
		const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize)
		const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([e]) => {
			visible = e.isIntersecting
			if (visible) wake()
		})
		const onVisibility = () => {
			if (!document.hidden) wake()
		}

		setup(canvas, () => disposed)
			.then((g) => {
				if (disposed) return g?.dispose()
				gl = g
				if (!gl) return
				ro?.observe(wrap)
				io?.observe(wrap)
				document.addEventListener("visibilitychange", onVisibility)
				resize()
			})
			.catch(() => {
				// the art didn't load: the still picture stays
			})
		const onLost = (e: Event) => {
			e.preventDefault()
			gl = null
			delete wrap.dataset.gl
		}
		canvas.addEventListener("webglcontextlost", onLost)

		return () => {
			disposed = true
			cancelAnimationFrame(raf)
			ro?.disconnect()
			io?.disconnect()
			document.removeEventListener("visibilitychange", onVisibility)
			canvas.removeEventListener("webglcontextlost", onLost)
			gl?.dispose()
			s.wake = () => {}
		}
	}, [])

	return (
		<div ref={wrapRef} className={styles.fire} data-level={level} aria-hidden="true">
			{/* eslint-disable-next-line @next/next/no-img-element -- a fixed local still under the canvas, no optimisation wanted */}
			<img className={styles.still} src="/fogon/fogon-noche.webp" width={ART.w} height={ART.h} alt="" />
			<canvas ref={canvasRef} className={styles.canvas} />
		</div>
	)
}

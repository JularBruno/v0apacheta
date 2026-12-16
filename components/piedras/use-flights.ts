"use client"

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

import { instant } from "@/components/mochila/motion"

import { slot, tone } from "./piedras-model"

export type Look = { i: number; ci: number; reserve?: boolean }

export type Flight = {
	id: number
	from: { x: number; y: number }
	to: { x: number; y: number }
	peak: number
	delay: number
	duration: number
	look: Look
	tint: string | null
}

type Point = { x: number; y: number }

/**
 * Stones in the air. Each heap registers its anchor (the zero-size point at its bottom centre);
 * a flight goes from one stone slot to another, in the root's coordinates, and calls `onLand`
 * when it touches down. Without animation (jsdom, reduced motion) it lands at once.
 */
export function useFlights(rootRef: RefObject<HTMLElement | null>) {
	const anchors = useRef(new Map<string, HTMLElement>())
	const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
	const nextId = useRef(0)
	const [flights, setFlights] = useState<Flight[]>([])

	useEffect(() => {
		const pending = timers.current
		return () => pending.forEach(clearTimeout)
	}, [])

	const register = useCallback((id: string, el: HTMLElement | null) => {
		if (el) anchors.current.set(id, el)
		else anchors.current.delete(id)
	}, [])

	/** Where slot i of a heap of n sits, or null if that heap isn't on screen. */
	const at = useCallback((id: string, i: number, n: number, maxR: number): Point | null => {
		const anchor = anchors.current.get(id)
		const root = rootRef.current
		if (!anchor || !root) return null
		const rr = root.getBoundingClientRect()
		const r = anchor.getBoundingClientRect()
		const p = slot(Math.max(0, i), Math.max(1, n), maxR)
		return { x: r.left - rr.left + p.x, y: r.top - rr.top + p.y }
	}, [rootRef])

	const later = useCallback((ms: number, fn: () => void) => {
		const t = setTimeout(() => {
			timers.current.delete(t)
			fn()
		}, ms)
		timers.current.add(t)
	}, [])

	/** Throws a stone from `from` to `to`. Returns false (and lands at once) when it can't fly. */
	const launch = useCallback((from: Point | null, to: Point | null, opts: { delay?: number; look: Look; tint?: string | null; onLand: () => void }) => {
		if (!from || !to || instant()) {
			opts.onLand()
			return false
		}
		const dist = Math.hypot(to.x - from.x, to.y - from.y)
		const duration = Math.round(340 + Math.min(260, dist * 0.55))
		const delay = opts.delay ?? 0
		// going up to a heap (a stone back to the loose pile): a low hop that drops onto it, so it
		// doesn't fly over the heap into the header; across or down: the full arc
		const lift = to.y < from.y - 20
			? 8 + Math.min(12, Math.abs(to.x - from.x) * 0.08)
			: 20 + Math.min(60, Math.abs(to.x - from.x) * 0.2 + dist * 0.06)
		const peak = Math.min(from.y, to.y) - lift
		const id = ++nextId.current
		setFlights((all) => [...all, { id, from, to, peak, delay, duration, look: opts.look, tint: opts.tint ?? null }])
		later(delay + duration + 20, () => {
			setFlights((all) => all.filter((f) => f.id !== id))
			opts.onLand()
		})
		return true
	}, [later])

	return { register, at, launch, later, flights }
}

export const lookClasses = (look: Look) => tone(look.i, look.ci)

/**
 * Geometry for a rose (polar area) chart, after Nightingale's 1858 diagram:
 * every wedge is measured from the centre, and its AREA is the value.
 *
 * Angles are degrees clockwise from 12 o'clock, in SVG's y-down space.
 */

/** Radius that gives `value` an area proportional to it, when `max` fills `maxRadius`. */
export function areaRadius(value: number, max: number, maxRadius: number): number {
	if (!(value > 0) || !(max > 0)) return 0;
	return maxRadius * Math.sqrt(value / max);
}

export function polarPoint(cx: number, cy: number, r: number, deg: number) {
	const rad = (deg * Math.PI) / 180;
	return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
}

const n = (v: number) => Number(v.toFixed(2));

/** A pie slice from the centre, `startDeg` to `endDeg` clockwise. Empty for r <= 0. */
export function wedgePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
	if (!(r > 0)) return "";
	const a = polarPoint(cx, cy, r, startDeg);
	const b = polarPoint(cx, cy, r, endDeg);
	const largeArc = endDeg - startDeg > 180 ? 1 : 0;
	return `M${n(cx)} ${n(cy)}L${n(a.x)} ${n(a.y)}A${n(r)} ${n(r)} 0 ${largeArc} 1 ${n(b.x)} ${n(b.y)}Z`;
}

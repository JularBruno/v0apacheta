import { BASE_RATE, DWELL_RATE, HOUR, MIN, VIEW_CENTER, WINDOW, argClock, argMidnights, beatAt, beatCrossed, dwellRate, moonTrack, moonriseAfter, playRate, readingTime, story, subLunar, subSolar, sunsetAfter, toView } from "../luna-model"

describe("where the Moon and the Sun stand overhead", () => {
	it("puts the Christmas Moon far north, over the Atlantic, when it's highest over Córdoba", () => {
		// 25 Dec 2026, 02:28 Argentina: the Moon crosses Córdoba's meridian
		const [lon, lat] = subLunar(Date.UTC(2026, 11, 25, 5, 28))
		expect(lat).toBeGreaterThan(23)
		expect(lat).toBeLessThan(26)
		expect(Math.abs(lon - -64.2)).toBeLessThan(1.5)
	})

	it("never takes the Moon over Argentina in the whole window", () => {
		for (const { p } of moonTrack(WINDOW.from, WINDOW.to, 30)) expect(p[1]).toBeGreaterThan(20)
	})

	it("moves the Moon's spot west by about 347° a day (a lunar day is ~24 h 50 min)", () => {
		const a = subLunar(Date.UTC(2026, 11, 23, 0))
		const b = subLunar(Date.UTC(2026, 11, 23, 1))
		const perHour = (((a[0] - b[0]) % 360) + 360) % 360
		expect(perHour).toBeGreaterThan(14)
		expect(perHour).toBeLessThan(14.8)
	})

	it("puts the December Sun over the Tropic of Capricorn, at noon over Greenwich", () => {
		const [lon, lat] = subSolar(Date.UTC(2026, 11, 21, 12))
		expect(lat).toBeCloseTo(-23.43, 1)
		// the equation of time is about +2 minutes on 21 December: the Sun is half a degree west
		expect(lon).toBeLessThan(0)
		expect(lon).toBeGreaterThan(-1)
	})
})

describe("the story", () => {
	const beats = story()

	it("tells it in order and inside the window", () => {
		for (let i = 1; i < beats.length; i++) expect(beats[i].t).toBeGreaterThan(beats[i - 1].t)
		expect(beats[0].t).toBeGreaterThanOrEqual(WINDOW.from)
		expect(beats[beats.length - 1].t).toBeLessThanOrEqual(WINDOW.to)
	})

	it("holds: on the 22nd the Moon rose before sunset, on Christmas Eve after it", () => {
		const eve22 = Date.UTC(2026, 11, 22, 15)
		expect(moonriseAfter(eve22)!).toBeLessThan(sunsetAfter(eve22)!)
		const eve24 = Date.UTC(2026, 11, 24, 15)
		expect(moonriseAfter(eve24)!).toBeGreaterThan(sunsetAfter(eve24)!)
	})

	it("matches the published times in Córdoba to the minute or two", () => {
		const near = (t: number, hhmm: string) => {
			const [h, m] = hhmm.split(":").map(Number)
			const [h2, m2] = argClock(t).time.split(":").map(Number)
			return Math.abs(h * 60 + m - (h2 * 60 + m2))
		}
		// moonrise 22 Dec ≈ 19:20, full moon 23 Dec 22:30, moonrise 24 Dec ≈ 21:28 (Argentina's clock)
		expect(near(beats[0].t, "19:20")).toBeLessThanOrEqual(3)
		expect(near(beats[1].t, "22:30")).toBeLessThanOrEqual(2)
		expect(near(beats[3].t, "21:28")).toBeLessThanOrEqual(3)
	})

	it("shows a beat's caption from a little before it until a few hours later", () => {
		expect(beatAt(beats, beats[2].t - 5 * MIN)).toBe(2)
		expect(beatAt(beats, beats[0].t - 2 * HOUR)).toBe(-1)
		expect(beatAt(beats, beats[1].t + 4 * HOUR)).toBe(-1)
	})

	it("slows down at a beat and runs at full speed between them", () => {
		expect(playRate(beats[1].t, beats)).toBeLessThan(BASE_RATE * 0.2)
		expect(playRate(beats[1].t + 10 * HOUR, beats)).toBeCloseTo(BASE_RATE, 0)
	})

	it("notices when the clock passes a beat", () => {
		expect(beatCrossed(beats, beats[3].t - MIN, beats[3].t + MIN)).toBe(3)
		expect(beatCrossed(beats, beats[3].t, beats[3].t + MIN)).toBe(-1)
		expect(beatCrossed(beats, beats[0].t + MIN, beats[1].t - MIN)).toBe(-1)
	})

	it("stops long enough to read each card, longer for longer ones", () => {
		for (const b of beats) expect(readingTime(b)).toBeGreaterThanOrEqual(3000)
		const [short, long] = [readingTime(beats[1]), readingTime(beats[5])]
		expect(long).toBeGreaterThan(short)
		expect(long).toBeGreaterThan(6000)
	})

	it("eases down to a crawl during a stop and back up at its end", () => {
		const rate = playRate(beats[2].t, beats)
		expect(dwellRate(rate, 0, 5000)).toBeCloseTo(rate)
		expect(dwellRate(rate, 2500, 5000)).toBeCloseTo(DWELL_RATE)
		expect(dwellRate(rate, 5000, 5000)).toBeCloseTo(rate)
		expect(dwellRate(rate, 250, 5000)).toBeGreaterThan(DWELL_RATE)
		expect(dwellRate(rate, 250, 5000)).toBeLessThan(rate)
	})
})

describe("Argentina's clock", () => {
	it("reads UTC−3", () => {
		expect(argClock(Date.UTC(2026, 11, 25, 3))).toEqual({ weekday: "viernes", day: 25, month: "diciembre", time: "00:00" })
	})
	it("finds the midnights inside the window", () => {
		expect(argMidnights(WINDOW.from, WINDOW.to).map((t) => argClock(t).day)).toEqual([23, 24, 25])
	})
})

describe("the view", () => {
	it("puts the view's centre toward the viewer and the far side away", () => {
		expect(toView(VIEW_CENTER, VIEW_CENTER).z).toBeCloseTo(1, 6)
		expect(toView(VIEW_CENTER, [VIEW_CENTER[0] + 180, -VIEW_CENTER[1]]).z).toBeCloseTo(-1, 6)
	})
	it("puts the north up and the east to the right", () => {
		const north = toView(VIEW_CENTER, [VIEW_CENTER[0], VIEW_CENTER[1] + 20])
		const east = toView(VIEW_CENTER, [VIEW_CENTER[0] + 20, VIEW_CENTER[1]])
		expect(north.y).toBeGreaterThan(0.3)
		expect(east.x).toBeGreaterThan(0.3)
	})
})

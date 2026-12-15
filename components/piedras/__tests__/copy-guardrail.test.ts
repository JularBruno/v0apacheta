import { readFileSync } from "fs"
import { join } from "path"

// The stone budget talks with vos, without guilt and without red (docs/communication/presupuesto-piedras.md).
const FILES = ["lib/piedras/copy.ts", "components/piedras/piedras-view.tsx", "components/piedras/numeros.tsx", "components/piedras/sheets.tsx"]
const BANNED = [/\btú\b/i, /\busted\b/i, /\bdebés\b/i, /\bdebes\b/i, /te pasaste/i, /excedid[oa]/i, /\bintenta\b/i, /funcionalidad en desarrollo/i]

/** Only what a person reads: the strings, not the code or its comments. */
const strings = (source: string) =>
	[...source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2])

it.each(FILES)("%s speaks with vos and never scolds", (file) => {
	const source = readFileSync(join(process.cwd(), file), "utf8")
	for (const text of strings(source)) for (const word of BANNED) expect(`${text}`).not.toMatch(word)
})

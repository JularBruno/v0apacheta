"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

import {
	Bot,
	ClipboardCopy,
	Check,
	RotateCcw,
	Sparkles,
	History,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { formatDateInputLocal, getCurrentDateTimeInfo, getLastNDays } from "@/lib/dateUtils"
import { useMovements } from "@/lib/hooks/use-movements"
import { useDashboard } from "@/app/dashboard/dashboardContext"
import { buildAiPrompt, type PromptContext } from "@/lib/carga-masiva/prompt"
import { extractMovements, readFields, type ParsedMovement } from "@/lib/carga-masiva/parse"
import Pizarron from "@/components/pizarron/pizarron"

/**
 * "Carga masiva con IA": 1) pick the period and copy a prompt for the bank's own AI assistant,
 * 2) paste the JSON it returns, 3) log the movements one by one on the pizarrón. The prompt
 * carries the person's categories and tags so the bank's AI can pick theirs; the pizarrón also
 * matches bank titles against those tags on its own (see lib/carga-masiva).
 */
export default function CargaMasivaPage() {
	const { toast } = useToast()
	const { cats, allTags } = useDashboard()

	// "Hasta" is always today — the bank AI has nothing newer than that anyway.
	const hasta = useMemo(() => getCurrentDateTimeInfo().dateInput, [])

	// All-time movements (no date filter), just to read off the most recent one —
	// that's the sensible default for "desde": bring only what's missing since last time.
	const { data: allMovements } = useMovements()
	const lastMovementDate = useMemo(() => {
		if (!allMovements || allMovements.length === 0) return undefined
		const latestIso = allMovements.reduce((latest, m) => (m.createdAt > latest ? m.createdAt : latest), allMovements[0].createdAt)
		// Local calendar date, not latestIso's UTC date — same reasoning as formatDateInputLocal below.
		return formatDateInputLocal(new Date(latestIso))
	}, [allMovements])

	const [desde, setDesde] = useState(() => formatDateInputLocal(getLastNDays(30).start))
	// Only auto-apply the "last movement" default before the user has touched the field themselves.
	const [desdeTouched, setDesdeTouched] = useState(false)
	useEffect(() => {
		if (lastMovementDate && !desdeTouched) setDesde(lastMovementDate)
	}, [lastMovementDate, desdeTouched])

	const setDesdeManually = (value: string) => {
		setDesde(value)
		setDesdeTouched(true)
	}

	const quickRanges = useMemo(
		() => [
			{
				id: "ultima-carga",
				label: "Desde mi última carga",
				value: lastMovementDate,
				disabled: !lastMovementDate,
			},
			{ id: "semana", label: "Última semana", value: formatDateInputLocal(getLastNDays(7).start) },
			{ id: "mes", label: "Último mes", value: formatDateInputLocal(getLastNDays(30).start) },
			{ id: "trimestre", label: "Últimos 3 meses", value: formatDateInputLocal(getLastNDays(90).start) },
		],
		[lastMovementDate],
	)

	// the person's own categories and tags (most recently used first), so the bank's AI can pick theirs
	const promptContext = useMemo<PromptContext>(() => {
		const catName = new Map(cats.map((c) => [c.id, c.name]))
		return {
			categories: cats.map((c) => ({ name: c.name, type: c.type })),
			tags: [...allTags]
				.filter((t) => catName.has(t.categoryId))
				.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
				.map((t) => ({ name: t.name, category: catName.get(t.categoryId) as string })),
		}
	}, [cats, allTags])
	const aiPrompt = useMemo(() => buildAiPrompt(desde, hasta, promptContext), [desde, hasta, promptContext])

	const [promptCopied, setPromptCopied] = useState(false)
	const [jsonInput, setJsonInput] = useState("")

	const [movements, setMovements] = useState<ParsedMovement[] | null>(null)
	// each processed JSON is a new load: the pizarrón starts over
	const [loadKey, setLoadKey] = useState(0)
	const boardRef = useRef<HTMLDivElement>(null)

	const handleCopyPrompt = async () => {
		try {
			await navigator.clipboard.writeText(aiPrompt)
			setPromptCopied(true)
			setTimeout(() => setPromptCopied(false), 1500)
		} catch {
			toast({
				title: "No se pudo copiar",
				description: "Copiá el texto manualmente",
				variant: "destructive",
			})
		}
	}

	const handleProcess = () => {
		try {
			const raw = extractMovements(jsonInput)
			const parsed = raw.map(readFields)
			setMovements(parsed)
			setLoadKey((k) => k + 1)
			toast({
				title: "Movimientos procesados",
				description: `Se encontraron ${parsed.length} movimiento(s). Están en el pizarrón, abajo.`,
				variant: "success",
			})
			setTimeout(() => boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120)
		} catch (error: any) {
			toast({
				title: "No pude procesar el JSON",
				description: error?.message || "Revisá el formato e intentá de nuevo",
				variant: "destructive",
			})
		}
	}

	const handleReset = () => {
		setMovements(null)
		setJsonInput("")
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center gap-3">
				<Bot className="w-8 h-8 text-primary-600" />
				<div>
					<h1 className="text-2xl font-bold">Carga masiva con IA</h1>
					<p className="text-gray-600">
						Pedile tus movimientos al asistente de IA de tu banco (varios ya tienen uno) y cargalos acá, uno por
						uno
					</p>
				</div>
			</div>

			{/* Step 1: Prompt to copy */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Sparkles className="w-5 h-5 text-primary-600" />
						1. Elegí el período y copiá el prompt
					</CardTitle>
					<CardDescription>
						La mayoría de los bancos y billeteras ya tienen su propio asistente de IA integrado en la app, al
						que le podés hacer preguntas como en un chat — no hace falta instalar nada nuevo. Por ejemplo, en
						Mercado Pago hay una estrella brillante en el centro-izquierda de la pantalla: tocala para abrir el
						chat de Mercado Pago IA. Pegale el siguiente prompt para que te devuelva tus movimientos en JSON.
						Por defecto traemos desde tu último movimiento cargado, para no repetir viejos.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					{/* Quick date-range picks */}
					<div className="flex flex-wrap gap-2">
						{quickRanges.map((range) => (
							<Button
								key={range.id}
								type="button"
								size="sm"
								variant={desde === range.value ? "default" : "outline"}
								disabled={range.disabled}
								onClick={() => range.value && setDesdeManually(range.value)}
								className={cn("gap-1.5", desde !== range.value && "bg-transparent")}
							>
								{range.id === "ultima-carga" && <History className="w-3.5 h-3.5" />}
								{range.label}
							</Button>
						))}
					</div>

					{/* Manual override */}
					<div className="flex items-center gap-2">
						<Label htmlFor="desde" className="text-sm text-muted-foreground whitespace-nowrap">
							O elegí una fecha
						</Label>
						<Input
							id="desde"
							type="date"
							value={desde}
							max={hasta}
							onChange={(e) => setDesdeManually(e.target.value)}
							className="w-auto"
						/>
						<span className="text-sm text-muted-foreground">hasta hoy ({hasta})</span>
					</div>

					<Textarea readOnly value={aiPrompt} className="min-h-[220px] font-mono text-xs bg-gray-50" />
					<Button onClick={handleCopyPrompt} variant="outline" className="gap-2 bg-transparent">
						{promptCopied ? <Check className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
						{promptCopied ? "Copiado" : "Copiar prompt"}
					</Button>
				</CardContent>
			</Card>

			{/* Step 2: Paste JSON response */}
			<Card>
				<CardHeader>
					<CardTitle>2. Pegá la respuesta de la IA</CardTitle>
					<CardDescription>Pegá acá el JSON que te devolvió el asistente de tu banco</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					<Textarea
						placeholder='{ "desde": "2026-07-15", "hasta": "2026-08-12", "movimientos": [{ "titulo": "Supermercado", "monto": "$-4500 ARS", ... }] }'
						value={jsonInput}
						onChange={(e) => setJsonInput(e.target.value)}
						className="min-h-[160px] font-mono text-xs"
					/>
					<div className="flex gap-2">
						<Button onClick={handleProcess} disabled={!jsonInput.trim()}>
							Procesar movimientos
						</Button>
						{movements && (
							<Button onClick={handleReset} variant="ghost" className="gap-2">
								<RotateCcw className="w-4 h-4" />
								Empezar de nuevo
							</Button>
						)}
					</div>
				</CardContent>
			</Card>

			{/* Step 3: the pizarrón, one movement at a time */}
			{movements && movements.length > 0 && (
				<div ref={boardRef} className="scroll-mt-4">
					<Pizarron key={loadKey} movements={movements} onReset={handleReset} />
				</div>
			)}
		</div>
	)
}

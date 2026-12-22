/** `numbered={false}` drops the automatic numbers, for posts whose labels carry their own (a top 10 counting down) */
export default function Toc({ items, numbered = true }: { items: { id: string; label: string }[]; numbered?: boolean }) {
	const List = numbered ? "ol" : "ul"
	return (
		<nav aria-label="Contenido del artículo" className="rounded-lg border border-border p-4">
			<p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">En este artículo</p>
			<List className={`mt-2 space-y-1 text-sm ${numbered ? "list-decimal pl-5" : "list-none"}`}>
				{items.map((item) => (
					<li key={item.id}>
						<a href={`#${item.id}`} className="text-primary hover:underline">
							{item.label}
						</a>
					</li>
				))}
			</List>
		</nav>
	)
}

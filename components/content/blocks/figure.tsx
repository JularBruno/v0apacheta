import Image from "next/image"

/**
 * An image with a caption and credit. `alt` is required (an empty one fails the build) and `src` is a local
 * path under /public or an https URL: never javascript:, data: or http:. `creditUrl` (https only) turns the
 * credit into a link to where the image comes from, as Creative Commons licences ask.
 */
export default function Figure({
	src,
	alt,
	width,
	height,
	caption,
	credit,
	creditUrl,
	priority = false,
}: {
	src: string
	alt: string
	width: number
	height: number
	caption?: string
	credit?: string
	/** the image's source page; the credit links to it */
	creditUrl?: string
	/** load right away (the image at the top of the page); the default is lazy */
	priority?: boolean
}) {
	if (alt.trim() === "") throw new Error(`Figure: meaningful alt text is required (src "${src}")`)
	if (!(src.startsWith("/") && !src.startsWith("//")) && !src.startsWith("https://")) {
		throw new Error(`Figure: src must be a local path starting with "/" or an https URL, got "${src}"`)
	}
	if (creditUrl !== undefined && !creditUrl.startsWith("https://")) {
		throw new Error(`Figure: creditUrl must be an https URL, got "${creditUrl}"`)
	}
	return (
		<figure className="overflow-hidden rounded-xl border border-border">
			<Image
				src={src}
				alt={alt}
				width={width}
				height={height}
				priority={priority}
				sizes="(max-width: 1024px) 100vw, 800px"
				className="h-auto w-full"
			/>
			{(caption || credit) && (
				<figcaption className="border-t border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
					{caption}
					{caption && credit && " · "}
					{credit && creditUrl ? (
						<a href={creditUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
							{credit}
						</a>
					) : (
						credit
					)}
				</figcaption>
			)}
		</figure>
	)
}

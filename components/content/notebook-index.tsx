import Link from "next/link"
import { formatDate, formatShortDate } from "@/lib/content/format"
import type { ContentMeta } from "@/lib/content/types"
import { contentPath } from "@/lib/content/urls"

/**
 * The Cuadernito's posts as the index of a notebook: number, title, dot leaders, date. Newest
 * first, numbered from the oldest (01), so a post keeps its number as new ones arrive. The year
 * only shows on posts from an earlier year than the newest one. The whole line is clickable;
 * the link itself is the title.
 */
export default function NotebookIndex({ posts }: { posts: ContentMeta[] }) {
	const newestYear = posts.length ? new Date(posts[0].publishedAt).getUTCFullYear() : 0
	const width = Math.max(2, String(posts.length).length)
	return (
		<ol className="border-t border-border">
			{posts.map((post, i) => {
				const number = String(posts.length - i).padStart(width, "0")
				const withYear = new Date(post.publishedAt).getUTCFullYear() !== newestYear
				return (
					<li
						key={post.slug}
						className="group relative flex items-end gap-3 border-b border-border py-3 transition-colors hover:bg-muted/50 sm:gap-4 sm:px-2"
					>
						<span aria-hidden="true" className="w-6 shrink-0 self-start pt-0.5 font-mono text-xs text-muted-foreground">
							{number}
						</span>
						<Link
							href={contentPath(post)}
							className="font-semibold leading-snug text-foreground after:absolute after:inset-0 group-hover:underline"
						>
							{post.title}
						</Link>
						<span aria-hidden="true" className="mb-1.5 min-w-6 flex-1 border-b-2 border-dotted border-muted-foreground/40" />
						<time dateTime={post.publishedAt} title={formatDate(post.publishedAt)} className="shrink-0 whitespace-nowrap font-mono text-xs text-muted-foreground">
							{formatShortDate(post.publishedAt, withYear)}
						</time>
					</li>
				)
			})}
		</ol>
	)
}

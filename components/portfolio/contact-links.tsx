import { Github, Linkedin, MessageCircle, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import CopyEmailButton from "@/components/portfolio/copy-email-button"
import { profile } from "@/lib/portfolio/profile"

const ICONS: Record<string, LucideIcon> = {
	LinkedIn: Linkedin,
	GitHub: Github,
	WhatsApp: MessageCircle,
}

/**
 * Pill row with every contact channel (LinkedIn, GitHub, Email, WhatsApp).
 * Shown in the hero and again at the end of the Contact section.
 * `primary` picks which channel gets the filled treatment; the rest stay quieter.
 */
export default function ContactLinks({
	primary = "LinkedIn",
	className,
}: {
	primary?: string
	className?: string
}) {
	return (
		<div className={cn("flex flex-wrap items-center gap-2.5", className)}>
			{profile.links.map((link) => {
				if (link.label === "Email") {
					return <CopyEmailButton key={link.label} email={link.href.replace(/^mailto:/, "")} />
				}

				const Icon = ICONS[link.label]
				const isPrimary = link.label === primary
				const external = link.href.startsWith("http")

				return (
					<a
						key={link.label}
						href={link.href}
						target={external ? "_blank" : undefined}
						rel={external ? "noopener noreferrer" : undefined}
						className={cn(
							"inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
							isPrimary
								? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
								: "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
						)}
					>
						{Icon && <Icon className="h-4 w-4" />}
						{link.label}
					</a>
				)
			})}
		</div>
	)
}

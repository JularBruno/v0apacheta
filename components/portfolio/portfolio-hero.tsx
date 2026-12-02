// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import ContactLinks from "@/components/portfolio/contact-links"
import { profile } from "@/lib/portfolio/profile"

// Avatar is commented out for now (photo lives at /photo-avatar.jpg, already
// cropped and compressed). To bring it back: uncomment the Avatar import above,
// this `initials` const, and the <Avatar> block in the JSX below.
// const initials = profile.name
// 	.split(" ")
// 	.map((part) => part[0])
// 	.join("")
// 	.slice(0, 2)
// 	.toUpperCase()

export default function PortfolioHero() {
	return (
		<header className="mx-auto max-w-3xl px-5 pb-10 pt-14 sm:px-6 sm:pt-20">
			{/* <Avatar className="mb-5 h-20 w-20 border border-border sm:h-24 sm:w-24">
				<AvatarImage src="/photo-avatar.jpg" alt={profile.name} className="object-cover" />
				<AvatarFallback className="bg-primary/15 text-2xl font-bold text-primary sm:text-3xl">
					{initials}
				</AvatarFallback>
			</Avatar> */}

			<h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
				{profile.name}
			</h1>
			<p className="mt-2 text-base text-muted-foreground sm:text-lg">
				{profile.role}
			</p>

			{/* LinkedIn gets the prominent treatment here; the Contact section leads with WhatsApp. */}
			<ContactLinks className="mt-7" />

			<p className="mt-5 font-mono text-xs tracking-wide text-muted-foreground">
				{profile.location}
			</p>
		</header>
	)
}

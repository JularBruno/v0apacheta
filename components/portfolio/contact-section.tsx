import ContactLinks from "@/components/portfolio/contact-links"
import { profile } from "@/lib/portfolio/profile"

/**
 * First section of /brunojular, right after the hero: availability, what I build,
 * how I work, and the contact channels. The header's "Contact" link jumps here (#contacto).
 */
export default function ContactSection() {
	const { contact } = profile

	return (
		<section
			id="contacto"
			aria-labelledby="contacto-title"
			className="mx-auto max-w-3xl scroll-mt-20 px-5 sm:px-6"
		>
			<h2
				id="contacto-title"
				className="font-mono text-xs uppercase tracking-widest text-muted-foreground"
			>
				Contact
			</h2>

			<p className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm font-medium text-foreground">
				<span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
				{contact.availability}
			</p>
			<p className="mt-4 leading-relaxed text-foreground/90">{contact.intro}</p>

			<div className="mt-10 grid gap-10 sm:grid-cols-2 sm:gap-8">
				<div>
					<h3 className="text-sm font-semibold text-foreground">What I build</h3>
					<ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-muted-foreground">
						{contact.services.map((service) => (
							<li key={service}>{service}</li>
						))}
					</ul>
				</div>

				<div>
					<h3 className="text-sm font-semibold text-foreground">How I work</h3>
					<ol className="mt-3 space-y-4">
						{contact.process.map((step, index) => (
							<li key={step.title} className="flex gap-3">
								<span className="font-mono text-xs leading-6 text-primary">
									{String(index + 1).padStart(2, "0")}
								</span>
								<p className="leading-relaxed text-muted-foreground">
									<span className="font-medium text-foreground">{step.title}.</span> {step.body}
								</p>
							</li>
						))}
					</ol>
				</div>
			</div>

			<p className="mt-10 font-medium text-foreground">{contact.closing}</p>
			<ContactLinks primary="WhatsApp" className="mt-4" />
		</section>
	)
}

/**
 * Portfolio profile content. Taken from the English CV (Bruno_Jular_SrFullStack_Resume)
 * as-is, to be improved later. Project cards/case studies (lib/portfolio/projects.ts)
 * are still Spanish and get translated separately.
 */

export interface ExperienceEntry {
	readonly org: string
	readonly role?: string
	readonly period: string
	readonly bullets: readonly string[]
}

export const profile = {
	name: "Bruno Jular",
	role: "Full-Stack Developer | Node.js, Express/NestJS, React/Angular | Emprendedor",
	// Used as the page meta description (app/brunojular/layout.tsx)
	tagline:
		"Full-stack developer with 7+ years across the entire software lifecycle: architecture, backend, frontend, and deployment. Node.js, NestJS, React, Angular.",
	location: "Córdoba, Argentina",
	links: [
		{ label: "LinkedIn", href: "https://www.linkedin.com/in/brunojular" },
		{ label: "GitHub", href: "https://github.com/JularBruno" },
		// Email is rendered as a copy-to-clipboard button (see CopyEmailButton), not a mailto link.
		{ label: "Email", href: "mailto:brunojular00@gmail.com" },
		{ label: "WhatsApp", href: "https://wa.me/5493512613917" },
	],

	/** Short version of the LinkedIn "About" (2026-12) */
	about: [
		"I'm a full-stack developer with 7+ years across the entire software lifecycle: architecture, backend, frontend, and deployment. I started on the MEAN stack (Angular, Express) and moved to React and NestJS as the ecosystem evolved. I design SQL and NoSQL databases that return results fast, and SOLID, unit and e2e testing, and CI/CD are standard practice for me.",
		"I built Apacheta, a personal finance app used daily, with an AI agent that builds personalized notifications and charts. Before that I co-founded CyberPsi and was its tech lead for 5 years, from the MVP to its merger with Retia. I've also worked 2 years in regulated healthcare at CRAFTLabs, delivered for 15+ freelance clients, and trained in Web3 through Cyfrin Academy.",
		"AI is built into how I work: Claude Code with my own skills, hooks, and guardrails that scope what each agent can and can't do, plus insight-generating agents built with the Anthropic SDK, with response validation and evals.",
	],

	/** Contact section: availability, services and process (from the Workana profile, 2026-12) */
	contact: {
		availability: "Available for new projects",
		intro:
			"I build web and mobile platforms for freelance clients and for companies with large, complex systems. With my own methodology and mockups I get to an MVP fast and adapt it to what your project needs. I speak fluent English (C1), so I also work with clients in the US.",
		services: [
			"Marketplaces, directories, and booking systems",
			"Management systems and admin panels, with roles and permissions",
			"Payments with Mercado Pago, Stripe, and PayPal",
			"Third-party API integrations",
			"AI for your business: agents, chat with your own data (RAG), and automations",
			"Mobile apps and PWAs (progressive web apps)",
			"Landing pages with SEO, AEO, and GEO, so you get found on Google and in AI search",
			"Basic marketing: brand guidelines and target audiences",
		],
		process: [
			{
				title: "Discovery",
				body: "I have a lot of experience gathering requirements and defining scope. I get to know your problem and design a mockup of the main screens.",
			},
			{
				title: "MVP",
				body: "We agree on the smallest version that solves it, with an estimate before we start.",
			},
			{
				title: "Iterations",
				body: "I work in short cycles of one or two weeks. At the end of each one I show you what's done, you try it, give me your feedback, and we use it to adjust what comes next.",
			},
			{
				title: "Launch",
				body: "I take care of deployment and hosting (AWS or Vercel, with CI/CD).",
			},
		],
		closing: "Tell me about your project!",
	},

	/** CV "Skills", grouped by area (same items as the CV's flat list) */
	skills: [
		{
			category: "Frontend & Mobile",
			items: ["React", "Next.js", "Angular", "Ionic", "TypeScript", "HTML", "CSS", "Tailwind", "Bootstrap", "UI/UX Design", "TanStack Query", "Zod"],
		},
		{
			category: "Backend",
			items: ["Node.js", "NestJS", "Express", "Microservices", "ORM tools", "Mongoose", "Python", "Django", ".NET", "C#"],
		},
		{
			category: "Databases",
			items: ["PostgreSQL", "MySQL", "SQL", "MongoDB", "PL/SQL", "SQLite", "Firebase Firestore", "Firebase Realtime Database"],
		},
		{
			category: "Cloud & DevOps",
			items: ["AWS", "Google Cloud Platform (GCP)", "Microsoft Azure", "Cloud services", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "Cloudflare", "Vercel"],
		},
		{
			category: "Testing & Tools",
			items: ["Jest", "React Testing Library", "Cypress", "TDD", "Git", "Jira", "Azure DevOps", "Trello", "Slack", "Agile", "Scrum"],
		},
		{
			category: "AI-Native Development",
			items: ["Claude Code"],
		},
		{
			category: "Web3",
			items: ["Web3", "Solidity", "Foundry", "EVM", "Chainlink", "Ethers.js", "ERC-20", "ERC-721", "Wallet integration", "DeFi"],
		},
	],

	/** CV "Courses & Additional Training" */
	courses:
		"Oratoria para Inconformistas (Spanish-language public speaking and storytelling course) and Ecodiem Marketing (digital acquisition strategy). Also completed Cyfrin Academy's Solidity, Foundry, and EVM curriculum.",

	/** CV "Experience" */
	experience: [
		{
			org: "CRAFTLabs",
			role: "Full-Stack Engineer",
			period: "Oct 2022 - Oct 2024",
			bullets: [
				"Delivered 3 of 5+ projects on a 3-person team in a regulated healthcare domain, including 2 full-stack builds (Angular, .NET).",
				"Worked on a medical studies management system for a US medical lab: Angular frontends, .NET APIs, and PL/SQL reporting logic for automated document generation.",
				"Cut complex reports from about 30 minutes to about a minute on the production database by diagramming a legacy data model.",
				"Served as the weekly English-speaking point of contact for the lab client in Philadelphia.",
			],
		},
		{
			org: "VOLT Motors",
			role: "Full-Stack Developer",
			period: "Feb 2020 - Jan 2021",
			bullets: [
				"Built embedded Android interfaces and a Flutter remote-control app for an electric-vehicle software ecosystem.",
				"Designed GCP backend services with Firebase Realtime Database for real-time vehicle location and telemetry.",
				"Built corporate web platform (React + Django) enabling non-technical content updates.",
			],
		},
		{
			org: "Diproach",
			role: "Full-Stack Developer",
			period: "Jul 2019 - Feb 2020",
			bullets: [
				"Delivered 20+ web and mobile projects (Angular, Ionic), with up to 4 clients at a time.",
				"Owned the full development cycle: requirements, mockups, database/API design, frontend, and deployment, while leadership focused on client acquisition.",
			],
		},
	] satisfies ExperienceEntry[],

	/** CV "Founder & Independent Work" */
	founderWorkPeriod: "Jan 2021 - Present | Argentina",
	founderWork: [
		{
			org: "CyberPsi",
			role: "Co-founder & Tech Lead",
			period: "Feb 2021 - Feb 2026",
			bullets: [
				"Grew it from a freelance project into a full team building a B2B platform for psychological certification, piloted with real psychologists and patients through the Colegio de Psicólogos.",
				"Designed the architecture from the MVP (Node.js, Express, Angular, MongoDB/Mongoose) and scaled it on AWS with Docker and Kubernetes.",
				"Admins approve professionals, patients find and book them, and payments run through Mercado Pago.",
				"Led it as tech lead for 5 years, through to its merger with Retia.",
			],
		},
		{
			org: "Apacheta",
			role: "Founder",
			period: "Oct 2024 - Present",
			bullets: [
				"Built and led a personal finance app (Next.js, NestJS, PostgreSQL) from scratch with a small team of friends. It turns money management into a journey, with a cairn (\"apacheta\") at each milestone.",
				"Added an AI agent that builds personalized notifications and charts.",
				"Free, in production and used daily; now testing how to monetize it.",
			],
		},
		{
			org: "Freelance Development",
			period: "Jan 2021 - Oct 2022",
			bullets: [
				"Delivered web (Angular, Node.js/Express) and mobile (Ionic) apps end to end for 15+ clients across very different industries: a radio station, an Apple-products marketplace, a real estate agency, an HVAC supply-and-repair business, and a tennis club in Mexico.",
				"Built Arcoíris, a financial literacy app, on my own.",
			],
		},
	] satisfies ExperienceEntry[],
	linkedInExperienceHref: "https://www.linkedin.com/in/brunojular/details/experience/",

	/** CV "Education" */
	education: ["Programming Technician Degree, ITS Villada | 2011 - 2018"],
	languages: "Spanish (Native) | English (C1, fluent)",
} as const

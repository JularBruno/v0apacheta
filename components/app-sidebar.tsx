
import type * as React from "react"
import { Home, Settings, HelpCircle, PiggyBank, Heart, Split, FileSpreadsheet, DollarSign, Map, History, Package, Wallet, LogOut, Bot, BookOpen, ExternalLink, Flame } from "lucide-react" // Added Map, History, Package
import { usePathname } from "next/navigation"
import { useTransition } from 'react';

import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
} from "@/components/ui/sidebar"
import { useLogout } from "@/lib/hooks/use-logout";

// Menu items for the sidebar
const mainMenuItems = [
	{
		// the first page after logging in
		title: "Fogón",
		url: "/dashboard/fogon",
		icon: Flame,
	},
	{
		title: "Mapa",
		url: "/dashboard/mapa",
		icon: Map,
	},
	{
		title: "Inicio",
		url: "/dashboard/inicio",
		icon: Home,
	},
	{
		title: "Presupuesto", // New menu item
		url: "/dashboard/presupuesto",
		icon: Wallet, // Using Wallet icon for budget
	},
	{
		title: "Historial",
		url: "/dashboard/historial",
		icon: History,
	},
	{
		title: "Patrimonio",
		url: "/dashboard/patrimonio",
		icon: Package,
	},
]

const toolsMenuItems = [
	{
		title: "Ayuda", // desarrollar basado en el mapa
		url: "/dashboard/ayuda",
		icon: HelpCircle,
	},
	{
		title: "Importar desde Excel",
		url: "/dashboard/importar",
		icon: FileSpreadsheet,
	},
	{
		title: "Carga masiva con IA",
		url: "/dashboard/carga-masiva",
		icon: Bot,
	},
	{
		title: "Acomodar Balance",
		url: "/dashboard/balance",
		icon: DollarSign,
	},
	{
		title: "Dividir Cuenta",
		url: "/dashboard/dividir-cuenta",
		icon: Split,
	},
	{
		// public blog, outside the dashboard (full navigation, like every item here)
		title: "Cuadernito",
		url: "/blog",
		icon: BookOpen,
		external: true,
	},
	// {
	// 	title: "Seguidor de ahorro",
	// 	url: "/dashboard/seguidor-ahorro",
	// 	icon: PiggyBank,
	// },
]

const secondaryMenuItems = [
	{
		title: "Configuración",
		url: "/dashboard/config",
		icon: Settings,
	},
	{
		title: "Donaciones",
		url: "/dashboard/donaciones",
		icon: Heart,
	},
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const pathname = usePathname(); // Get current pathname

	const [isPending, startTransition] = useTransition();

	const logout = useLogout();

	/**
	 * @title Handles logout with proper error handling
	 * @returns Logs out user and redirects
	 */
	const handleLogout = () => {
		startTransition(async () => {
			try {
				await logout();
			} catch (error) {
				console.error('Logout failed:', error);
				// Handle error if needed
			}
		});
	};

	return (
		<Sidebar {...props}>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>Navegación Principal</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{mainMenuItems.map((item) => (
								<SidebarMenuItem key={item.title}>
									<SidebarMenuButton asChild isActive={pathname === item.url}>
										{/* Added isActive prop */}
										<a href={item.url}>
											<item.icon />
											<span>{item.title}</span>
										</a>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				<SidebarGroup>
					<SidebarGroupLabel>Herramientas</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{toolsMenuItems.map((item) => (
								<SidebarMenuItem key={item.title}>
									<SidebarMenuButton asChild isActive={pathname === item.url}>
										{/* Added isActive prop */}
										<a href={item.url}>
											<item.icon />
											<span>{item.title}</span>
											{/* leaves the dashboard for a public page */}
											{"external" in item && item.external && (
												<>
													<ExternalLink className="ml-auto" aria-hidden="true" />
													<span className="sr-only">(sale del panel)</span>
												</>
											)}
										</a>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				<SidebarGroup className="mt-4">
					<SidebarGroupLabel>Soporte</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{secondaryMenuItems.map((item) => (
								<SidebarMenuItem key={item.title}>
									<SidebarMenuButton asChild isActive={pathname === item.url}>
										{/* Added isActive prop */}
										<a href={item.url}>
											<item.icon />
											<span>{item.title}</span>
										</a>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
							<SidebarMenuItem>

								<SidebarMenuButton
									disabled={isPending}
									onClick={handleLogout}>
									<LogOut />
									{/* <span></span> */}
									<span>{isPending ? 'Cerrando Sesión...' : 'Cerrar Sesión'}</span>
								</SidebarMenuButton>

							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
			<SidebarRail /> {/* Allows resizing/toggling the sidebar */}
		</Sidebar>
	)
}

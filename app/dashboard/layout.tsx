"use client"

import type React from "react"
import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { usePathname } from "next/navigation" // Import usePathname for dynamic title
import { Toaster } from "@/components/ui/toaster"
import { DashboardProvider } from '@/app/dashboard/dashboardContext';
import { QueryClientProvider, QueryClient, QueryCache } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { InstallPromptListener } from '@/components/pwa/install-prompt-listener';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
	const pathname = usePathname()

	const getTitle = (path: string) => {
		switch (path) {
			// mainMenuItems
			case "/dashboard/mapa":
				return "Mapa"
			case "/dashboard/inicio":
				return "Inicio"
			case "/dashboard/fogon":
				return "Fogón"
			case "/dashboard/presupuesto":
				return "Presupuesto"
			case "/dashboard/historial":
				return "Historial"
			case "/dashboard/patrimonio":
				return "Patrimonio"
			// toolsMenuItems

			case "/dashboard/ayuda":
				return "Ayuda"
			case "/dashboard/importar":
				return "Importar desde Excel"
			case "/dashboard/balance":
				return "Acomodar Balance"
			case "/dashboard/dividir-cuenta":
				return "Dividir Cuenta"
			case "/dashboard/seguidor-ahorro":
				return "Seguidor de ahorro"

			// secondaryMenuItems
			case "/dashboard/config":
				return "Configuración"
			case "/dashboard/donaciones":
				return "Donaciones"

			default:
				return "Dashboard"
		}
	}

	// Global net for data-fetch failures for react query client
	// swallows query errors internally, without this a failed fetch just silently renders as "no data"
	const [queryClient] = useState(() => {
		// this for error, Several queries typically fire together on a dashboard page 
		let lastErrorToastAt = 0;
		const TOAST_THROTTLE_MS = 5000;

		return new QueryClient({
			defaultOptions: {
				queries: {
					// Default is 3 retries with growing backoff 
					retry: 1,
					retryDelay: 1000,
				},
			},
			queryCache: new QueryCache({
				onError: () => {
					const now = Date.now();
					if (now - lastErrorToastAt < TOAST_THROTTLE_MS) return;
					lastErrorToastAt = now;

					toast({
						title: 'No pudimos cargar tus datos',
						description: 'Ocurrió un error de conexión. Intentá de nuevo en unos segundos.',
						variant: 'destructive',
					});
				},
			}),
		});
	});

	return (
		<QueryClientProvider client={queryClient}>

			<DashboardProvider>
				<SidebarProvider>
					<Toaster />
					<InstallPromptListener />

					<AppSidebar variant="inset" />
					<SidebarInset className="overflow-hidden">
						<header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
							<SidebarTrigger className="-ml-1 h-8 w-8 bg-gray-100 hover:bg-gray-200 rounded-md flex items-center justify-center" />
							<Separator orientation="vertical" className="mr-2 h-4" />
							<h1 className="text-xl font-semibold text-gray-900">{getTitle(pathname)}</h1>
						</header>
						<div className="flex flex-1 flex-col min-h-0 overflow-auto gap-4 p-4 bg-gray-50/50">{children}</div>
					</SidebarInset>
				</SidebarProvider>
			</DashboardProvider>
		</QueryClientProvider>

	)
}


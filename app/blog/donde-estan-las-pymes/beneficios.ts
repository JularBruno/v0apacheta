/**
 * Taxes the Nation stops collecting to promote an activity or a place ("gasto tributario"), as estimated for
 * 2026 by the Ministerio de Economía (Dirección Nacional de Investigaciones y Análisis Fiscal, "Informe sobre
 * gastos tributarios. Estimación para los años 2024–2026", septiembre de 2025, cuadros 2 and 3). Typed from
 * the report's tables: millions of pesos for 2026 and the share of GDP the report gives.
 */
export type TaxBreak = {
	name: string
	/** who it is for, in the post's words */
	who: string
	/** millions of pesos, 2026 */
	millions: number
	/** % of GDP, as the report prints it */
	gdp: string
}

export const TAX_BREAKS: TaxBreak[] = [
	{ name: "Monotributo (régimen simplificado para pequeños contribuyentes)", who: "Los contribuyentes chicos", millions: 9960580.2, gdp: "0,96" },
	{ name: "Promoción económica de Tierra del Fuego (Ley 19.640)", who: "La actividad en Tierra del Fuego", millions: 1795378.6, gdp: "0,17" },
	{
		name: "Ley PyME: el impuesto al cheque se descuenta de Ganancias (Ley 27.264)",
		who: "Las pymes con certificado MiPyME",
		millions: 1052239.0,
		gdp: "0,10",
	},
	{
		name: "Contribuciones patronales que se descuentan del IVA según la zona (Decreto 814/2001 y Ley 27.541)",
		who: "Las empresas con empleados, según dónde trabajan",
		millions: 901933.6,
		gdp: "0,09",
	},
	{ name: "Combustibles sin impuesto en la zona sur del país", who: "Quien carga combustible en el sur", millions: 541543.0, gdp: "0,05" },
	{
		name: "Sociedades de garantía recíproca (Ley 24.467)",
		who: "Las que salen de garantes de las pymes para que consigan crédito",
		millions: 291722.5,
		gdp: "0,03",
	},
]

export const TAX_BREAKS_YEAR = 2026

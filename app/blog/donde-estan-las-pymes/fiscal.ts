/**
 * What each province collects with its own taxes and what the Nation sends it by law, in 2025, and the
 * theoretical Ingresos Brutos rates. Generated from the Ministerio de Economía workbooks (Subsecretaría de
 * Coordinación Fiscal Provincial), not typed by hand:
 * - own taxes: "Recursos Tributarios de Origen Provincial", top_trim_2025_4.xlsx, acumulado al IV trimestre
 *   (updated 12/06/2026). La Pampa is missing: the ministry has no complete data for it.
 * - from the Nation: "Recursos Tributarios de Origen Nacional", informacion_consolidada2025_5.xlsx, sheet CONS,
 *   column Total (1)+(2): coparticipación, the other transfers set by law and the Consenso Fiscal compensation
 *   (updated 30/12/2025, provisional). Royalties and discretionary transfers are not in either.
 * - rates: "Alícuotas teóricas de Ingresos Brutos 2025", 2025_ib.xlsx (marked provisional by the ministry).
 * Amounts in millions of pesos.
 */
export type FiscalRow = {
	name: string
	/** Ingresos Brutos collected in 2025, millions of pesos (null: no data) */
	iibb: number | null
	/** all own taxes collected in 2025, millions of pesos (null: no data) */
	own: number | null
	/** sent by the Nation by law in 2025, millions of pesos */
	national: number
}

export const FISCAL: FiscalRow[] = [
	{ name: "Buenos Aires", iibb: 10624323.5, own: 14036638.5, national: 13691853.9 },
	{ name: "Ciudad de Buenos Aires", iibb: 7828356.1, own: 10033454.2, national: 1310197.9 },
	{ name: "Catamarca", iibb: 200476.5, own: 225017.1, national: 1537681.2 },
	{ name: "Chaco", iibb: 322854.1, own: 427060.6, national: 2870060.4 },
	{ name: "Chubut", iibb: 488819.6, own: 593238.3, national: 919592.4 },
	{ name: "Córdoba", iibb: 2503107.4, own: 3193987.3, national: 5021540.4 },
	{ name: "Corrientes", iibb: 316210.2, own: 378362.7, national: 2170004.1 },
	{ name: "Entre Ríos", iibb: 685018.3, own: 983131.4, national: 2769293.1 },
	{ name: "Formosa", iibb: 142783.5, own: 163665.6, national: 2065122.9 },
	{ name: "Jujuy", iibb: 250148.9, own: 291832.5, national: 1617223.0 },
	{ name: "La Pampa", iibb: null, own: null, national: 1073576.2 },
	{ name: "La Rioja", iibb: 123594.0, own: 154865.2, national: 1163068.0 },
	{ name: "Mendoza", iibb: 1107922.8, own: 1388558.1, national: 2377210.8 },
	{ name: "Misiones", iibb: 939234.7, own: 1021265.3, national: 1941196.8 },
	{ name: "Neuquén", iibb: 1587736.5, own: 1741297.7, national: 1018357.6 },
	{ name: "Río Negro", iibb: 520912.1, own: 695643.0, national: 1431118.1 },
	{ name: "Salta", iibb: 684466.9, own: 765694.7, national: 2283771.6 },
	{ name: "San Juan", iibb: 245863.4, own: 323057.6, national: 1902762.3 },
	{ name: "San Luis", iibb: 268762.0, own: 336174.9, national: 1272435.8 },
	{ name: "Santa Cruz", iibb: 337988.3, own: 376020.1, national: 905540.2 },
	{ name: "Santa Fe", iibb: 2465332.9, own: 2881400.0, national: 5155859.3 },
	{ name: "Santiago del Estero", iibb: 202400.8, own: 270914.8, national: 2356060.8 },
	{ name: "Tierra del Fuego", iibb: 157188.6, own: 305505.0, national: 698622.7 },
	{ name: "Tucumán", iibb: 902276.2, own: 1124641.6, national: 2733041.6 },
]

/** Ingresos Brutos rates for commerce and industry; "*" marks Tierra del Fuego, where part goes to a social security fund */
export type RateRow = { name: string; shopSmall: string; shopLarge: string; industrySmall: string; industryLarge: string }

export const RATES: RateRow[] = [
	{ name: "Buenos Aires", shopSmall: "1,5 a 2,5 %", shopLarge: "5 %", industrySmall: "0 %", industryLarge: "1,5 %" },
	{ name: "Ciudad de Buenos Aires", shopSmall: "3 %", shopLarge: "5 %", industrySmall: "exenta", industryLarge: "1 %" },
	{ name: "Catamarca", shopSmall: "2,5 a 3 %", shopLarge: "5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Chaco", shopSmall: "3,2 %", shopLarge: "3,2 %", industrySmall: "0 %", industryLarge: "1,5 %" },
	{ name: "Chubut", shopSmall: "5 %", shopLarge: "5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Córdoba", shopSmall: "3,5 %", shopLarge: "5 %", industrySmall: "1,2 %", industryLarge: "1,2 %" },
	{ name: "Corrientes", shopSmall: "2,9 %", shopLarge: "2,9 %", industrySmall: "1,75 %", industryLarge: "1,75 %" },
	{ name: "Entre Ríos", shopSmall: "3,5 %", shopLarge: "5 %", industrySmall: "1 %", industryLarge: "1,5 %" },
	{ name: "Formosa", shopSmall: "3 %", shopLarge: "3 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Jujuy", shopSmall: "3,5 %", shopLarge: "4,5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "La Pampa", shopSmall: "3 %", shopLarge: "3 %", industrySmall: "2 %", industryLarge: "2 %" },
	{ name: "La Rioja", shopSmall: "3,75 %", shopLarge: "3,75 %", industrySmall: "0 %", industryLarge: "1,5 %" },
	{ name: "Mendoza", shopSmall: "2,5 a 3 %", shopLarge: "4,5 a 5 %", industrySmall: "0,5 %", industryLarge: "1,5 %" },
	{ name: "Misiones", shopSmall: "4,5 %", shopLarge: "4,5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Neuquén", shopSmall: "5 %", shopLarge: "5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Río Negro", shopSmall: "5 %", shopLarge: "5 %", industrySmall: "1 %", industryLarge: "1 %" },
	{ name: "Salta", shopSmall: "5 %", shopLarge: "5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "San Juan", shopSmall: "3 %", shopLarge: "3 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "San Luis", shopSmall: "4,2 %", shopLarge: "4,2 %", industrySmall: "1,8 %", industryLarge: "1,8 %" },
	{ name: "Santa Cruz", shopSmall: "3 %", shopLarge: "3 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Santa Fe", shopSmall: "5 %", shopLarge: "5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Santiago del Estero", shopSmall: "3 %", shopLarge: "3 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
	{ name: "Tierra del Fuego", shopSmall: "5 %*", shopLarge: "5 %*", industrySmall: "1,5 %*", industryLarge: "1,5 %*" },
	{ name: "Tucumán", shopSmall: "3,5 %", shopLarge: "5 %", industrySmall: "1,5 %", industryLarge: "1,5 %" },
]

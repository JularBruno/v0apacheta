/**
 * Pymes by province, from the Ministerio de Trabajo's Observatorio de Empleo y Dinámica Empresarial
 * (OEDE, "Estadísticas por provincia", Cuadro 3: empresas por sector y tamaño, año 2024, from SIPA),
 * and population from INDEC's Censo 2022, resultados definitivos (cuadro resumen; the 24 partidos
 * del Gran Buenos Aires and the rest of the province from Cuadro 1.2 of the province's volume).
 *
 * Generated from the official workbooks, not typed by hand. Only industry, commerce and services: the
 * size table leaves out agro, mining, construction and utilities. A company with staff in several
 * provinces counts in each of them, so the provinces add up to more than the country.
 */
export type ProvinceRow = {
	name: string
	micro: number
	small: number
	medium: number
	large: number
	/** micro + small + medium in industry alone */
	industry: number
	population: number
}

export const PROVINCES: ProvinceRow[] = [
	{ name: "Conurbano (24 partidos)", micro: 53792, small: 23708, medium: 7187, large: 3893, industry: 16285, population: 10849398 },
	{ name: "Ciudad de Buenos Aires", micro: 83184, small: 29812, medium: 9319, large: 4653, industry: 10153, population: 3121707 },
	{ name: "Resto de Buenos Aires", micro: 52519, small: 17033, medium: 4733, large: 2950, industry: 7383, population: 6674598 },
	{ name: "Catamarca", micro: 1827, small: 591, medium: 237, large: 388, industry: 226, population: 429562 },
	{ name: "Córdoba", micro: 29853, small: 9475, medium: 2995, large: 2027, industry: 5370, population: 3840905 },
	{ name: "Corrientes", micro: 4407, small: 1622, medium: 578, large: 629, industry: 603, population: 1212696 },
	{ name: "Chaco", micro: 4581, small: 1311, medium: 500, large: 624, industry: 603, population: 1129606 },
	{ name: "Chubut", micro: 4524, small: 1719, medium: 542, large: 589, industry: 575, population: 592621 },
	{ name: "Entre Ríos", micro: 9229, small: 2719, medium: 896, large: 719, industry: 1463, population: 1425578 },
	{ name: "Formosa", micro: 1396, small: 443, medium: 159, large: 253, industry: 122, population: 607419 },
	{ name: "Jujuy", micro: 2514, small: 855, medium: 304, large: 439, industry: 273, population: 811611 },
	{ name: "La Pampa", micro: 3517, small: 889, medium: 259, large: 366, industry: 362, population: 361859 },
	{ name: "La Rioja", micro: 1718, small: 481, medium: 166, large: 316, industry: 178, population: 383865 },
	{ name: "Mendoza", micro: 11326, small: 4722, medium: 1433, large: 1255, industry: 2380, population: 2043540 },
	{ name: "Misiones", micro: 4987, small: 1768, medium: 713, large: 632, industry: 995, population: 1278873 },
	{ name: "Neuquén", micro: 5215, small: 2276, medium: 649, large: 815, industry: 536, population: 710814 },
	{ name: "Río Negro", micro: 5716, small: 2101, medium: 695, large: 685, industry: 639, population: 750768 },
	{ name: "Salta", micro: 4706, small: 1835, medium: 697, large: 769, industry: 578, population: 1441351 },
	{ name: "San Juan", micro: 3508, small: 1392, medium: 439, large: 553, industry: 721, population: 822853 },
	{ name: "San Luis", micro: 2727, small: 890, medium: 332, large: 528, industry: 383, population: 542069 },
	{ name: "Santa Cruz", micro: 2322, small: 881, medium: 309, large: 389, industry: 269, population: 337226 },
	{ name: "Santa Fe", micro: 27933, small: 9886, medium: 3104, large: 1986, industry: 5493, population: 3544908 },
	{ name: "Santiago del Estero", micro: 3282, small: 995, medium: 359, large: 453, industry: 330, population: 1060906 },
	{ name: "Tucumán", micro: 6304, small: 2262, medium: 813, large: 916, industry: 643, population: 1731820 },
	{ name: "Tierra del Fuego", micro: 1296, small: 617, medium: 211, large: 311, industry: 157, population: 185732 },
]

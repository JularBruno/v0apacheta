# Map steps — the whole trail

The step list of the whole map, stage by stage, written to be brought down to the app
(`app/dashboard/mapa/map-context.json`) and to the landing (`lib/trail/chapters.ts`) later.
It replaces [map-ch1-ch2.md](map-ch1-ch2.md) and [map-bifurcation.md](map-bifurcation.md), which stay
as the history of how we got here (D2). Stage names and card texts: [trail-naming.md](trail-naming.md).

**Status: v1.1, 2026-12-16. Draft for Bruno's review. Brought down to the app map (`map-context.json`), not committed.** Copy is internal draft:
no source credits (D1), no figure that isn't ✅ in the
[evidence register](methods/evidence-register.md) (D19), no promises, no shaming.

## The model

Every step has the same five parts:

| Part | What it is |
|---|---|
| **Tipo** | `hacer` (an action), `usar la app` (learn a screen by using it), `principio` (a lesson), `radar` (keep it in mind), `cierre` (closes a loop). |
| **Lección** | What the person understands after the step. |
| **Qué hacés** | The real action, in the app. |
| **Se confirma** | How the map knows, and what lets the person move on. **[auto]** the app sees it; **[botón]** the person says so. A button is always the way out when the app can't see it. |
| **Si no sale** | When to change course: perseverance vs. obstinacy. What changes is the method, never the goal. |

Rules that hold for every step: a signal that only informs never blocks; a step that teaches comes before
the step that acts on it; nothing is deleted (old → new ids at the end).

## The trail

```
1 Casas nuevas  →  ¿Tenés deudas?  →  A Sendero Norte  ┐
                                      B La cuesta del perro ┴→  3 La vertiente  →  4 El bosque de tabaquillos  →  5 La cumbre
```

Both routes aim at the same colchón. The route comes from what the person loads in Patrimonio at the end of
Casas nuevas (1.7): a debt or a negative balance leads to La cuesta del perro, otherwise Sendero Norte. It
can change any time in both directions, and the map never says "ruta con deudas" out loud.

## Where each tool lives

| Tool | Route in the app | Used in |
|---|---|---|
| Instalar la app | install button (`components/pwa`) | 1.1 |
| Avisos | `/dashboard/config` | 1.2, B.2 |
| Importar Excel | `/dashboard/importar` | 1.3, 1.7 |
| Migrar con IA | `/dashboard/carga-masiva` | 1.3 |
| Mochila, Fogón | `/dashboard/fogon` | 1.4, A.1, B.1 |
| Presupuesto con piedras | `/dashboard/presupuesto` | 1.5, 1.6, A.3, B.6, 3.0, 3.4 |
| Patrimonio | `/dashboard/patrimonio` | 1.7, B.7, 3.0, 3.3, 4.1, 4.3, 5.1, 5.3, 5.4 |
| Historial | `/dashboard/historial` | A.2 |
| Seguidor de Ahorro | `/dashboard/seguidor-ahorro` | 3.2, 4.2, 4.5, 5.2, 5.3 |
| Ayuda | `/dashboard/ayuda` | 1.4 |
| Donaciones | `/donaciones` | 5.5 |

---

## Stage 1 — Casas nuevas · *Punto de no retorno*

*Goal:* leave with the app installed and notified, last month's money loaded, the habit of writing things
down started, and a first month budgeted in stones. Casas nuevas is chapter 1 (Bruno, 2026-12-16).

| Id | Título | Tipo | Lección | Qué hacés | Se confirma | Si no sale |
|---|---|---|---|---|---|---|
| 1.1 | Instalá la app | usar la app | Con la app instalada la tenés a mano y te puede avisar. | Instalarla en el celular desde el navegador. | **[auto]** la app se abre desde el ícono, o **[botón]** "Ya la instalé". | Si tu celular no la deja instalar, seguí desde el navegador: no se pierde nada. |
| 1.2 | Activá los avisos | usar la app | Los avisos te ayudan a anotar sin depender de la memoria. | Configuración → Notificaciones: permitir avisos y activar el recordatorio diario. | **[auto]** hay una suscripción de avisos, o **[botón]** "Ahora no". | Si molestan, bajá la frecuencia en vez de apagarlos del todo. |
| 1.3 | Traé tu plata de antes | hacer | No podés mejorar lo que no ves. Empezá con plata real, no con una hoja en blanco. | Elegí una: importar tu Excel, migrar con IA o poner tu saldo actual. | **[auto]** hay movimientos o un saldo cargado, o **[botón]** "Arranco de cero". | Si un mes entero es mucho, empezá por el saldo o por una semana. Misma meta, camino más liviano. |
| 1.4 | Anotá, aunque sea poco | principio + usar la app | **Lo que no anotás, no lo ves.** Y lo que no ves, no lo podés cambiar. Anotar no es controlarte, es mirar. Alcanza con anotar el gasto el día que pasa, aunque sea chico: un día no dice nada, una semana empieza a mostrar algo, un mes arma el cuadro. | Con la Mochila (vive en el Fogón), anotá un gasto. Si te trabás, mirá Ayuda. | **[auto]** hay un gasto anotado. | Si te cuesta, anotá una sola cosa por día o contá con el recordatorio. Cambiás el método, no la meta. |
| 1.5 | Contá lo que entra | hacer | Todo plan parte de lo que entra. De ahí salen tus piedras. | En Presupuesto, anotá lo que vas a cobrar este mes y elegí cuánto vale una piedra. | **[auto]** hay un ingreso cargado y un valor de piedra elegido. | Si tu ingreso varía, anotá lo mínimo que seguro entra y sumá el resto cuando llegue. |
| 1.6 | Repartí tus piedras | hacer | Cada peso con nombre: primero lo que no se negocia, después el resto, cada cosa con su "para qué". El primer presupuesto nunca sale perfecto y los gustos entran, sin culpa. | Ponés piedras en lo fijo y repartís el resto entre las demás pilas. La Reserva es un plan: la plata sigue en tu saldo hasta que la pasás a «Mi reserva» con una transferencia. | **[auto]** no quedan piedras sueltas y hay 3 o más pilas con piedras. | Si se rompe la primera semana, pasá piedras de una pila a otra y seguí. Una pila que pide no es un error. |
| 1.7 | Anotá lo que tenés y lo que debés | hacer | Todo lo que tenés y vale plata es un **activo**, esté donde esté. Lo que debés es un **pasivo**: una camioneta es un activo, y lo que te falta pagar de ella es un pasivo. Tu **patrimonio neto** es lo que tenés menos lo que debés: puede dar negativo al principio y es un punto de partida, no un fracaso. Ver la deuda es el primer paso para ordenarla, y no es un fracaso moral: el enojo va contra las cuotas y los intereses, no contra vos. | En Patrimonio, un activo por lugar con su moneda (tu cuenta, "Dólares en casa" en USD, un plazo fijo, un fondo común, acciones o CEDEARs) y cada deuda como pasivo, con nombre y saldo. O importá todo por Excel. | **[auto]** hay al menos un activo o un pasivo (la «Mi reserva» vacía que trae toda cuenta no cuenta), o **[botón]** "No tengo nada que cargar". | Si no sabés el valor exacto, cargá una estimación y actualizala. Si todavía no querés mirar todo el número de una deuda, empezá por la más chica. |

**Al terminar 1.7: el desvío "¿Tenés deudas?"** No es un paso ni una pregunta que se contesta: el mapa mira
lo que la persona cargó en Patrimonio. Con una deuda con saldo, o un activo en negativo, sigue por La cuesta
del perro; si no, por el Sendero Norte. Se puede cambiar cuando quiera, desde el cartel del desvío. Si va por
el Sendero Norte y más tarde carga un pasivo con saldo, el mapa avisa: "Cargaste una deuda. La cuesta del
perro está disponible cuando quieras." No la mueve solo.

---

## Stage 2A — Sendero Norte · *Creí que era un carancho* (sin deudas)

*Goal:* live a full month noting everything, close it, and see where the money went.

| Id | Título | Tipo | Lección | Qué hacés | Se confirma | Si no sale |
|---|---|---|---|---|---|---|
| A.1 | Anotá durante un mes | hacer (hábito) | Un día no dice nada, una semana empieza a mostrar, un mes completa el cuadro. Cada gasto desmorona piedras de su pila; si una pide más, pasale piedras de otra. | Usá la Mochila todos los días del mes y mirá tus pilas. | **[auto]** 5 gastos registrados. La señal "anotaste en 3 días distintos de la semana" informa y no bloquea. | Si a la segunda semana no aparece la señal, cambiá el método (recordatorio diario, importar del banco cada semana), no la meta. |
| A.2 | Mirá adónde fue tu plata | usar la app | El historial es un espejo, no un juicio. | En Historial, filtrá por categoría. | **[auto]** abriste el historial y filtraste una vez. | Si todo cae en "otros", reordená las categorías antes de sacar conclusiones. |
| A.3 | Cerrá el mes | cierre | **Gastá menos de lo que ganás:** la regla madre, que no es matemática sino comportamiento. Una mirada corta al cerrar dice qué cambiar, y decidir antes del día 1 vale más que explicar después. | Cerrá el mes en Presupuesto: lo que sobró va a la reserva o al mes siguiente. Anotá un cambio y armá el mes que viene antes de que empiece. | **[auto]** hay un mes cerrado y el mes siguiente armado antes del día 1. | **Primer punto de decisión del mapa:** tras 3 meses cerrados, si lo que sobra no mejora, mirá ingreso, gasto fijo o deuda y cambiá una de las tres. No repitas lo mismo. |
| A.4 | Por si aparece una deuda | radar | Qué hacer si algún día debés, para no improvisar. Hoy no hace falta actuar. | Un vistazo a La cuesta del perro. Nada que cargar. | **[botón]** "Entendido". | — |

## Stage 2B — La cuesta del perro · *¿A que no sabés por qué le dicen así?* (con deudas)

*Goal:* see every debt, note every expense, don't miss a due date, choose how to cross, stop adding new
debt, and pay them off. A small contribution to the reserve keeps going the whole way, so both routes arrive
at the same colchón.

| Id | Título | Tipo | Lección | Qué hacés | Se confirma | Si no sale |
|---|---|---|---|---|---|---|
| B.1 | Anotá todos tus gastos | hacer (hábito) | Para pagar una deuda hay que saber por dónde se va la plata. Cada gasto cuenta. | Usá la Mochila todos los días. Si una pila pide, pasale piedras de otra. | **[auto]** 5 gastos registrados. Señal: 3 días distintos por semana, no bloquea. | Como en A.1: cambiá el método, no la meta. |
| B.2 | Que no se te pasen los avisos | usar la app | Un vencimiento olvidado cuesta plata. Los avisos lo evitan. | Reforzá los avisos: el recordatorio diario y, cuando exista, el aviso de vencimiento de cada deuda. | **[auto]** avisos activos y vencimiento cargado en cada pasivo (cuando exista el campo), o **[botón]** "Ahora no". | Si molestan, bajá la frecuencia. No los apagues sin reemplazo. |
| B.3 | Lo que cuesta deber | principio | La deuda de consumo crece sola. La **TNA** es la tasa anunciada, la **TEA** suma el interés sobre interés y el **CFT** suma además comisiones, seguros e impuestos. Las cuotas "sin interés" no son gratis: el costo está en el precio. Ejemplo: una TNA de 60% con interés mensual equivale a una TEA de 79,59% (E2). | Buscá en tus resúmenes la tasa, el CFT y el vencimiento de cada deuda. | **[botón]** "Tengo los datos". | — |
| B.4 | Elegí cómo cruzar | hacer | Hay dos órdenes: la más chica primero (ves avanzar rápido) o la más cara primero (con el mismo pago total, pagás menos interés, E9). Sirve el que podés sostener. | Cargá tasa, cuotas y vencimiento de cada pasivo (opcional), elegí el orden y un aporte chico a la reserva, que sigue. | **[auto]** hay un orden elegido. Señal: todos los pasivos con vencimiento. | Si el orden se estanca dos meses seguidos, cambiás de orden. No abandonás la meta. |
| B.5 | Frená la deuda nueva | hacer | No se achica una deuda mientras se suma otra. | Dejá la tarjeta y las cuotas nuevas (afuera de la app) y bajá las piedras de esa categoría. | **[auto]** el total de tus pasivos no sube respecto del que anotaste al terminar B.4. | Si sube dos meses, mirá qué gasto la alimenta. Volvés un tramo, no empezás de cero. |
| B.6 | Cerrá el mes | cierre | Igual que A.3, con la deuda a la vista: sobra o falta, y qué cambiar. | Cerrá el mes en Presupuesto, anotá un cambio y armá el mes que viene. El primer cierre es cuando termina el primer mes, aunque B.7 siga abierta. | **[auto]** hay un mes cerrado y el siguiente armado antes del día 1. | Igual que A.3. |
| B.7 | Limpiá tus deudas | hacer, **dos salidas** | Una piedra por vez: al terminar una deuda, ese pago pasa a la siguiente, hasta que no quede saldo. | Pagá y registrá cada pago en Patrimonio, siguiendo el orden de B.4. | **Salida 1 [auto]:** ningún pasivo con saldo. Hito: tu patrimonio neto deja de ser negativo, si empezaste en negativo. **Salida 2 [botón]:** "Sigo por mi cuenta" (una deuda larga o barata, pagada al día). El mapa sigue y los avisos se quedan. | Si pagás y el saldo no baja dos meses, el interés se está comiendo el pago: cambiá el orden, subí el ingreso, bajá un gasto fijo o hablá con quien te prestó. |

La salida 2 existe para que el mapa no se frene años por una deuda barata. Es una elección consciente y se
puede reabrir. La pantalla nunca nombra un banco ni una línea de crédito, y muestra el aviso legal ("no es
asesoramiento financiero", redacción a cargo de un abogado).

---

## Stage 3 — La vertiente · *Llená la cantimplora*

*Goal:* know what colchón you need, start filling it with the Reserva, and keep it filled.
The Reserva is a row every stone budget has by default (Bruno, 2026-12-16). Its stones are a plan: the money moves to the asset «Mi reserva», which every account gets at sign up, by a transfer (from the Mochila's «Reserva», the pile's «Apartar», or the month close).

| Id | Título | Tipo | Lección | Qué hacés | Se confirma | Si no sale |
|---|---|---|---|---|---|---|
| 3.0 | Mirá tu patrimonio y elegí tu colchón | hacer | Tu patrimonio neto dice dónde estás parado. Un colchón se mide en meses de lo esencial, no en un monto mágico. | En Patrimonio ves el neto y cómo cambió respecto del mes anterior. Mirás cuánto cuestan por mes tus piedras de "lo que no se negocia" (tu mes esencial) y elegís cuántos meses querés cubrir. Tu **Reserva** ya tiene adónde ir: toda cuenta nace con el activo «Mi reserva»; si preferís otro, lo elegís al cerrar el mes. | **[botón]** "Ya elegí cuántos meses". (Antes: la Reserva tiene un activo de destino; ahora toda cuenta lo tiene desde el alta.) | Si hoy no podés apartar, dejá la Reserva con cero piedras. Después se llena. |
| 3.1 | Tu colchón mínimo | hacer | Un mínimo disponible para que un imprevisto no te devuelva al crédito. Es un escudo, no una inversión. | La Reserva es un plan: separa piedras, pero la plata sigue en tu saldo. La apartás de verdad con una transferencia a «Mi reserva»: desde «Reserva» en la Mochila, o con «Apartar» en tu pila de Reserva. | **[auto]** «Mi reserva» (o el activo elegido al cerrar) tiene saldo. | Empezá con lo que haya. No frena el camino. |
| 3.2 | ¿Cuánto es suficiente? | hacer | El colchón se mide en meses de gastos esenciales. Si tu ingreso es irregular, conviene más margen. La app no sugiere un número de meses (sin fuente, E14). | En Seguidor de Ahorro, creá la meta "Colchón": tu mes esencial por los meses que elegís. | **[auto]** la meta existe. | Si cambian tus gastos esenciales (alquiler, un hijo), recalculá. |
| 3.3 | ¿Dónde guardarlo? | principio | El colchón tiene que estar disponible rápido y no perder contra la inflación. Cada lugar tiene su compromiso entre disponibilidad, rendimiento y riesgo. Conocé las opciones; la elección es tuya y no es asesoramiento. | En Patrimonio, ponele a «Mi reserva» el lugar y la moneda donde guardás tu colchón. Si lo tenés en otro activo, elegilo como destino al cerrar el mes. | **[botón]** "Ya sé dónde lo guardo". (Antes: el colchón está cargado con su moneda; «Mi reserva» ya existe desde el alta.) | Si mes a mes pierde valor frente a lo que suben tus gastos, revisá dónde está. No lo gastes. |
| 3.4 | Pagate primero | hacer (hábito) | El ahorro es lo primero que separás, no lo que sobra. Técnicas, elegí una: **1.** pagarte primero (apartar al armar el mes); **2.** que sea automático ("Igual que el mes pasado"); **3.** una meta con nombre (Seguidor de Ahorro); **4.** guardarlo aparte, en un activo propio; **5.** preguntarte antes de gastar si lo necesitás o si suma a tu meta; **6.** si te aumentan, apartar una parte antes de acostumbrarte. | Elegí una técnica y aplicala este mes: apartá piedras a la Reserva cuando armás el mes y pasá esa plata a «Mi reserva» apenas cobrás. | **[auto]** este mes pasaste plata a «Mi reserva» (piedras apartadas, no solo en plan; la transferencia del cierre cuenta para el mes que cerró). Señal (no bloquea): aporte 3 meses seguidos. | Si dos meses no llegás, cambiá la técnica o bajá el aporte. Cambia el monto o el método, no la regularidad. |
| 3.5 | Usalo y rellenalo | principio | Usar el colchón en una emergencia no es fracasar: para eso está. Después se repone. | Cuando lo uses, registrá la salida y creá una meta de reposición. | **[auto]** colchón repuesto o plan de reposición creado. | — |

Salida de La vertiente: meta alcanzada, o **[botón]** "Sigo por mi cuenta" (ahorrando en fecha). Son las mismas dos
salidas que en B.7.

---

## Stage 4 — El bosque de tabaquillos · *Qué bueno almorzar al reparo*

*Goal:* understand why money standing still loses value, why investing works like a snowball, and start
investing a little every month.

| Id | Título | Tipo | Lección | Qué hacés | Se confirma | Si no sale |
|---|---|---|---|---|---|---|
| 4.1 | Tu plata quieta pierde valor | principio | Con precios que suben, la misma plata compra cada año menos. Ejemplo con una tasa inventada: si los precios suben 30% en un año, $100.000 guardados compran lo que antes compraban $76.923. El colchón queda quieto a propósito, porque tiene que estar disponible. | En Patrimonio, mirá qué activos están quietos en pesos. | **[botón]** "Entendido". | — |
| 4.2 | La bola de nieve | principio | El primer tramo de ahorro es el que más tarda y cada tramo igual después tarda menos, pero solo si invertís: sin invertir, cada tramo tarda lo mismo. Los primeros años parecen un fracaso y no lo son, si medís. | Ponele números a una meta larga en Seguidor de Ahorro. | **[auto]** la meta está creada. | Si la curva se ve plana al principio, es lo esperable. Seguí midiendo antes de cambiar de método. |
| 4.3 | Invertí de a poco | hacer | Primero empatar la inflación, después crecer. De a poco, todos los meses. Apuntá a invertir el 25% de lo que ahorrás. Es una meta que proponemos, no una estadística. | En Patrimonio, registrá tu primera inversión como activo y actualizala todos los meses. | **[auto]** hay un activo de inversión con aportes registrados. | Si un mes no llegás, bajá el aporte y mantené el hábito. |
| 4.4 | ¿Cuánta caída aguantás? | principio | Invertir sin perder el sueño: elegí un riesgo que puedas sostener cuando baja. | Pensá cuánta caída soportarías sin vender. | **[botón]** "Entendido". | — |
| 4.5 | Planeá 5 años adelante | hacer | Un objetivo con número y fecha cambia cómo decidís hoy. | En Seguidor de Ahorro, creá una meta a más de un año; la app te dice cuánto aportar por mes. | **[auto]** hay una meta con fecha a más de 12 meses. | Si la fecha te abruma, achicá la meta, no el plazo. |
| 4.6 | Gastá con intención | principio | Si cada aumento se va en subir el nivel de vida, nunca sobra para invertir. Más en lo que importa, menos en lo que no. | Revisá tu historial y tu presupuesto: ¿dónde gastás más de lo que querías? | **[botón]** "Lo voy a pensar". | — |

---

## Stage 5 — La cumbre · *Banquito IGM*

*Goal:* spread what you have, decide what you want to build, plan your retirement, see how far you came,
and, if the app helped, help it go on.

| Id | Título | Tipo | Lección | Qué hacés | Se confirma | Si no sale |
|---|---|---|---|---|---|---|
| 5.1 | Repartí tu plata en distintos lugares | hacer | Ningún lugar gana siempre. Conviene algo en pesos que puedas usar, algo en dólares y algo que crezca. | En Patrimonio, revisá que tengas al menos 3 tipos de activos distintos. | **[auto]** hay 3 o más activos (la «Mi reserva» vacía no cuenta). | Empezá por uno nuevo y sumá de a uno. |
| 5.2 | ¿Qué querés construir? | hacer | Una idea con número se vuelve un objetivo. Puede ser un negocio u otro proyecto. | En Seguidor de Ahorro, creá una meta con el monto que necesitás para arrancar. | **[auto]** la meta existe, o **[botón]** "Por ahora no". | — |
| 5.3 | Tu fondo de retiro | hacer | Armá un fondo propio, con un porcentaje fijo, y empezá temprano. | Creá un activo "Fondo de retiro" y una meta con fecha. | **[auto]** hay un activo o una meta de retiro. | Si el porcentaje es mucho, empezá con menos y subilo. |
| 5.4 | Mirá cuánto avanzaste | cierre | El camino no termina, pero se nota cuánto recorriste. | Mirá si tu patrimonio neto crece mes a mes y si tus activos superan tus pasivos por un margen creciente. | **[auto]** patrimonio neto positivo y al menos 90 días de movimientos, y **[botón]** "Apacheta colocada". | — |
| 5.5 | Que el camino siga | cierre | Si la app te sirvió, podés ayudar a que siga. Es una vez, al final, con agradecimiento y sin presión. | Donar desde la página de Donaciones (en pesos), conocer el portfolio de Bruno (`/brunojular`) o contarle a alguien. | **[botón]** "Ya aporté" o "Más adelante". **Nunca bloquea**, ni cierra el mapa. | — |

El pedido de donación va **solo en 5.5** (decisión de Bruno, 2026-12-16). La copia nombra solo la donación en pesos
(D15). El portfolio va al lado, como segunda opción (Bruno, 2026-12-16; D20).

---

## Old → new ids

### From the app map (`map-context.json`)

| Old id | Old title | New id | How |
|---|---|---|---|
| 1.0 | Primera Apacheta | 1.1 | Install-the-app instructions moved here. The "el mapa es el método" intro goes to the landing and the onboarding. |
| 1.1 | Empezá a registrar (group, placeholder text) | 1.4 | Group retired; its idea is now 1.4. |
| 1.1.1 | Conocé el Centro de Ayuda | 1.4 | Ayuda is named inside 1.4. |
| 1.1.2 | Anotá tu balance | 1.3 | Widened to import, AI migration or current balance. |
| 1.1.3 | Seguí registrando | A.1, B.1 | Moved into each route. The notifications note went to 1.2. |
| 1.1.4 | — (never existed) | — | ⚠️ stays listed. |
| 1.2 | Gastá menos de lo que ganás | A.3, B.6 | The lesson lives in the monthly close. |
| 2.0 | Hacé un presupuesto | 1.5, 1.6 | Now the stone budget, in two steps. |
| 2.1 | Dale un nombre a cada peso | 1.6 | Merged. |
| 2.2 | Sabé cuánto te queda | A.1, B.1 | The piles show what is left. |
| 2.3 | "HOLA HICE HASTA ACA ESPERAME Revisá tu historial" | A.2 | ⚠️ the stray note is gone from the new title, recorded here. |
| 2.4 | Gastá en papel antes que en la realidad | A.3, B.6 | "Armá el mes que viene antes de que empiece". |
| 3.0 | Conocé tu patrimonio | 1.7, 3.0 | Loading goes to 1.7, at the end of Casas nuevas; 3.0 is the review and the choice of colchón. |
| 3.1 | Fondo de emergencia inicial | 3.1 | Retitled "Tu colchón mínimo". |
| 3.2 | ¿Tenés deudas? | 1.7 | The route now comes from what 1.7 loads in Patrimonio. |
| 3.3 | Fondo de emergencia completo | 3.2, 3.3 | Sizing and placing. |
| 3.4 | Liquidá tus deudas | B.4, B.7 | Teaching to B.4, paying to B.7. |
| 3.5 | Cómo salir de la deuda | B.3, B.4, A.4 | Split by concept. |
| 3.6 | Métodos para ahorrar | 3.4 | "Pagate primero", with the techniques. The "instrumentos que empaten la inflación" idea went to 3.3. |
| 4.0 | El secreto que pocos aplican | 4.1, 4.2 | Split. ⚠️ "duplicar el tiempo casi cuadruplica el resultado" (line 362) has no source and is dropped. |
| 4.1 | Invertí el 15% de tus ingresos | 4.3 | The 15% of income became 25% of what you save (Bruno, 2026-12-16). |
| 4.2 | Planeá 5 años adelante | 4.5 | Same. |
| 4.3 | Mejorá tu calidad de vida con intención | 4.6 | Retitled "Gastá con intención". |
| — | — | 4.4 | New: ¿Cuánta caída aguantás? |
| 5.0 | Construí tu portafolio | 5.1 | |
| 5.1 | Ahorrá para emprender | 5.2 | Widened to any project. |
| 5.2 | Tu fondo de retiro | 5.3 | The "regla del 4%" and "el Estado no alcanza" are out of public copy (no source). |
| 5.3 | La cima | 5.4, 5.5 | Split: the look back, and the donation that "aportá a los demás" never had. |

### From the October drafts

| Draft id | Now |
|---|---|
| 1.1 Tu primera piedra | landing and onboarding |
| 1.2 Traé tu último mes | 1.3 |
| 1.3 Mirá adónde fue tu plata | A.2 |
| 1.4 Gastá menos de lo que ganás | A.3, B.6 |
| 1.5 Tu primer presupuesto | 1.5, 1.6 |
| 1.6 Seguí registrando | A.1, B.1 |
| 1.7 Lo que tenés, 1.8 Lo que debés | 1.7, which also picks the route |
| 1.9 Ayuda y avisos | 1.1, 1.2, 1.4 |
| 1.10 Tus otras herramientas | 1.4 (the tool tour) |
| 1.11 Tu lugar en el mapa (day-0 photo) | ⚠️ pending, see Pendientes |
| 2.1 to 2.5 | A.1 to A.3, B.1, B.6, 1.6 |
| V.1 to V.4 | B.3, B.4, B.5, B.7 |
| A.1 Por si aparece una deuda | A.4 |
| 3.1 to 3.5 (aguada) | 3.1 to 3.5 |

---

## What the app needs for these steps

| # | Need | What I know | State |
|---|---|---|---|
| N1 | The route ("¿Tenés deudas?") and switching it | Picked from Patrimonio when 1.7 is done (a debt with a balance, or an asset below zero, leads to B). | Built: `mapRoute` on the user (A or B). |
| N2 | Debt fields: rate, cuotas, due date, notifications | See [product-requirements-debts.md](product-requirements-debts.md). | Proposal, not in TASKS.md. |
| N3 | A starting value for an asset | The form has name, type and currency. I did not find where the value is set. | ⚠️ to verify (affects 1.7). |
| N4 | Install detection | An install button exists. Detecting "opened from the icon" was not verified. | ⚠️ to verify (1.1). |
| N5 | "3 distinct days" signal | Movements carry dates. | Not verified. |
| N6 | A savings pile that moves stones to an asset | The Reserva does that: it is a fixed row of every stone budget and has one destination asset per user, «Mi reserva», created at sign up (accounts from before get it the first time they move money to it). | Built. Several savings piles would be new, and are not planned. |
| N7 | Month close and "next month created before day 1" | Built in the piedras budget. | To read from the API. |
| N8 | "Why write things down" article in Ayuda | Ayuda page exists. | Proposal: the 1.4 lesson plus three tips (anotá el día que pasa, usá la Mochila, activá el recordatorio). |
| N9 | Landing numbers | Landing badges read 1, A, B, 2, 3, 4; the step ids say 1, A, B, 3, 4, 5. | ⚠️ to align when bringing it down. |

## Decided on 2026-12-16

- **Savings pile:** the Reserva that already exists is the colchón's pile (3.0).
- **4.3 rule:** invest 25% of what you save.
- **The start:** Casas nuevas is chapter 1, with the phrase "Punto de no retorno".
- **Stage 4 principle:** the 25/25 rule stays: aim to save 25% of what you earn and to invest 25% of that.
- **5.5:** the portfolio goes next to the donation.
- **The fork:** Casas nuevas ends by loading what you have and what you owe (1.7), and that picks the route: a debt or a negative balance leads to La cuesta del perro, otherwise Sendero Norte. The person no longer answers the question (it replaces that part of D24, back to D18's "con deudas = un pasivo con saldo"). Sendero Norte and La cuesta del perro lose their first step and are numbered again (A.1 to A.4, B.1 to B.7).

## Pendientes (Bruno to decide)

1. **The day-0 photo** (old 1.11): a saved snapshot of your balance and net worth on the day you start, so months later you can compare against it. The app has no such thing yet. Without it, the "is my net worth growing?" question in 3.0 and 5.4 compares only against last month. Options: build it, reuse the first Patrimonio reading, or leave it out.
2. **Route B, which comes first:** in La cuesta del perro there are two steps. "Cerrá el mes" (B.6) is the monthly look at the budget. "Limpiá tus deudas" (B.7) is paying the debts, which can take many months. I put the monthly close first so it doesn't wait for the debts to end. If you prefer the reverse, say so.
3. **Inflation figure:** no inflation figure is used in any copy. The only one in the docs is 33,4% year on year at 2026-09-30 (evidence register E5, ◐, from a BCRA series, not from INDEC). Step 4.1 uses an invented rate on purpose. Before naming a real inflation figure, read it at INDEC.

## Bringing it down to the map (later)

1. `app/dashboard/mapa/map-context.json`: new stages and steps from the tables above (`validation` from **Se confirma**).
2. `lib/trail/chapters.ts`: align badges with the ids (N9).
3. Ayuda: the "why write things down" article (N8).
4. `TASKS.md`: debt fields and notifications (N2), once decided.

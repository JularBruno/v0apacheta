# Presupuesto con piedras: cómo habla

How the stone budget (`/dashboard/presupuesto`) talks: the tone, the words it uses, the ones it
never uses, and where each text lives. Every string of the view is in
[`lib/piedras/copy.ts`](../../lib/piedras/copy.ts). The push that talks about the budget lives
in the API (`neptuno/src/notifications/budget-status.ts`). Change a text there, never inline in
a component.

Status: v1, 2026-12-15, written with the build (phases 2–4 of the piedras plan).

## The idea in one line

What comes in this month becomes stones. Every stone has a place (a pile), every expense
crumbles stones from its pile, and whatever is left at the end goes to the reserve or to the
next month. A pile is never "wrong": when it runs out, it **asks** for more, and you decide
where that comes from.

## Tone

- **Vos**, always: "Anotá lo que entra", "Repartí lo que queda", "Cerralo cuando quieras".
  Never tú or usted.
- **No guilt.** Going past a pile is information, not a failure. The pile *pide*; nobody *se
  pasó*.
- **No red.** No state of the view is red: a pile that asks is ochre, the reserve is sea
  green, used stones are dotted. A category's own color tints its stones, and the chart keeps
  category colors; colors never stand for "bad".
- **Short and concrete.** Numbers in stones first, with pesos in brackets when they help:
  "Salidas pidió 2 piedras más ($30.000)".
- **Always a way out.** Every "pide" comes with what you can do: "Tocá una pila que brilla
  para pasárselas", "Podés pasarle de otra pila", "Podés dejarlo así por ahora".
- **No promises, no posters.** No "¡Vas genial!", no "¡Seguí así, campeón!". "Vas bien" is
  the most it says, and only with the numbers behind it.

## Vocabulary

| Word | Means | Example |
|---|---|---|
| piedra | One unit of money the person types ($30.000 until they pick another) | "¿Cuánto vale una piedra? $30.000" |
| pila | A category's stones for the month | "Tus pilas de diciembre" |
| suelta(s) | Stones that don't have a pile yet | "30 piedras sueltas · $450.000 sin pila" |
| Lo que no se negocia | The fixed group (rent, services, taxes) | Step 2 of the setup |
| El resto | The flexible group | Step 3 of the setup |
| reserva | Stones set apart, not to be spent. **Only a plan**: the money stays in the balance until a transfer moves it to «Mi reserva» (created with every account). Its stones are "en plan" until then, "apartadas" after | "10 en plan" / "10 apartadas" |
| desmoronar(se) | What an expense does to stones: a stone goes once more than half of it is spent | "Cada gasto desmorona piedras de su pila." |
| pedir | What a pile does when spending goes past its stones | "Salidas pidió 2 piedras más." |
| pasar (piedras) | Moving stones from one pile to another | "Listo: pasaste 2 piedras de las sueltas a Salidas." |
| apartar | Setting money aside in the reserve | "Ya la aparté" |
| juntar | Gathering what's left at the close | "Juntar lo que sobró" |
| sobrar | What's left at the end of the month | "Sobraron 48 piedras ($720.000)." |
| cerrar | Ending a month (to the reserve, or to the next month) | "Cerrar diciembre" |

## What we never say

| Never | Say instead |
|---|---|
| "Te pasaste", "excediste", "excedido/a" | "{pila} pidió N piedras más" |
| "Debés", "tenés que" | "Podés…", or just the action: "Sacá alguna con el − de otra pila." |
| "Intentá…", "Intenta…" | The action itself: "Anotá lo que entra." |
| "Gastaste de más", "sobregiro" | "pide $X · usó $Y" |
| "Funcionalidad en desarrollo" | Leave it out until it exists |
| Red, "alerta", "peligro" | The ochre state and the words above |

`components/piedras/__tests__/copy-guardrail.test.ts` checks the view's strings for tú,
usted, debés, "te pasaste", excedido/a, intentá and "funcionalidad en desarrollo". The API
push has the same check in `budget-status.spec.ts`.

## The texts by moment

**Setting up the month** (Lo que entra → Lo que no se negocia → El resto), in numbered parts: "Paso 1 de 3 · Lo
que entra" over the title, and a line of 3 numbered dots (done ✓, current dark, next outlined). The main button
names where it goes: "Repartir 100 piedras → Lo que no se negocia", "Seguir: El resto →", "Empezar diciembre".
- "¿Qué entra este mes?" / "Anotá lo que vas a cobrar en diciembre. De acá salen tus piedras; después las repartís
  en dos partes: lo que no se negocia y el resto."
- "¿Cuánto vale una piedra?" is a field, not a choice of suggested values: the amount, "Usar
  $X", and "Con $15.000 por piedra, son 100 piedras." under it. "Más chica, más piedras para
  repartir. La podés cambiar cuando quieras, también con el mes empezado."
- "Primero lo que pagás sí o sí: alquiler, servicios, impuestos. Tocá una pila para sumarle una piedra, o mantenela
  apretada. Después sigue el resto."
- "Repartí lo que queda entre las demás pilas y la Reserva, que es lo que apartás: no se gasta. Con esto empezás el
  mes."
- "No quedan piedras sueltas. Sacá alguna con el − de otra pila."

**During the month**
- "Día 15 de 31 · quedan $1.140.000"
- Next to "Tus pilas de diciembre", a small heap of all the month's stones (spent ones as
  outlines): "Te quedan 76 de 90 piedras y 10 en la reserva" / "Gastado hasta ahora: $47.000".
- Each pile's row: "queda $255.000" / "gastado $40.000" under its name.
- A stone goes (crumbles, counts as used) once more than half of it is spent: with stones of
  $15.000, $7.500 takes none and $7.501 takes one. The close never counts more stones than the
  money really left.
- "Cada gasto desmorona piedras de su pila. Lo punteado ya se usó."
- "Salidas pidió 2 piedras más ($30.000). Tocá una pila que brilla para pasárselas."
- "… Ninguna pila tiene tantas enteras: podés dejarlo así por ahora."
- Changing what a stone is worth: a full row at the top reads "¿Cuánto vale una piedra?" with the
  amount in large type and "Cambiar". Not "1 piedra = $15.000": the "=" reads like a formula.
  "Tus pilas guardan la misma plata: cambia cuántas piedras son." / "Listo: ahora cada piedra vale
  $10.000. Tus pilas guardan la misma plata."

**Versión anterior** (a button in the header, `?vista=anterior`)
- The budget page as it was before the stones, on the same plan. "Estás viendo la versión
  anterior del presupuesto. Lo que cambies acá se guarda en tus piedras." / "Volver a las
  piedras".
- A category's budget becomes whole stones: "Súper quedó en 21 piedras ($315.000): se guarda en
  piedras enteras." / "…: no había más piedras sueltas." An income stays as typed.

**The close**
- "Cerró noviembre" / "¿Qué hacés con lo que sobró? A la reserva, o que arranquen diciembre."
- "Pasaste $870.000 de tu saldo a Mi reserva. Lo ves en Patrimonio."
- "Diciembre arranca con 48 piedras de más."
- "Noviembre sigue abierto. Lo cerrás cuando quieras." (after "Después")

**The push** (Tuesday and Saturday, 19:00)
- With stones: "Salidas pidió 2 piedras más. Podés pasarle de otra pila." / "Salidas pidió 3
  piedras más y hay 1 pila más que pide. Podés pasarles de otras pilas." / "Vas bien: te
  quedan 54 de 58 piedras en tus pilas y va el 48% del mes."
- Without stones (a budget only in pesos): "Comida pidió $12.000 más de lo que le diste.
  Podés pasarle de otra categoría." / "Vas bien: llevás el 28% del presupuesto y va el 33%
  del mes."

### The Reserva is a plan (from the stones and from the Mochila)

- Under the Reserva pile, while its money is still in the balance: "Es un plan: la plata sigue en tu saldo hasta que la pasás a tu reserva." and the button "Apartar $150.000".
- In the Mochila, with the expenses' gear: "Reserva" / "transferencia" (the canteen). It's not a category: it opens the transfer.
- The transfer's dialog: "Apartá tu reserva" / "La Reserva de tu presupuesto es un plan: separa piedras, pero la plata sigue en tu saldo. Para apartarla de verdad, pasala a «Mi reserva» con una transferencia. Después la ves en Patrimonio. Este mes te falta pasar $100.000."
- The map says it too: 1.6 (the Reserva is a plan), 1.7 (why «Mi reserva» is already in Patrimonio, and how money reaches it), 3.0 («Mi reserva» is created with your account) and 3.1 (how to move the money).

### The stones on the map (2026-12-16)

- 1.6 "Repartí tus piedras" explains, in this order: budgeting is deciding before spending; what comes in splits into stones of a fixed value ("$30.000 si no elegís otro"), placed in piles, fixed first and then the rest; each expense wears the stones of its pile, and "cuando usaste más de la mitad de una piedra, esa piedra se va"; the first budget is never perfect.
- Its action follows the three numbered parts of the setup: "lo que entra, lo que no se negocia y el resto".
- A.3 and B.6 "Cerrá el mes": what closing means (what was left goes to the reserve or to next month), when ("desde su último día"; if it slips by, Presupuesto offers it as soon as the next month starts), and a "Seguir sin cerrar" button so nobody is stuck waiting for the month to end.
- These texts live in `app/dashboard/mapa/map-context.json`; `map-steps.md` still has the earlier wording.

## Open

- The `/camino` chapter "Cada peso, en su lugar" (`lib/trail/chapters.ts`) should point at the
  piedras once that file's pending changes from the trail work are committed.
- "Recordatorios de pago" under "Distribución" still shows the old "Funcionalidad en desarrollo"
  cards (`components/payment-reminder`). Bruno chose to leave them as they are for now.
- The previous version keeps the old category cards (`components/budget/category-card.tsx`),
  with their "excedido" and red tones. Only the texts around them follow this guide.

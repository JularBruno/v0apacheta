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
| piedra | One unit of money the person chose (round, near 1% of what comes in) | "1 piedra = $15.000" |
| pila | A category's stones for the month | "Tus pilas de diciembre" |
| suelta(s) | Stones that don't have a pile yet | "30 piedras sueltas · $450.000 sin pila" |
| Lo que no se negocia | The fixed group (rent, services, taxes) | Step 2 of the setup |
| El resto | The flexible group | Step 3 of the setup |
| reserva | Stones set apart, not to be spent; at the close, a real transfer to an asset | "10 apartadas" |
| desmoronar(se) | What an expense does to stones | "Cada gasto desmorona piedras de su pila." |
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

**Setting up the month** (Lo que entra → Lo que no se negocia → El resto)
- "¿Qué entra este mes?" / "Anotá lo que vas a cobrar en diciembre. De ahí salen tus piedras."
- "¿Cuánto vale una piedra?" / "Más chica, más piedras para repartir. Lo podés cambiar cuando
  armes enero."
- "Lo que pagás sí o sí. Tocá una pila para sumarle una piedra, o mantenela apretada."
- "Repartí lo que queda. La reserva es lo que apartás: no se gasta."
- "No quedan piedras sueltas. Sacá alguna con el − de otra pila."

**During the month**
- "Día 15 de 31 · quedan 76 piedras ($1.140.000)"
- "Cada gasto desmorona piedras de su pila. Lo punteado ya se usó."
- "Salidas pidió 2 piedras más ($30.000). Tocá una pila que brilla para pasárselas."
- "… Ninguna pila tiene tantas enteras: podés dejarlo así por ahora."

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

## Open

- The `/camino` chapter "Cada peso, en su lugar" (`lib/trail/chapters.ts`) should point at the
  piedras once that file's pending changes from the trail work are committed.
- "Recordatorios de pago" under "En números" still shows the old "Funcionalidad en desarrollo"
  cards (`components/payment-reminder`). They should be rewritten or hidden.

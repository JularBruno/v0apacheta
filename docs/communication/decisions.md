# Decisions log

Newest first. This file overrides every other file in `docs/communication/`.

## 2026-12-14

| # | Decision | Effect |
|---|---|---|
| D23 | **The landing tells the trail as a walk, with the fork drawn.** Bruno's new places and titles (El estacionamiento / El pegue … La cumbre / Banquito IGM) replace the D13 names on the landing. Titles may tell the walk; they no longer have to state the action. Cards with a figure name its source. | Applied to `lib/trail/chapters.ts` and `components/camino/` (not committed). The app map (`map-context.json`), step docs and `trail-naming.md` still to be realigned. |
| D24 | *(proposed, not confirmed by Bruno)* **The map is replanned for the new trail (2026-12-16).** Stage 1 (Casas nuevas) is install, avisos, bring last month, write things down, income, and the stone budget; D14 still holds (the first budget is in chapter 1). **The person answers "¿Tenés deudas?"** after the first budget; it decides the route and replaces D18's "con deudas = a recorded pasivo" (B.1 is the step that records debts). Sendero Norte starts by recording assets (dollars, other accounts, investments). La vertiente's 3.0 is a review plus choosing the colchón and creating the savings pile; 3.4 teaches saving techniques. Stage 4 centers on inflation eroding idle money and the snowball effect. Stage 5 ends with a donation request, once, at the end, never blocking. | Written in [map-steps.md](map-steps.md), which replaces `map-ch1-ch2.md` and `map-bifurcation.md`. D20: donations return as an option in 5.5. Open items in "Pendientes" there. |
| D25 | *(proposed, not confirmed by Bruno)* **Casas nuevas is chapter 1**, with the phrase "Punto de no retorno". **The Reserva that every stone budget already has is the colchón's savings pile**; the person picks its destination asset in 3.0. **Stage 4 invests 25% of what you save** (4.3) and keeps the 25/25 principle. The portfolio goes next to the donation in 5.5. | `map-steps.md` updated. Open: the day-0 photo, the order of B.7 and B.8. |

## 2026-12-05

| # | Decision | Effect |
|---|---|---|
| D22 | **The corzuela post names the book it follows:** *Sociedades indígenas de las Sierras Centrales. Arqueología de Córdoba y San Luis* (Laguens y Bonnin, Editorial UNC). Only this post; the other Animalitos posts don't have to cite it (Bruno, 2026-12-05). Blog posts keep listing their sources in `seo.sources`, as they already do. | A one-off exception to rule 2 in `CLAUDE.md` (no source credits), which still holds for the money methods. Open: whether the other series credit their data sources in the social posts, e.g. the RIGI monitor. Plan: `posts/2026-12-08-corzuela.md`. |

## 2026-11-11

| # | Decision | Effect |
|---|---|---|
| D20 | **Apacheta's main purpose is Bruno's portfolio:** the flagship proof that he builds management systems ("sistemas de gestión"). The landing says so, and the portfolio (`/brunojular`, which already has Apacheta as a case study) is promoted where donations were. | Replaces D15's focus (academy, community, donations) as the reason the app exists; the map and the Cuadernito stay as what the system does. Landing and header changes are code, so they're proposals; the header rule in `v0apacheta/CLAUDE.md` names the donation button and would change too. Open: donations removed or kept as a secondary page. |
| D21 | **Humble framing.** Apacheta is just a system: a set of coordinated information we try to build as a community. It doesn't claim to be *the* method, the best methods, or the road to wealth. | Tones down D17 and the "compilación de los mejores métodos" pillar in `brand-guideline.md`. The workbook's story, value proposition and "how we say wealth" table get rewritten in this register. |

## 2026-10-25

| # | Decision | Effect |
|---|---|---|
| D15 | **Focus now: the academy (the map as a method), the community, and donations.** A stable coin ("nuestra moneda") and an account/cash/stock manager for businesses are **possible future forks**, not current scope. Revenue comes later, probably as a fintech or a business tool. | No crypto or coin in current copy. Bruno's earlier vision in [brand-workbook.md](brand-workbook.md) is superseded by its v2. |
| D16 | **Main marketing is the street, not social media:** apacheta stickers, real apachetas, pasacalles, pasquines. Social media and the Cuadernito support it. | [brand-workbook.md](brand-workbook.md) reads every station street-first; `channels.md` to be updated when station 3 closes. |
| D17 | **The map is told as a method that leads to building wealth:** a set of financial principles, in order, adapted to Argentina, that ends in patrimonio. Stronger tone than before, still no promises of amounts or timelines. | Storytelling and value proposition in [brand-workbook.md](brand-workbook.md); brand-guideline §2 to follow. |
| D18 | **The fork (El vado).** "Con deudas" = a recorded pasivo with a balance to pay; an activo alone (a truck) is not a debt. The vado has one paying stone with two exits (all clean, or "sigo por mi cuenta"). The route and baselines live as string references inside the step. Both routes aim at a colchón. The map keeps one trail and changes the landscape. | `map-bifurcation.md` (draft v2). |
| D19 | **Figures come from the evidence register.** The numbers in the old step texts (100% annual, 120% TEA, US$500–1000, 3–6 months) are dropped or regraded. Only ✅ rows reach public copy, with their "as of" date. | `methods/evidence-register.md`. |

## 2026-09-30

| # | Decision | Effect |
|---|---|---|
| D1 | **No source credits in public copy.** "Inspirado en…" and similar are removed and must not return. | Cleanup done 2026-09-30 across `brand-guideline.md`, `channels.md`, `audiences.md`, `README.md`, `methods/`. Source names stay only in internal `methods/` notes (Bruno OK'd keeping them). |
| D2 | **No step is ever deleted.** Steps may be renamed, moved, merged (content kept), or marked pending. | Tracked in `trail-naming.md`. Moves recorded as old → new id. |
| D3 | **Chapters are not final.** Names and count get replanned from pedagogy. | "La cima" vs. "Libertad" is moot until then. |
| D4 | Bugs in the current map stay **listed, not silently fixed**. | See `trail-naming.md`. |
| D5 | LinkedIn: **both voices** (Bruno personal, Apacheta page), same values. | `channels.md`. |
| D6 | Docs mix English structure and Spanish copy. | All copy in vos. |
| D7 | Bruno keeps sharing material; we build the map as a **full pedagogic course + content**. | `method-intake` skill; `next-chat-brief.md`. |
| D8 | Numbers verified at the original before public use, even without crediting. | `methods/` tables. |
| D9 | An apacheta is a **class**, not only an in-app action. Provisional types: hacer, usar la app, principio, tener en el radar. | Course design; type names still open. |
| D10 | **The route forks early** (con deudas / sin deudas). | Needs the debt question early; see `trail-naming.md`. |
| D11 | **The whole map is open to rework.** Every current step is mapped, not defended. D2 still applies: old → new id is recorded. | Validation is mixed (habit steps by action, wealth steps by result); its design comes later. |
| D12 | **Chapter 1 is the full diagnostic plus the whole app's usability.** Patrimonio (3.0) and the debt question (3.2) move into it; each app screen is introduced in Ch. 1. | Chapter 1 redesign; old → new ids go in `trail-naming.md` once the map is approved. |
| D13 | **Chapter naming system: place + action title + bajada.** Places are stretches of a Sierras trail (Al pie del camino, La huella, El vado, La aguada, La cuesta, La cumbre). Chapter 1 title: "Sabé dónde estás parado". Voice: baqueano (someone who knows the trail, doesn't push), Córdoba tone via humor and local places, not forced slang. | Titles recorded in `trail-naming.md`. Next: update the brand voice and write landing copy in docs. |
| D14 | **The first budget lives in chapter 1** (Bruno: budget income and expenses in the first chapter). Old 2.0 and 2.1 merge into 1.5; chapter 2 becomes "live with your budget". | `map-ch1-ch2.md`; old → new ids in `trail-naming.md`. |

## Open

- "Gastá con propósito" as a chapter 2 principle: proposed, not confirmed.
- (Accepted as the default, 2026-10-25) The vado starts after chapter 2; right after 1.8 stays an option.
- Debt data model (rate, cuotas, due date) and its notifications: proposed in `product-requirements-debts.md`, not decided.
- Mascot: Ceibo (Bruno's dog) as a possible future mascot. Idea only.
- Final chapter count: 5, plus "El vado" for ruta B (order vs. "La aguada" open).
- Real Córdoba phrases from Bruno to season the tone.
- Evidence policy: peer-reviewed sources cited for factual claims as a narrow carve-out of D1? (Bruno to decide.)
- Sequence (teach before act, full fund vs. debt order) — belongs to the course design.
- Disclaimer wording ("no es asesoramiento financiero").
- (Closed) `methods/` keeps source names as internal notes; Bruno will use them later.

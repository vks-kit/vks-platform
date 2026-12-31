# Rules for anyone (or any AI) editing this repo

## House rules (always)
- Never write raw colours (hex, rgb) or one-off shadows in apps/. Use tokens from packages/ui/src/styles/theme.css.
- Never import Radix or shadcn directly in an app. Import from "@vks-kit/ui".
- New UI part = add to packages/ui + add to apps/gallery, in the same change.
- Lao UI text: keep line-height >= 1.5, use normalizeLao() before comparing names.
- Free text from users: run cleanText() from @vks-kit/types before saving.
- Keep animations to transform/opacity. Respect prefers-reduced-motion: there is NO global rule; perf.tsx puts reduced-motion users in the lite tier, so give every loop / blur a `[data-perf=lite]` fallback (and a reduced-motion one for safety).
- Icons: import from "@vks-kit/ui/icons" (never "lucide-react" in an app).

The first three and the icon rule are enforced by `packages/ui/test/guards.test.ts` — `npm test` fails if you break them.

## Design thinking (every page — keep it uncluttered)
Full guide: `docs/ai/design-thinking.md` (docs site: #/docs/design-thinking).
- **One job per page**: write the question the page answers; the first screen answers it.
- **Content first**: PageHeader → one control row (~44 px) → the main content. View switches go in PageHeader actions.
- **Hide what is used sometimes**: 1-3 everyday controls visible; the rest behind one "Filter" Popover (sheet on phone) with a count badge. Active filters = removable chips; Reset only when something is set.
- **≤ 5 headline numbers** in one slim row, each leading somewhere. **Say it once**: never show the same fact twice.
- **Merge, don't stack**: ≤ 3 blocks above the main content; related small cards become one strip.
- **Help is one muted line**, not a card. **Counts on the controls** (Backend 19), not in a summary block.
- Check at 360 px and 1440×900 before calling a screen done.

## Phone rules (every screen — from the Call Center bugs of 11/2026)
Full text: `docs/ai/design-thinking.md` (rules "Phone lists" … "Check it like a phone").
- **Lists**: 2 lines per row, ~8 rows per 360×780 screen — `DataTable mode="rows"` (columns marked `row: "title" | "sub" | "action"`), never a tall label/value card per row. Second action = `SwipeRow`.
- **Popups**: one big main action; rare ones (edit, delete, block) behind ⋯ — `FormActions`. The ✕ closes; no extra Close button.
- **Long forms**: parts not needed every time fold on a phone and say what is missing — `FoldSection`. A save that cannot run yet says why — `Button disabledReason`.
- **Sheets**: never a sheet on a sheet (pickers slide in inside it); buttons never scroll away — `SheetContent footer={…}`.
- **Frame**: on a phone the bottom nav is the frame — `AppShell phoneHeader={false}` when the bar would only repeat the nav, `profile={{ id, name, sub }}` for the signed-in person.
- **Phone bar** (owner, 31/12/2026): a new app takes its bar from the kit, `AppShell tabBar`, never a hand-built one. Pick by what people do most, two at most: `docs/ai/tab-bar.md` ("Which bar to pick"). Apps already on `BottomNav` change only when asked.
- **Profile = settings** (owner, 24/12/2026): the profile button (desktop: under the sidebar, phone: last tab ຂ້ອຍ) opens `SettingsPage`, never a hand-built "my profile" page. Pass `me` (read only from VKS HR), `systems` and `onSignOut`. Links to other VKS systems live only in its section ລະບົບ VKS and only for systems the person may open (the server says which); never a button on a work page. `ProfileView` is for somebody else's record.
- **Tap opens**: a card or row tap opens the thing; moving/marking happens inside — `Kanban phoneTap="open"`.
- **Grids and lists** use `grid-cols-[minmax(0,1fr)]` / `min-w-0`: a long line truncates, a row never gets wider than the screen.
- **Before "done"**: `npx vks-check <url> --login <email:pass> --open "<button>"` must pass (360×640, 390×844, 1440×900: nothing too wide, sheet buttons on screen, 44 px taps, no console errors). `vks-guard` checks the code; `vks-check` checks what a phone actually shows.

## Before you build any UI: search the catalogue
1. Open `llms.txt` (repo root). It lists every part by group with a one-line "what it is" and its exports.
2. Open the matching `docs/ai/<slug>.md`: import line, "when to use" (from the source doc comment), code, examples, props, notes.
3. Decide, in this order:
   - **Reuse** — a part fits: use it as-is.
   - **Extend** — it almost fits: add a prop or variant to that part (additive only, never change existing behaviour).
   - **Add** — nothing fits: follow "Adding a new UI feature" below.
4. Quick search: `rg -i "<word>" llms.txt docs/ai` or `rg "export function" packages/ui/src/components`.

## The 16 parts you will use most
| Need | Use | Catalogue |
|---|---|---|
| Any button | `Button` (variants: default, action, gold, outline, ghost…) | docs/ai/button.md |
| Panel / tile | `Card`, `CardHeader`, `CardContent`… | docs/ai/card.md |
| Text field | `Input`, `Textarea`, `Label` | docs/ai/input.md |
| Short fixed list | `Select` | docs/ai/select.md |
| Long / searchable list | `Combobox` | docs/ai/combobox.md |
| Confirm / small form | `Dialog` (sheet on phone) | docs/ai/dialog.md |
| Slide-in panel | `Sheet` | docs/ai/sheet.md |
| Record detail | `Drawer` | docs/ai/drawer.md |
| Table with sort/search | `DataTable` | docs/ai/data-table.md |
| Feedback after an action | `toast` | docs/ai/toast.md |
| Page frame + nav | `AppShell` | docs/ai/app-shell.md |
| Phone bar of a new app | `AppShell tabBar` (`TabBar`): pick search, action, live, shrink or More | docs/ai/tab-bar.md |
| Page title + actions | `PageHeader` | docs/ai/page-header.md |
| Date | `DatePicker` / `DateRangePicker` | docs/ai/date-picker.md |
| Status pill | `Badge` | docs/ai/badge.md |
| Nothing here / loading | `Empty`, `Skeleton` | docs/ai/offline-empty.md, docs/ai/loading.md |

Heavy parts are lazy subpaths: `@vks-kit/ui/charts`, `@vks-kit/ui/map`, `@vks-kit/ui/kanban`, `@vks-kit/ui/scan`, `@vks-kit/ui/hr` (HR app composites).

## Adding a new UI feature (future sessions — follow every step)
1. **Search first** (section above). Write down which part you checked and why it doesn't fit.
2. **Prefer extending**: a new `variant`/prop on an existing part beats a new component. Keep the public API additive.
3. **Where the code goes**:
   - Normal part → `packages/ui/src/components/<file>.tsx`, and make sure `packages/ui/src/index.ts` re-exports it.
   - Big dependency (charts, maps, camera…) → `packages/ui/src/heavy/<x>.tsx` + a subpath in `packages/ui/package.json` "exports". Never pull it into the main entry.
   - No new npm packages unless the user agrees.
4. **Doc comment on every exported component**, in the house form, directly above the export:
   `/** Use for X; for Y use Z instead. */`
5. **Styling**: tokens only (`bg-primary`, `text-muted-foreground`, `var(--success)`…). A new colour means a new token in `theme.css` (light + dark), not a hex.
6. **Icons** from `@vks-kit/ui/icons` in apps (inside packages/ui, `lucide-react` is fine).
7. **Motion & touch**: transform/opacity only; reduced motion snaps; ≤ 400 ms on phones; lite mode (`usePerf`) drops blur and loops; touch targets ≥ 44 px; Lao line-height ≥ 1.5; 16 px inputs (no iOS zoom).
8. **Gallery**: add a demo to `apps/gallery/src/App.tsx` or `More.tsx`.
9. **Docs**: add a `Doc` entry in `apps/docs/src/docs/<group>.tsx` (slug, name, group, desc, file, importLine, demo, code, props, notes). Every exported component name must appear in some entry's `importLine`; sub-parts can go in an existing entry's importLine plus an `examples` item.
10. **Regenerate the catalogue**: `npm run ai:index` (commits `llms.txt`, `docs/ai/*.md`, `apps/docs/public/*`). Never hand-edit those files.
11. **Tests**: `npm test` (guards + unit). Add a unit test for any pure logic (sorting, dates, parsing).
12. **Types & builds**: `npm run typecheck`, `npm run build`, `npm run build:docs` all pass.

**Definition of done**: the part is in packages/ui with a house-form doc comment, shown in the gallery, has a docs entry, `npm run ai:index` has been run, and test + typecheck + both builds are green. If any one is missing, it is not done.

## Commands
| Command | What |
|---|---|
| `npm test` | unit tests + guardrails (imports, raw colours, doc comments, docs coverage, catalogue freshness) |
| `npm run ai:index` | regenerate llms.txt + docs/ai from the docs registry |
| `npm run typecheck` | tsc over packages and apps |
| `npm run dev` / `npm run build` | gallery (:5199) |
| `npm run dev:docs` / `npm run build:docs` | docs site (preview :5200) |
| `npm run kit:publish -- x.y.z` | release: bump types/core/ui together, run every check, publish to GitHub Packages, then **deploy the docs (https://ui.vks-security.com) and the gallery** and check the live docs show x.y.z. `--dry` = checks only; `--no-deploy` = publish without touching the sites. Commit + push afterwards. |

## Scope
GAS and Alpine.js apps cannot import `@vks-kit/ui` (React). They may only share the colour tokens from theme.css.

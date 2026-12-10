/** 0.9 (K3): docs entries for the new HR parts C1–C9 (demos in kit093.tsx, shared with the gallery). */
import { AmountChecklistDemo, ControlRowDemo, EmptyGapDemo, ListManagerDemo, PersonPickerDemo, ProgressFooterDemo, SidePaneDialogDemo, TenureTrackDemo } from "./kit093"
import type { Doc } from "./types"

export const kit093Docs: Doc[] = [
  {
    slug: "person-picker", name: "PersonPicker", group: "Form", badge: "New",
    desc: "Search-first person picker: the list shows only while typing (avatar · name · code · site · status), the match is marked, ↓ ↑ Enter picks, then the chosen-person card with ປ່ຽນຄົນ.",
    file: "packages/ui/src/components/person-picker.tsx", importLine: 'import { PersonPicker, matchPeople, splitMatch, type PersonPickerItem } from "@vks-kit/ui"',
    demo: PersonPickerDemo,
    code: `const [id, setId] = useState<string | null>(null)
<Field label="ເລືອກຍາມ" htmlFor="who">
  <PersonPicker id="who" people={staff} value={id} onChange={setId}
    wait="ເລືອກພະນັກງານກ່ອນ · ລາຍລະອຽດຈະສະແດງຢູ່ນີ້" />
</Field>
// staff: { id, name, code: "VKS0412", sub: "ທະນາຄານ ກ · ກະເຊົ້າ", chip: <Badge variant="success">ເຮັດວຽກ</Badge>, keywords?: phone, disabled? }`,
    props: [
      { name: "people", type: "PersonPickerItem[]", desc: "id, name, code, sub, chip, src, keywords (extra search words), disabled (shown, not pickable)." },
      { name: "value / onChange", type: "string | null / (id | null) => void", desc: "null = the search field shows; ປ່ຽນຄົນ calls onChange(null) and puts the cursor back in the search." },
      { name: "wait", type: "ReactNode", desc: "One dashed line while nothing is typed: what appears after the pick." },
      { name: "hint / placeholder / label", type: "ReactNode / string / string", def: '"ຊອກຊື່, ລະຫັດ VKS ຫຼື ຈຸດ" / "ພິມ VKS... ຊື່ ຫຼື ຈຸດ" / "ຄົ້ນຫາ"', desc: "Muted line under the field, placeholder, accessible name." },
      { name: "max", type: "number", def: "50", desc: "Rows rendered; the rest say 'ອີກ N ຄົນ · ພິມເພີ່ມ'." },
      { name: "card / changeLabel", type: "(p, change) => ReactNode / ReactNode", def: '— / "ປ່ຽນຄົນ"', desc: "Own chosen card; default UserChip variant=card." },
      { name: "id / invalid / autoFocus / filter", type: "string / boolean / boolean / fn", desc: "Field link, red edge, focus on open, own matching (default matchPeople: Lao-normalised name · code · sub · keywords)." },
    ],
    notes: ["Keys in the search: ↓ ↑ move (disabled rows are skipped), Enter picks the highlighted row (or the only match), Esc clears the highlight, a 2nd Esc clears the text; a 3rd reaches the dialog.", "role=combobox + listbox + aria-activedescendant, rows 56 px, match = gold mark.", "Mockup: hr_ui.js uiPkBox / uiPRow / uiPkShow, hr_v3_forms.js pkOpen."],
  },
  {
    slug: "form-progress", name: "FormProgressFooter & DialogSidePane", group: "Form", badge: "New",
    desc: "Dialog footer with 'ຄົບ n / m' and red chips per missing field (tap = focus it), and the lg dialog body that shows form ‖ preview from 980 px and a ຟອມ · ຕົວຢ່າງ switch below.",
    file: "packages/ui/src/components/form-progress.tsx", importLine: 'import { FormProgressFooter, DialogSidePane, formProgress, focusField, type FormRequirement } from "@vks-kit/ui"',
    demo: ProgressFooterDemo,
    code: `const items: FormRequirement[] = [
  { label: "ເລືອກຍາມ", id: "who", missing: !who },
  { label: "ມື້ສຸດທ້າຍ", id: "day", missing: !day },
]
const p = formProgress(items)   // { done, total, missing, reason: "ຍັງຂາດ: …" | null }
<FormDialogContent size="lg" title="ລາອອກ"
  footer={<div className="flex w-full flex-col gap-2 md:flex-row md:items-center">
    <FormProgressFooter items={items} okText="ພ້ອມບັນທຶກ" />
    <div className="md:shrink-0"><FormActions primary={<Button disabledReason={p.reason}>ບັນທຶກ</Button>} /></div>
  </div>}>
  <DialogSidePane preview={<Ticket />}>{form}</DialogSidePane>
</FormDialogContent>`,
    examples: [
      { id: "side-pane", title: "DialogSidePane in an lg dialog", note: "≥ 980 px: form and preview scroll on their own, preview 44 %. Narrower / phone: ຟອມ · ຕົວຢ່າງ at the top of the body, in the normal flow (not sticky), so it never covers a field while scrolling. A footer chip switches back to ຟອມ and focuses the field.", demo: () => <SidePaneDialogDemo />,
        code: `<DialogSidePane preview={<><Ticket /><TenureTrack … /></>} breakpoint={980}>
  {form}
</DialogSidePane>` },
    ],
    props: [
      { name: "FormProgressFooter: items", type: "FormRequirement[]", desc: "{ label, id (the control's id), missing }." },
      { name: "okText / max / onGo", type: "ReactNode / number / (id) => void", def: '"ພ້ອມບັນທຶກ" / 3 (2 under 640 px) / focusField', desc: "Text when complete, chips before +N, own jump." },
      { name: "DialogSidePane: preview", type: "ReactNode", desc: "The right column / the ຕົວຢ່າງ view." },
      { name: "breakpoint / paneWidth", type: "number / string", def: '980 / "44%"', desc: "Dialog width for both columns; preview column width." },
      { name: "view / onViewChange", type: '"form" | "preview"', desc: "Control the narrow view." },
      { name: "formLabel / previewLabel / paneLabel", type: "string", def: '"ຟອມ" / "ຕົວຢ່າງ" / "ຕົວຢ່າງ"', desc: "Switch labels and the aside's name." },
    ],
    notes: ["Phone: FormActions drops its lead slot, so put FormProgressFooter above FormActions (flex-col, md:flex-row) as in the example; it then stays visible on the sheet.", "Use FormDialogContent size=\"lg\" (1024): the pane measures the dialog itself, so it also works in a custom width.", "focusField(id) scrolls, focuses and flashes the field (opacity-only ring).", "Mockup: hr_v49_preview.js pvReq / pvFoot / pvOpen / pvSide / pvMob."],
  },
  {
    slug: "control-row", name: "ControlRow & FilterPopover", group: "Layout & navigation", badge: "New",
    desc: "The one control row of a list page (lead · search · quick chips · ກັ່ນຕອງ · count · ⋯) and the filter popover: ≤ 6 options = chips, 7+ = a searchable list pushed inside, a bottom sheet under 768 px.",
    file: "packages/ui/src/components/control-row.tsx", importLine: 'import { ControlRow, FilterPopover, activeFilterCount, filterUsesChips, type FilterGroup, type FilterOption, type FilterValue } from "@vks-kit/ui"',
    demo: ControlRowDemo,
    code: `<ControlRow
  lead={<ToggleGroup type="single" variant="segmented" …/>}
  search={<SearchBox value={q} onChange={setQ} />}
  quick={<FilterChips … />}
  filter={<FilterPopover groups={groups} value={f} onChange={setF} />}
  count={<><b>231</b> ຄົນ</>}
  end={<IconButton label="ເພີ່ມເຕີມ" icon={<MoreHorizontal />} />} />
// groups: [{ key: "st", title: "ສະຖານະ", options: [{ value, label, count, dot? }] }, …]  value: { st: ["a"], … }`,
    props: [
      { name: "ControlRow: lead / search / quick / filter / count / end", type: "ReactNode", desc: "One row from 1024 px (order lead · search · quick · filter · count · end). Below: search + filter, then one sideways strip." },
      { name: "FilterPopover: groups", type: "FilterGroup[]", desc: "{ key, title, options[{ value, label, count?, dot?, search? }], multiple?, combo?, placeholder? }." },
      { name: "value / onChange", type: "FilterValue", desc: "{ [key]: string[] }; single groups hold 0–1 value." },
      { name: "label / title / note / onClear", type: "ReactNode / ReactNode / ReactNode / () => void", def: '"ກັ່ນຕອງ" / "ກັ່ນຕອງ" / "ຕົວເລກ = ຈຳນວນທີ່ຈະເຫັນ" / clear all', desc: "Button text, panel title, muted note, ລ້າງ action." },
    ],
    notes: ["The button shows the number of groups in use (activeFilterCount).", "7+ options: a closed field; tap pushes ‹ back · search · listbox inside the same panel (Esc = back, never closes the popover).", "Show the active ones as Chip onRemove under the row + ລ້າງ (design-thinking rule 4).", "Mockup: hr_ui.js uiCtl, uiFBtn, uiFilterPop, uiFPick, uiFcbOpen."],
  },
  {
    slug: "empty-gap", name: "EmptyGap & GapJump", group: "Form", badge: "New",
    desc: "Optional fields that may stay empty: a dashed amber edge with 'ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້', and one footer button that jumps to the next empty field (required first).",
    file: "packages/ui/src/components/form-progress.tsx", importLine: 'import { EmptyGap, GapJump, gapOrder, type GapItem } from "@vks-kit/ui"',
    demo: EmptyGapDemo,
    code: `<EmptyGap empty={!village}>
  <Field label="ບ້ານ" htmlFor="village" optional="ຕື່ມພາຍຫຼັງ"><Input id="village" … /></Field>
</EmptyGap>
<GapJump items={[{ id: "phone", empty: !phone, required: true }, { id: "village", empty: !village }]} />`,
    props: [
      { name: "EmptyGap: empty / text", type: "boolean / ReactNode", def: '— / "ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້"', desc: "Mark while empty." },
      { name: "GapJump: items / onGo", type: "GapItem[] / (id) => void", desc: "{ id, empty, required? }; each press goes to the next empty (required first) and cycles." },
    ],
    notes: ["Labels: ຂາດ N (red) · ຍັງວ່າງ N (amber) · ກົດເພື່ອໄປຫາຊ່ອງທີ່ຍັງຂາດ ↓; all required filled = ✓ ຄົບຊ່ອງບັງຄັບ; all filled = ✓ ຄົບ · ພ້ອມບັນທຶກ.", "Mockup: hr_ui_ov.js uiGapMark / uiGapFoot / uiGapJump."],
  },
  {
    slug: "list-manager", name: "ListManager", group: "Form", badge: "New",
    desc: "Settings list editor: ↑ ↓ order, rename in place, on / off switch, delete only when unused (in use = switch off), locked system items, an add row.",
    file: "packages/ui/src/components/list-manager.tsx", importLine: 'import { ListManager, listNameError, listDeleteBlock, moveItem, type ListItem } from "@vks-kit/ui"',
    demo: ListManagerDemo,
    code: `<ListManager items={reasons} label="ເຫດຜົນການອອກ"
  onMove={(id, d) => setItems((l) => moveItem(l, id, d))}
  onRename={save} onToggle={setActive} onDelete={remove} onAdd={add} />
// item: { id, name, active, uses?: number, locked?: boolean, code?, meta? }`,
    props: [
      { name: "items", type: "ListItem[]", desc: "uses > 0 = delete blocked (reason shown), locked = no rename / off / delete." },
      { name: "onRename / onToggle / onMove / onDelete / onAdd", type: "callbacks", desc: "Leave one out to hide that control. Names are checked first (listNameError: empty, too long, duplicate)." },
      { name: "label / addPlaceholder / maxLength", type: "string / string / number", def: '"ລາຍການ" / "ເພີ່ມລາຍການ…" / 60', desc: "Accessible list name, add placeholder, name length." },
    ],
    notes: ["Run cleanText() on new names before saving.", "Mockup: hr_v28_settings.js stLBody / stLAct / stLSw."],
  },
  {
    slug: "amount-checklist", name: "AmountChecklist", group: "Form", badge: "New",
    desc: "Suggested amounts confirmed row by row: ✓ ຫັກ / ✗ ບໍ່ຫັກ, inline amount, per-day stepper, rows added by hand, total, and a required reason when it differs from the suggestion.",
    file: "packages/ui/src/components/amount-checklist.tsx", importLine: 'import { AmountChecklist, amountRow, amountTotal, amountSuggested, amountDiffers, amountNote, emptyAmountValue, type AmountItem, type AmountValue } from "@vks-kit/ui"',
    demo: AmountChecklistDemo,
    code: `const [v, setV] = useState(emptyAmountValue())
<AmountChecklist items={[
    { id: "doc", label: "ຄ່າເອກະສານ", amount: 200000, on: true, hint: "ບໍ່ຄົບ 3 ເດືອນ" },
    { id: "rep", label: "ຊອກຄົນແທນ", amount: 100000, on: true, perDay: true, days: 3 },
  ]}
  value={v} onChange={setV} reason={why} onReasonChange={setWhy} />
// save: amountTotal(items, v), amountNote(items, v, why); block save while amountDiffers(items, v) && !why`,
    props: [
      { name: "items", type: "AmountItem[]", desc: "{ id, label, amount (unit per day when perDay), on (suggested ✓), perDay?, days?, hint? }." },
      { name: "value / onChange", type: "AmountValue", desc: "Only touched rows + extra rows; untouched rows follow the suggestion (a new rule re-suggests at once). ໃຊ້ຕາມແນະນຳ resets." },
      { name: "reason / onReasonChange / reasonError", type: "string / fn / ReactNode", desc: "Shown and required only while the result differs." },
      { name: "disabled / notice", type: "boolean / ReactNode", desc: "Nothing to suggest yet: rows locked, no total." },
      { name: "title / icon / unit / maxDays / allowExtra / headerExtra", type: "ReactNode / ReactNode / string / number / boolean / ReactNode", def: '"ຄ່າປັບເມື່ອອອກ" / Wallet / "ກີບ" / 10 / true / —', desc: "Header, unit, day limit, add row, header link." },
    ],
    notes: ["Mockup: hr_v56_u41.js u9PenCard / u9CkPaint / u9Sug / u9Diff / u9XAdd.", "Amounts use MoneyInput (thousands commas)."],
  },
  {
    slug: "tenure-track", name: "TenureTrack", group: "Data display", badge: "New",
    desc: "Start → ◆ milestone → last day bar with gap / early / extra spans, ≤ 4 labels packed by measuring so they never overlap, long tenure compressed behind a break mark.",
    file: "packages/ui/src/components/tenure-track.tsx", importLine: 'import { TenureTrack, tenureScale, packLabels, type TenurePoint, type TenureSpan } from "@vks-kit/ui"',
    demo: TenureTrackDemo,
    code: `<TenureTrack start="2026-09-10" end="2026-11-20" today="2026-12-10"
  spans={[{ from: "2026-11-20", to: "2026-12-09", tone: "gap", label: "ຂາດ 19 ມື້" }]}
  points={[
    { date: "2026-09-10", label: "ເລີ່ມ", kind: "start" },
    { date: "2026-11-20", label: "ມື້ສຸດທ້າຍ", kind: "end" },
    { date: "2026-12-09", label: "ຄົບ 3 ເດືອນ", kind: "mark" },
  ]} />`,
    props: [
      { name: "start / end / today", type: "yyyy-mm-dd", desc: "Worked (navy) to min(end, today), planned (grey) to end." },
      { name: "points", type: "TenurePoint[]", desc: "{ date, label, kind: start | end | agreed | mark | plain, danger?, dateText? }; ≤ 4 shown." },
      { name: "spans", type: "TenureSpan[]", desc: "{ from, to, tone: gap (red) | early | extra (amber), label? }; two spans stack in halves and their labels go under." },
      { name: "label / longDays", type: "string / number", def: "— / 150", desc: "Accessible summary; days after which the axis is compressed." },
    ],
    notes: ["Labels: names above, dates under; a span label that does not fit its stretch drops to its own row. Re-packed on resize.", "Mockup: hr_v56_u41.js u9Track / u9Pack / u9Lay3, hr_v57_u46.js track."],
  },
]

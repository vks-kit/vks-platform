# ControlRow & FilterPopover

> The one control row of a list page (lead · search · quick chips · ກັ່ນຕອງ · count · ⋯) and the filter popover: ≤ 6 options = chips, 7+ = a searchable list pushed inside, a bottom sheet under 768 px.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/control-row.tsx`
- Live docs: #/docs/control-row

```ts
import { ControlRow, FilterPopover, activeFilterCount, filterUsesChips, type FilterGroup, type FilterOption, type FilterValue } from "@vks-kit/ui"
```

## When to use

- **ControlRow**: Use for the one control row under a PageHeader on a list page: lead (view switch) · search · quick chips · filter button · "N ຄົນ" count · ⋯, one row from 1024 px; narrower the search row stays and the rest scrolls sideways in one strip (never wraps into a block). Put rare filters in FilterPopover. For a toolbar above a table only use DataTable toolbar.
- **FilterPopover**: Use for the ກັ່ນຕອງ button of a list page: a count badge of the groups in use; opens a popover (a bottom sheet under 768 px) with one block per group — ≤ 6 options as chips with counts, 7+ as a closed field that pushes a searchable list (↓ ↑ Enter Esc) inside the same panel (never a popover on a popover). Show the chosen ones as removable Chips under the ControlRow. For 1–3 everyday filters use FilterChips in ControlRow quick instead.

## Example

```tsx
<ControlRow
  lead={<ToggleGroup type="single" variant="segmented" …/>}
  search={<SearchBox value={q} onChange={setQ} />}
  quick={<FilterChips … />}
  filter={<FilterPopover groups={groups} value={f} onChange={setF} />}
  count={<><b>231</b> ຄົນ</>}
  end={<IconButton label="ເພີ່ມເຕີມ" icon={<MoreHorizontal />} />} />
// groups: [{ key: "st", title: "ສະຖານະ", options: [{ value, label, count, dot? }] }, …]  value: { st: ["a"], … }
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| ControlRow: lead / search / quick / filter / count / end | ReactNode |  | One row from 1024 px (order lead · search · quick · filter · count · end). Below: search + filter, then one sideways strip. |
| FilterPopover: groups | FilterGroup[] |  | { key, title, options[{ value, label, count?, dot?, search? }], multiple?, combo?, placeholder? }. |
| value / onChange | FilterValue |  | { [key]: string[] }; single groups hold 0–1 value. |
| label / title / note / onClear | ReactNode / ReactNode / ReactNode / () => void | "ກັ່ນຕອງ" / "ກັ່ນຕອງ" / "ຕົວເລກ = ຈຳນວນທີ່ຈະເຫັນ" / clear all | Button text, panel title, muted note, ລ້າງ action. |

## Notes

- The button shows the number of groups in use (activeFilterCount).
- 7+ options: a closed field; tap pushes ‹ back · search · listbox inside the same panel (Esc = back, never closes the popover).
- Show the active ones as Chip onRemove under the row + ລ້າງ (design-thinking rule 4).
- Mockup: hr_ui.js uiCtl, uiFBtn, uiFilterPop, uiFPick, uiFcbOpen.

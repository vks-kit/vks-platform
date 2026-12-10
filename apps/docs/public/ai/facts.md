# Facts

> The read-only half of view-first. Facts = label/value rows for a narrow side panel; FactGrid = label-over-value cells in 2 columns for a record popup. Empty values show —.

- Group: Form · New
- Source: `packages/ui/src/components/facts.tsx`
- Live docs: #/docs/facts

```ts
import { Facts, FactGrid, type ReceiptSection } from "@vks-kit/ui"
```

## When to use

- **Facts**: Use for the read-only "view" half of view-first: a label/value list, "—" for empty values; for a record popup with a 2-column layout use FactGrid instead. 0.9: variant="receipt" + sections = the "ຈະບັນທຶກ" receipt (what a save will write): headed sections split by dividers, amount lines with dotted leaders and a total. Live: pass the form's current values.
- **FactGrid**: Use for read-only facts in a record popup or card: label-over-value cells in 2 columns (third tuple item = full width), "—" for empty; for a narrow side list use Facts instead.

## Example

```tsx
<Facts rows={[["ລູກຄ້າ", c.name], ["ໂທ", c.phone], ["ໝາຍເຫດ", c.note]]} />
<FactGrid rows={[["ລູກຄ້າ", c.name], ["ໂທ", c.phone], ["ທີ່ຢູ່", c.address, true]]} />  // true = full width
```

### 0.9: Facts variant="receipt" (ຈະບັນທຶກ)

What the save will write, live next to the form: headed sections split by dividers, label/value rows, amount lines with dotted leaders (third item true = not charged, struck through) and a total.

```tsx
<Facts variant="receipt" label="ຈະບັນທຶກ" sections={[
  { title: "ວັນທີ", rows: [["ແຈ້ງ", "01/12/2026"], ["ມື້ສຸດທ້າຍ", "15/12/2026"]] },
  { title: "ຄ່າປັບ", lines: [["ເຄື່ອງແບບ", "300,000"], ["ແຈ້ງບໍ່ຮອດ 15 ມື້", "200,000", true]], total: ["ລວມ", "300,000 ກີບ"] },
  { title: "ສິດຮັບຄືນ", body: <Badge variant="success">ຮັບຄືນໄດ້</Badge> },
]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| variant / sections / label | "list" \| "receipt" / ReceiptSection[] / string | "list" | 0.9: receipt = sections { title; rows?; lines?: [label, amount, off?][]; total?; body? } with dividers. label = accessible name. |
| rows (Facts) | [label, value][] |  |  |
| cols | "6rem" \| "8rem" | "8rem" | Label column width. |
| rows (FactGrid) | [label, value, wide?][] |  | wide spans both columns. |

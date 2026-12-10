# EmptyGap & GapJump

> Optional fields that may stay empty: a dashed amber edge with 'ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້', and one footer button that jumps to the next empty field (required first).

- Group: Form · New
- Source: `packages/ui/src/components/form-progress.tsx`
- Live docs: #/docs/empty-gap

```ts
import { EmptyGap, GapJump, gapOrder, type GapItem } from "@vks-kit/ui"
```

## When to use

- **EmptyGap**: Use around a field that may be left empty now and filled later (ໃບສະໝັກ details): while empty it gets a dashed amber edge and one line "ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້"; filled = no mark. For a required field that is missing use Field error instead; to jump between the empties use GapJump.
- **GapJump**: Use as the one footer button of a long form with optional fields: "ຂາດ N · ຍັງວ່າງ N · ກົດເພື່ອໄປຫາຊ່ອງທີ່ຍັງຂາດ ↓"; each press scrolls to, focuses and flashes the next empty field (required first) and cycles. Mark the fields with EmptyGap. For a footer with only required fields use FormProgressFooter instead.

## Example

```tsx
<EmptyGap empty={!village}>
  <Field label="ບ້ານ" htmlFor="village" optional="ຕື່ມພາຍຫຼັງ"><Input id="village" … /></Field>
</EmptyGap>
<GapJump items={[{ id: "phone", empty: !phone, required: true }, { id: "village", empty: !village }]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| EmptyGap: empty / text | boolean / ReactNode | — / "ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້" | Mark while empty. |
| GapJump: items / onGo | GapItem[] / (id) => void |  | { id, empty, required? }; each press goes to the next empty (required first) and cycles. |

## Notes

- Labels: ຂາດ N (red) · ຍັງວ່າງ N (amber) · ກົດເພື່ອໄປຫາຊ່ອງທີ່ຍັງຂາດ ↓; all required filled = ✓ ຄົບຊ່ອງບັງຄັບ; all filled = ✓ ຄົບ · ພ້ອມບັນທຶກ.
- Mockup: hr_ui_ov.js uiGapMark / uiGapFoot / uiGapJump.

# AmountChecklist

> Suggested amounts confirmed row by row: ✓ ຫັກ / ✗ ບໍ່ຫັກ, inline amount, per-day stepper, rows added by hand, total, and a required reason when it differs from the suggestion.

- Group: Form · New
- Source: `packages/ui/src/components/amount-checklist.tsx`
- Live docs: #/docs/amount-checklist

```ts
import { AmountChecklist, amountRow, amountTotal, amountSuggested, amountDiffers, amountNote, emptyAmountValue, type AmountItem, type AmountValue } from "@vks-kit/ui"
```

## When to use

- **AmountChecklist**: Use for amounts that a rule suggests and a person confirms row by row (leave penalties, deductions): ✓ ຫັກ / ✗ ບໍ່ຫັກ per row with an inline amount, a day stepper for per-day rows, rows added by hand, the total, and a required reason once the result differs from the suggestion. Controlled (value + reason). For a read-only breakdown use Facts variant="receipt" instead; for plain yes/no options use a Checkbox list instead.

## Example

```tsx
const [v, setV] = useState(emptyAmountValue())
<AmountChecklist items={[
    { id: "doc", label: "ຄ່າເອກະສານ", amount: 200000, on: true, hint: "ບໍ່ຄົບ 3 ເດືອນ" },
    { id: "rep", label: "ຊອກຄົນແທນ", amount: 100000, on: true, perDay: true, days: 3 },
  ]}
  value={v} onChange={setV} reason={why} onReasonChange={setWhy} />
// save: amountTotal(items, v), amountNote(items, v, why); block save while amountDiffers(items, v) && !why
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| items | AmountItem[] |  | { id, label, amount (unit per day when perDay), on (suggested ✓), perDay?, days?, hint? }. |
| value / onChange | AmountValue |  | Only touched rows + extra rows; untouched rows follow the suggestion (a new rule re-suggests at once). ໃຊ້ຕາມແນະນຳ resets. |
| reason / onReasonChange / reasonError | string / fn / ReactNode |  | Shown and required only while the result differs. |
| disabled / notice | boolean / ReactNode |  | Nothing to suggest yet: rows locked, no total. |
| title / icon / unit / maxDays / allowExtra / headerExtra | ReactNode / ReactNode / string / number / boolean / ReactNode | "ຄ່າປັບເມື່ອອອກ" / Wallet / "ກີບ" / 10 / true / — | Header, unit, day limit, add row, header link. |

## Notes

- Mockup: hr_v56_u41.js u9PenCard / u9CkPaint / u9Sug / u9Diff / u9XAdd.
- Amounts use MoneyInput (thousands commas).

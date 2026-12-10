# Radio group

> Pick exactly one of a few options, all visible at once. 44 px rows, the dot springs in.

- Group: Form · New
- Source: `packages/ui/src/components/form.tsx`
- Live docs: #/docs/radio-group

```ts
import { RadioGroup, RadioGroupItem } from "@vks-kit/ui"
```

## When to use

- **RadioGroup**: Radio list. Dot springs in. Rows are 44 px tall so a thumb can hit them. 0.9: variant="card" = choice cards (icon tile + title + one line + optional count chip), 2 per row from 640 px, stacked below.
- **RadioGroupItem**: Use for one option inside a RadioGroup (label text as children, 44 px row). In a variant="card" group pass title / description / icon / count instead of children. For independent yes/no options use Checkbox instead.

## Example

```tsx
<RadioGroup value={v} onValueChange={setV}>
  <RadioGroupItem value="day">ກະກາງເວັນ</RadioGroupItem>
  <RadioGroupItem value="night">ກະກາງຄືນ</RadioGroupItem>
</RadioGroup>
```

### 0.9: variant="card" (choice cards with counts)

One question, 2–4 big choices (HR ເພີ່ມຜູ້ສະໝັກ: ສະໝັກແບບໃດ?). 2 per row from 640 px, stacked below; arrows move, Space picks (Radix). count = a small chip, hidden when 0.

```tsx
<RadioGroup variant="card" value={kind} onValueChange={setKind} aria-label="ສະໝັກແບບໃດ?">
  <RadioGroupItem value="new" icon={<UserPlus />} title="ຄົນໃໝ່" description="ບໍ່ເຄີຍສະໝັກບໍ່ເຄີຍເຮັດວຽກ" />
  <RadioGroupItem value="cc" icon={<CalendarDays />} title="ມີນັດຈາກສູນໂທ" description="ນັດມື້ນີ້" count="3 ມື້ນີ້" />
</RadioGroup>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| value / onValueChange | string / (v: string) => void |  | Radix RadioGroup props. |
| disabled | boolean |  | On an item: greys that row. |
| variant | "list" \| "card" | "list" | 0.9: card = choice cards. |
| RadioGroupItem: title / description / icon / count | ReactNode |  | 0.9 card: bold title, muted line, 40 px tile icon, count chip (hidden when empty or 0). |

## Notes

- More than ~5 options: use Select or Combobox. 2-3 short options in a row: ToggleGroup variant="segmented".

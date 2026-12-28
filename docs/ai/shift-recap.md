# ShiftRecap

> A small win at the end of a shift or patrol round: a gold ring closes on done / total, up to 3 facts rise in, and an optional streak ("ເຂົ້າກະກົງເວລາ 14 ມື້ຕິດ") gives a reason to be on time tomorrow. Show it once after clock-out.

- Group: Feedback · New
- Source: `packages/ui/src/components/delight.tsx`
- Live docs: #/docs/shift-recap

```ts
import { ShiftRecap } from "@vks-kit/ui"
```

## When to use

- **ShiftRecap**: Use at the end of a shift or patrol round so the work does not just vanish: a ring closes on done / total, the facts rise in, and an optional streak ("ເຂົ້າກະກົງເວລາ 14 ມື້ຕິດ") gives a reason to be on time tomorrow. Show it once, close with a tap. For a plain success message use toast.success instead; for a KPI on a dashboard use KpiHero instead.

## Example

```tsx
<ShiftRecap title="ກະກາງຄືນສຳເລັດ" done={12} total={12} facts={["ຈຸດກວດ 12/12 · ກົງເວລາທຸກຈຸດ"]} streak="ເຂົ້າກະກົງເວລາ 14 ມື້ຕິດ" action="ປິດ" onAction={close} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| done / total | number |  | Ring and percent; a check when done = total. |
| facts | ReactNode[] |  | Up to 3. |
| streak | ReactNode |  | One gold line, e.g. on-time days in a row. |
| action / onAction | string / () => void |  | The one next step. |

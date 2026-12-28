# Insight

> One sentence under a chart, KPI or table that says what the numbers mean and what to do next, with one action. The dashboards people remember do this; the app writes the sentence, the kit gives it one calm look.

- Group: Data display · New
- Source: `packages/ui/src/components/delight.tsx`
- Live docs: #/docs/insight

```ts
import { Insight } from "@vks-kit/ui"
```

## When to use

- **Insight**: Use under a chart, KPI or table to say what the numbers mean and what to do next: one finding + one action, e.g. "ໂຮງແຮມ Crowne ຊ້າ 5 ຈາກ 7 ຄັ້ງ" · ເບິ່ງ ›. The app writes the sentence; keep it to one. For a warning that blocks work use Alert instead; for a number's own short note use the KPI's hint instead.

## Example

```tsx
<Insight action="ເບິ່ງ" onAction={() => open("crowne")}><b>ໂຮງແຮມ Crowne</b> ຊ້າ 5 ຈາກ 7 ຄັ້ງ, ຫຼັງປ່ຽນກະເຊົ້າເປັນ 06:00.</Insight>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| action / onAction | string / () => void |  | The one next step. |
| tone | "gold" \| "danger" \| "info" | "gold" | Colour of the line. |
| icon | ReactNode | Sparkles | Replaces the sparkle. |

# TenureTrack

> Start → ◆ milestone → last day bar with gap / early / extra spans, ≤ 4 labels packed by measuring so they never overlap, long tenure compressed behind a break mark.

- Group: Data display · New
- Source: `packages/ui/src/components/tenure-track.tsx`
- Live docs: #/docs/tenure-track

```ts
import { TenureTrack, tenureScale, packLabels, type TenurePoint, type TenureSpan } from "@vks-kit/ui"
```

## When to use

- **TenureTrack**: Use for one person's time with the company on a leave / late-leave form: start → ◆ milestone → last day, with the short gap, early or extra stretch coloured and at most 4 labels that never overlap. For a plain percent use Progress instead; for a list of past events use Timeline instead.

## Example

```tsx
<TenureTrack start="2026-09-10" end="2026-11-20" today="2026-12-10"
  spans={[{ from: "2026-11-20", to: "2026-12-09", tone: "gap", label: "ຂາດ 19 ມື້" }]}
  points={[
    { date: "2026-09-10", label: "ເລີ່ມ", kind: "start" },
    { date: "2026-11-20", label: "ມື້ສຸດທ້າຍ", kind: "end" },
    { date: "2026-12-09", label: "ຄົບ 3 ເດືອນ", kind: "mark" },
  ]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| start / end / today | yyyy-mm-dd |  | Worked (navy) to min(end, today), planned (grey) to end. |
| points | TenurePoint[] |  | { date, label, kind: start \| end \| agreed \| mark \| plain, danger?, dateText? }; ≤ 4 shown. |
| spans | TenureSpan[] |  | { from, to, tone: gap (red) \| early \| extra (amber), label? }; two spans stack in halves and their labels go under. |
| label / longDays | string / number | — / 150 | Accessible summary; days after which the axis is compressed. |

## Notes

- Labels: names above, dates under; a span label that does not fit its stretch drops to its own row. Re-packed on resize.
- Mockup: hr_v56_u41.js u9Track / u9Pack / u9Lay3, hr_v57_u46.js track.

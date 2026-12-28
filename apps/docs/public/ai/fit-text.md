# FitText (big numbers)

> A big number that must stay on one line, such as ₭125,000,000 on a 375 px phone: it never wraps and shrinks just enough to fit; the unit beside it keeps its size. KpiHero, KpiStrip and StatCard use it.

- Group: Data display · New
- Source: `packages/ui/src/components/data-display.tsx`
- Live docs: #/docs/fit-text

```ts
import { FitText } from "@vks-kit/ui"
```

## When to use

- **FitText**: Use for a big number that must stay on one line, e.g. a kip amount on a 375 px phone: it never wraps and shrinks just enough to fit its row (siblings such as a unit keep their size), down to `min` of its size; if it still does not fit, the end fades out and the full value is the tooltip. KpiHero, KpiStrip and StatCard use it. For names use truncate instead.

## Example

```tsx
<div className="flex items-baseline gap-2">
  <FitText className="text-5xl font-bold tabular-nums">{amount}</FitText>
  <span className="shrink-0">ກີບ</span>
</div>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| min | number | 0.6 | Smallest scale. Below it the end is clipped. |

## Notes

- Before 0.9.3 the KpiHero unit was pushed past the card edge at phone width (checked on the live docs).
- If even the smallest size does not fit, the end fades out and the full value is the tooltip, so a cut number never looks complete. KpiStrip tiles go down to 0.5; for hundreds of millions in a half-width tile, show a short form (₭ 412.6M) and the full amount on the detail page.
- For names and long words use truncate instead.

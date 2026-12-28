# SweepBorder

> A light runs round the border of the ONE card that matters (an open SOS, a new feature) a few times, then rests as a tinted edge. Transform only. One per screen at most.

- Group: Data display · New
- Source: `packages/ui/src/components/delight.tsx`
- Live docs: #/docs/sweep-border

```ts
import { SweepBorder } from "@vks-kit/ui"
```

## When to use

- **SweepBorder**: Use to draw the eye to the ONE card that matters on a screen (an open SOS, a new feature): a light runs round its border a few times, then it rests as a gold edge. One per screen at most. No motion in lite mode or reduced motion. For a pulsing "live" dot use LiveDot instead; for a coloured status use Badge instead.

## Example

```tsx
<SweepBorder><Card>ໃໝ່: ລາຍງານວິດີໂອ</Card></SweepBorder>
<SweepBorder tone="danger" turns={Infinity}>…open SOS…</SweepBorder>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| turns | number | 3 | Infinity for an ongoing alarm. |
| tone | "gold" \| "danger" | "gold" | danger for an alarm. |

## Notes

- No moving light in lite mode or with reduced motion: just the tinted edge.

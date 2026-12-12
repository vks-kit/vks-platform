# Reveal (skeleton → content)

> When data replaces a skeleton, the rows come into focus one after another, 40 ms apart, first 8 only, instead of one hard cut.

- Group: Feedback · New
- Source: `packages/ui/src/components/motion-kit.tsx`
- Live docs: #/docs/reveal

```ts
import { Reveal } from "@vks-kit/ui"
```

## When to use

- **Reveal**: Use around the rows that replace a skeleton: when data lands the rows come into focus one after another (40 ms apart, first 8 only) instead of one hard cut. Remount it (key) for a fresh reveal. For the placeholder itself use SkeletonList / Skeleton instead; for rows that only fade up use the vks-stagger class instead.

## Example

```tsx
{loading ? <SkeletonList rows={5} /> : (
  <Reveal className="divide-y rounded-xl border bg-card">
    {staff.map((s) => <Row key={s.id} … />)}
  </Reveal>
)}
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| as | "div" \| "ul" \| "ol" \| "tbody" \| "section" | "div" | Element to render; every direct child is revealed. |

## Notes

- Only on the first paint of fresh data. With Instant data (cached first) the cached rows paint at once; do not reveal on every background refresh.
- Never wrap a long virtualised list: rows 9+ appear together.

# SweepReveal (first load)

> On the first load, one soft light crosses the skeleton from the top right to the bottom left, and the content takes its place behind it. Once only, never on a refresh.

- Group: Feedback · New
- Source: `packages/ui/src/components/motion-kit.tsx`
- Live docs: #/docs/sweep-reveal

```ts
import { SweepReveal } from "@vks-kit/ui"
```

## When to use

- **SweepReveal**: Use on the first load of a screen or card that shows a skeleton: when the data lands, one soft light crosses it from the top right to the bottom left and the content takes the skeleton's place behind it. Once only: with data there from the start, or on a later refresh, nothing sweeps. For a list whose rows should come in one by one use Reveal instead; for work that is still running use TopProgress or ShimmerText instead.

## Example

```tsx
<SweepReveal loading={!data} skeleton={<SkeletonCard />}>
  {() => <StaffCard person={data!} />}
</SweepReveal>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| loading | boolean |  | true until the first data is there. |
| skeleton | ReactNode |  | The placeholder, about as tall as the content, so the page does not jump. |
| children | ReactNode \| () => ReactNode |  | The content. A function is only called once there is data. |

## Notes

- Use it once per screen, on the main card or list. Two lights at once compete.
- Data there from the start (cached first) shows at once. A later refresh keeps the content and does not sweep; change the key for a new first load.
- 0.9 s, transform only: longer than the usual 400 ms, because it runs once per screen and blocks nothing. Lite mode: a short fade without the light. Reduced motion: it just appears.
- For rows that come in one by one use Reveal instead.

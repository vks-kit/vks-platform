# ShimmerText

> A light band sweeps across words that mean 'working now' (ກຳລັງ sync…). SyncStatus uses it while syncing.

- Group: Feedback · New
- Source: `packages/ui/src/components/motion-kit.tsx`
- Live docs: #/docs/shimmer-text

```ts
import { ShimmerText } from "@vks-kit/ui"
```

## When to use

- **ShimmerText**: Use for status words that mean "working right now" (ກຳລັງ sync…, ກຳລັງສົ່ງ…): a light band sweeps across the text, so the line reads as busy without a spinner. Off in lite mode and for reduced motion. For a blocking wait use ProgressHUD instead; for a button that is saving use Button loading instead.

## Example

```tsx
<Badge variant="warning"><ShimmerText>ກຳລັງສົ່ງ 12 ລາຍການ…</ShimmerText></Badge>
<SyncStatus queued={12} syncing />   // title shimmers by itself
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| active | boolean | true | false = plain text (keep the element, stop the sweep). |

## Notes

- A loop, so the lite tier and reduced motion turn it off and show plain text.

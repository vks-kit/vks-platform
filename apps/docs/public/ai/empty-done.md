# Empty tone="done"

> When a list is empty because the work is finished (all checkpoints scanned, all paid), it should not look like "no data": a green orb, the check pops once, no dashed frame, and the next step as the hint.

- Group: Feedback · New
- Source: `packages/ui/src/components/feedback.tsx`
- Live docs: #/docs/empty-done

```ts
import { Empty } from "@vks-kit/ui"
```

## When to use

- **Empty**: Use for an empty list or "no results" state (icon orb + title + hint + optional action). size="sm" drops the dashed frame for use inside menus and lists. For an error or warning message use Alert instead; DataTable already shows its own empty state.

## Example

```tsx
<Empty tone="done" title="ກວດຄົບທຸກຈຸດແລ້ວ" hint="ຮອບຕໍ່ໄປ 02:00" />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| tone | "empty" \| "done" | "empty" | done = finished work, not missing data. |

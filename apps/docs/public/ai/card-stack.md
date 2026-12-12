# CardStack

> A few alerts sit as one compact pile and fan out into a list on hover or keyboard focus; on touch a tap toggles it.

- Group: Data display · New
- Source: `packages/ui/src/components/motion-kit.tsx`
- Live docs: #/docs/card-stack

```ts
import { CardStack } from "@vks-kit/ui"
```

## When to use

- **CardStack**: Use for a few alerts or cards that should take little space until looked at (incident alerts on a dashboard): they sit as one compact pile and fan out into a list on hover or keyboard focus (desktop); on touch a tap toggles the list. Shows up to 3 in the pile. For a full notification centre use NotificationList instead; for one expandable card use ExpandCard instead.

## Example

```tsx
<CardStack label="3 ແຈ້ງເຕືອນ">
  {alerts.map((a) => <Card key={a.id}>…</Card>)}
</CardStack>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| step | number | 76 | Distance between cards when fanned (card height + gap), px. |
| label | string |  | Accessible name of the group. |

## Notes

- Up to 3 cards show in the pile; more are hidden until it opens.
- When it fans out on hover it covers what is below for a moment (like a popover); a tap / Enter keeps it open and pushes the content down.

# Badge icon (status without colour)

> Badge icon adds one shape per status (✓ ✕ clock i ★ –), so colour-blind staff, and anyone in bright sun, can tell ອະນຸມັດແລ້ວ from ຖືກປະຕິເສດ. Word the label as a state, not a verb.

- Group: Data display · New
- Source: `packages/ui/src/components/badge.tsx`
- Live docs: #/docs/badge-icon

```ts
import { Badge } from "@vks-kit/ui"
```

## When to use

- **Badge**: Status pill: neutral / info / success / warning / danger / gold; dot adds a leading status dot, live makes it pulse; 0.9.3 icon adds a per-status icon. Use for a short read-only state next to text; for a selectable filter use Chip instead; for a count on an icon use a Badge inside the icon wrapper.

## Example

```tsx
<Badge variant="success" icon>ອະນຸມັດແລ້ວ</Badge>
<Badge variant="warning" icon={<Hourglass />}>ລໍຖ້າ</Badge>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| icon | true \| ReactNode |  | true = the icon for the variant; or your own. Replaces the dot. |

## Notes

- In a table the badge never gets bigger or bolder than the name beside it.

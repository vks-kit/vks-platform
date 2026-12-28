# No hover dead zones

> Sidebar links (and underline tabs) sit 4 px apart; the hover used to drop out in every gap. Each link's hit area now reaches across the gap with an invisible ::after, so the pointer is always on a link. Looks identical.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/shell.tsx`
- Live docs: #/docs/dead-zones

```ts
import { Sidebar, TabsList, TabsTrigger } from "@vks-kit/ui"
```

## When to use

- **Sidebar**: Dark rail. A soft pill with a gold edge springs between items, the active icon glows, items stagger in, the logo spins in once. Collapsible to a 72 px icon rail: labels fade and slide out, badges shrink to a gold dot and every item gets a tooltip.
- **TabsList**: Use for the row of tab buttons; variant="pill" (default, sliding white pill) or "underline" (gold bar). For a breadcrumb trail use Breadcrumb instead.
- **TabsTrigger**: Use for one tab button inside TabsList (value must match a TabsContent). For a standalone toggle use Toggle instead.

## Example

```tsx
// in the kit: after:absolute after:inset-x-0 after:top-full after:h-1 on every Sidebar link
<TabsList variant="underline">…</TabsList>
```

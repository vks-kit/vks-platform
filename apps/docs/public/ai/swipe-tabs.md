# Tabs swipeable

> On a touch screen, swipe the panel left/right to move to the next/previous tab; the new panel slides in from that side. The thumb no longer has to reach the tab row at the top.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/form.tsx`
- Live docs: #/docs/swipe-tabs

```ts
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@vks-kit/ui"
```

## When to use

- **Tabs**: Use for switching between peer views on the same page (Radix Tabs root). Pair with TabsList + TabsTrigger + TabsContent. For a choice that sets a form value use ToggleGroup variant="segmented" instead; for app-level navigation use Sidebar/BottomNav instead; for sequential steps use Wizard instead. 0.9.3: swipeable.
- **TabsList**: Use for the row of tab buttons; variant="pill" (default, sliding white pill) or "underline" (gold bar). For a breadcrumb trail use Breadcrumb instead.
- **TabsTrigger**: Use for one tab button inside TabsList (value must match a TabsContent). For a standalone toggle use Toggle instead.
- **TabsContent**: Use for the panel shown when its TabsTrigger is active (fades up). For collapsible content use AccordionContent instead.

## Example

```tsx
<Tabs swipeable defaultValue="today">…</Tabs>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| swipeable | boolean | false | Opt-in. Works controlled (value + onValueChange) or uncontrolled. |

## Notes

- Ignored when the touch starts on the tab row, a field, a slider, a map, a canvas, anything that scrolls sideways, or inside data-no-swipe.
- Lite mode: fade instead of slide.

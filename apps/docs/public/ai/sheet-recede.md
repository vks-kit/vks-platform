# Sheet recede

> SheetContent recede: while a bottom sheet is open the page behind steps back (92%, rounded top, black around it), like iOS, so it is clear the sheet sits on top. The page is held at its scroll position, so the bottom nav and sticky header stay put.

- Group: Overlays · New
- Source: `packages/ui/src/components/overlay.tsx`
- Live docs: #/docs/sheet-recede

```ts
import { Sheet, SheetTrigger, SheetContent } from "@vks-kit/ui"
```

## When to use

- **Sheet**: Use for a panel that slides in from an edge (side="bottom" on phones, "right" for desktop detail). Pair with SheetTrigger + SheetContent. For a centred modal use Dialog instead; for a draggable sheet with snap points use SnapSheet instead; for a simple side drawer with header use Drawer instead.
- **SheetTrigger**: Use for the element that opens a Sheet (use asChild). For opening a Dialog use DialogTrigger instead.
- **SheetContent**: Use for the sliding panel of a Sheet; side = bottom / right / left / fullscreen. Pass footer for the sheet's buttons: the body then scrolls on its own and the footer never leaves the screen. For a centred modal panel use DialogContent instead.

## Example

```tsx
<SheetContent side="bottom" recede>…</SheetContent>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| recede | boolean | false | side="bottom" only. |

## Notes

- The page root is the element with data-recede-root (AppShell sets it) or #root.
- Off in lite mode and with reduced motion: the sheet opens as before.

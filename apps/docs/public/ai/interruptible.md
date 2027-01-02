# Interruptible open and close

> Close a sheet, dialog or menu while it is still opening and it turns round from where it is, instead of jumping to fully open first. One line per app, no change to any screen.

- Group: Overlays · New
- Source: `packages/ui/src/lib/interruptible.ts`
- Live docs: #/docs/interruptible

```ts
import { initInterruptible } from "@vks-kit/ui"
```

## Example

```tsx
import { initInterruptible, initPerf } from "@vks-kit/ui"

initPerf()
initInterruptible()   // next to it, before the first render
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| initInterruptible() | () => void |  | Turns it on for the whole app. Returns a function that turns it off. |

## Notes

- Covers what opens with the kit's own movement: Dialog, Sheet, Drawer, Popover, Menu, Select, Tooltip, Accordion and the dimmed background.
- Nothing changes for an open or a close that is left to finish. Without the call an app behaves as before.
- The way back is shorter when the sheet was only part of the way up, never under 40 % of the normal time.
- Old browsers without the Web Animations API (Chrome before 84, Safari before 14) keep the old behaviour.

# 44 px on touch screens

> Small buttons and pickers used to drop to 36 px on any screen 768 px or wider, including touch tablets. They now stay 44 px on every touch screen; only a mouse (pointer: fine) gets the compact size.

- Group: Foundations · New
- Source: `packages/ui/src/components/button.tsx`
- Live docs: #/docs/touch-size

```ts
import { Button } from "@vks-kit/ui"
```

## When to use

- **Button**: Use for any clickable action (44 px tall, loading spinner built in). variant="action" for scan/save/done, "destructive" for delete. For a button that stays pressed use Toggle instead; for an icon-only row action use size="icon"; for a floating main action on phones use Fab instead.

## Example

```tsx
// in the kit: md:pointer-fine:h-9 instead of md:h-9
<Button size="sm">ອະນຸມັດ</Button>
```

## Notes

- Covers Button sm, ToggleGroup, date pickers, slot picker, Combobox and Pagination. Desktops with a mouse look exactly as before.

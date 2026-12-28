# Optical alignment

> Centred by the numbers is not centred to the eye: an icon carries empty space in its box, and lopsided shapes (play, download, arrows) have their weight off to one side. Three kit-wide fixes: a Button with an icon at one end gets less padding on that side (automatic), dropdown chevrons sit 10 px from the edge, and optical= nudges a lopsided icon in an icon-only button or Fab toward where it looks centred.

- Group: Foundations · New
- Source: `packages/ui/src/components/button.tsx`
- Live docs: #/docs/optical-alignment

```ts
import { Button, IconButton, Fab } from "@vks-kit/ui"
```

## When to use

- **Button**: Use for any clickable action (44 px tall, loading spinner built in). variant="action" for scan/save/done, "destructive" for delete. For a button that stays pressed use Toggle instead; for an icon-only row action use size="icon"; for a floating main action on phones use Fab instead.
- **IconButton**: Use for a button that shows only an icon (copy, share, WhatsApp, close-like actions); the label becomes the tooltip on desktop and the accessible name everywhere, so it can never be forgotten. 44 px square. For a button with text use Button.
- **Fab**: Create button (navy + gold ring, brand-lit). Desktop: sits in the header (use inline). Mobile: floating. Icon must say what it creates. extended = pill with label. 0.9.2: actions = 2-3 more actions that stretch out of the button like drops (goo filter on the full tier, plain slide in lite); the + turns into ×, a tap outside or Escape closes. Only when the main action really has siblings (Scan / Report / Call).

## Example

```tsx
<Button><Save />ບັນທຶກ</Button>                 // 16 px on the icon side, 20 on the text side: automatic
<Button className="px-6"><Save />ບັນທຶກ</Button>  // your own padding wins
<Button size="icon" className="rounded-full" optical="play" aria-label="ຫຼິ້ນ"><Play /></Button>
<Fab icon={<Send />} label="ສົ່ງ" optical="send" />
```

### Dropdown chevrons: Select and Combobox (12 px text side, 10 px chevron side)

```tsx
<SelectTrigger>…</SelectTrigger>   // nothing to change
```

### optical nudge: play, down, send, right

```tsx
<Button size="icon" optical="down" aria-label="ດາວໂຫລດ"><Download /></Button>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| Button optical | "play" \| "down" \| "send" \| "right" |  | Moves the icon 4-7% of its size: play right, down up, send up-right, right right. |
| Fab optical | same |  | Same nudge for the floating button. |

## Notes

- An icon here = a child element with no children of its own (<Save />); a <span>label</span> is text.
- Icon-only buttons (size="icon") and buttons with your own p-/px-/pl-/pr- class keep their padding.

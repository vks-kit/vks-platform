# SlideConfirm

> Slide to confirm, for actions that cannot be taken back and must not fire from a stray tap: send SOS, clock out, submit an inspection. Drag the knob to the end; let go early and it springs back; a still tap nudges it to show the way. It buzzes on confirm, spins while onConfirm runs, and springs back if it throws.

- Group: Actions · New
- Source: `packages/ui/src/components/delight.tsx`
- Live docs: #/docs/slide-confirm

```ts
import { SlideConfirm } from "@vks-kit/ui"
```

## When to use

- **SlideConfirm**: Use for an action that cannot be taken back and must not fire from a stray tap: send SOS, clock out, submit an inspection. Drag the knob to the end of the track to confirm; let go early and it springs back. A quick tap on the knob nudges it to show the way. Keyboard / screen reader: press the knob once, then again within 4 s to confirm. It stays "done" after confirming; give it a new key to use it again. If onConfirm throws, it springs back. For a confirm with a message and Cancel use ConfirmDialog instead (holdToConfirm for press-and-hold).

## Example

```tsx
<SlideConfirm label="ເລື່ອນເພື່ອສົ່ງ SOS" doneLabel="ສົ່ງ SOS ແລ້ວ" onConfirm={() => api.sos(siteId)} />
<SlideConfirm tone="primary" label="ເລື່ອນເພື່ອອອກກະ" doneLabel="ອອກກະແລ້ວ" onConfirm={clockOut} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| label | string |  | Shown in the track and read out. |
| doneLabel | string | "ສຳເລັດ" | Shown once confirmed. |
| onConfirm | () => void \| Promise |  | Runs at the end of the slide. Throw to spring back. |
| tone | "danger" \| "primary" \| "success" | "danger" | Colour of the track: danger for SOS, primary for clock-out. |
| disabled | boolean |  | Greyed out; the knob does not move. |

## Notes

- Keyboard and screen readers: press the knob once, then again within 4 s.
- It stays done; give it a new key to use it again.
- For a confirm with a message and Cancel use ConfirmDialog (holdToConfirm for press and hold).

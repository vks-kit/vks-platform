# SwapText & IconSwap

> A label or icon that changes state in place: the new one slides (text) or pops (icon) out of a soft blur. SubmitButton uses it for ບັນທຶກ → ກຳລັງບັນທຶກ… → ບັນທຶກແລ້ວ.

- Group: Feedback · New
- Source: `packages/ui/src/components/motion-kit.tsx`
- Live docs: #/docs/swap-text

```ts
import { SwapText, IconSwap, SubmitButton } from "@vks-kit/ui"
```

## When to use

- **SwapText**: Use for a label that changes state in place (ບັນທຶກ → ກຳລັງບັນທຶກ… → ບັນທຶກແລ້ວ): each new value slides up out of a soft blur. The width of the parent does not change by itself, so put it in a Button (which keeps its width) or give it a min-width. For a number that changes use NumberTicker instead; for an icon that changes use IconSwap instead.
- **IconSwap**: Use for an icon that changes meaning (copy → tick, eye → eye-off, sun → moon): the new icon pops in from a slight blur. Give `state` a value that changes with the icon. For text that changes use SwapText instead.
- **SubmitButton**: Use for the save button of a form that posts with React 19 actions (<form action={…}>, useActionState): it reads useFormStatus() itself, so while the action runs it shows the spinner, keeps its width and blocks a second tap, with no pending state of your own. pendingLabel swaps the text while saving and doneLabel shows for 1.6 s after it finished; each label slides in (SwapText). For a button outside a <form> use Button with loading instead; for the row of form buttons use FormActions.

## Example

```tsx
<Button className="min-w-36" onClick={next}><SwapText>{step}</SwapText></Button>
<Button size="icon" aria-label="ໂໝດມືດ" onClick={toggle}><IconSwap state={dark}>{dark ? <Moon /> : <Sun />}</IconSwap></Button>
```

### SubmitButton pendingLabel → doneLabel

doneLabel shows for 1.6 s after the action finished. Pass it only when the action succeeded.

```tsx
<SubmitButton pendingLabel="ກຳລັງບັນທຶກ…" doneLabel={error ? undefined : "ບັນທຶກແລ້ວ"}>ບັນທຶກ</SubmitButton>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| SwapText: children | string \| number \| ReactNode |  | A string/number re-animates when it changes; for other nodes give the parent a key. |
| IconSwap: state | string \| number \| boolean |  | Changes with the icon; a new value replays the pop. |

## Notes

- 240 ms, blur ≤ 4 px (Motion rule 05). Lite tier: plain fade + slide. Reduced motion: no animation.
- Keep the parent's width fixed (Button already does, or min-w-*) so the swap does not shift the layout.

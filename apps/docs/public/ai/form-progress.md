# FormProgressFooter & DialogSidePane

> Dialog footer with 'ຄົບ n / m' and red chips per missing field (tap = focus it), and the lg dialog body that shows form ‖ preview from 980 px and a ຟອມ · ຕົວຢ່າງ switch below.

- Group: Form · New
- Source: `packages/ui/src/components/form-progress.tsx`
- Live docs: #/docs/form-progress

```ts
import { FormProgressFooter, DialogSidePane, formProgress, focusField, type FormRequirement } from "@vks-kit/ui"
```

## When to use

- **FormProgressFooter**: Use for the left part of an add / change dialog footer: a small bar + "ຄົບ n / m" and one red chip per missing required field (≤ 3, phone 2, then "+N"); a chip tap focuses that field (and switches a DialogSidePane back to ຟອມ). Block the main button with Button disabledReason={formProgress(items).reason}. For the buttons themselves use FormActions (pass this as its lead or info); for a step rail use Wizard gaps instead.
- **DialogSidePane**: Use inside FormDialogContent size="lg" when a form has a live preview (ticket + map, notice gauge, receipt): at ≥ 980 px of dialog width the form and the preview sit side by side, each scrolling on its own; narrower (and on a phone) one ຟອມ · ຕົວຢ່າງ switch at the top of the body swaps them. The switch is in the normal flow (never sticky), so it can never cover form content while scrolling. FormProgressFooter chips switch back to ຟອມ. For list | detail pages use SplitPane instead.

## Example

```tsx
const items: FormRequirement[] = [
  { label: "ເລືອກຍາມ", id: "who", missing: !who },
  { label: "ມື້ສຸດທ້າຍ", id: "day", missing: !day },
]
const p = formProgress(items)   // { done, total, missing, reason: "ຍັງຂາດ: …" | null }
<FormDialogContent size="lg" title="ລາອອກ"
  footer={<div className="flex w-full flex-col gap-2 md:flex-row md:items-center">
    <FormProgressFooter items={items} okText="ພ້ອມບັນທຶກ" />
    <div className="md:shrink-0"><FormActions primary={<Button disabledReason={p.reason}>ບັນທຶກ</Button>} /></div>
  </div>}>
  <DialogSidePane preview={<Ticket />}>{form}</DialogSidePane>
</FormDialogContent>
```

### DialogSidePane in an lg dialog

≥ 980 px: form and preview scroll on their own, preview 44 %. Narrower / phone: ຟອມ · ຕົວຢ່າງ at the top of the body, in the normal flow (not sticky), so it never covers a field while scrolling. A footer chip switches back to ຟອມ and focuses the field.

```tsx
<DialogSidePane preview={<><Ticket /><TenureTrack … /></>} breakpoint={980}>
  {form}
</DialogSidePane>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| FormProgressFooter: items | FormRequirement[] |  | { label, id (the control's id), missing }. |
| okText / max / onGo | ReactNode / number / (id) => void | "ພ້ອມບັນທຶກ" / 3 (2 under 640 px) / focusField | Text when complete, chips before +N, own jump. |
| DialogSidePane: preview | ReactNode |  | The right column / the ຕົວຢ່າງ view. |
| breakpoint / paneWidth | number / string | 980 / "44%" | Dialog width for both columns; preview column width. |
| view / onViewChange | "form" \| "preview" |  | Control the narrow view. |
| formLabel / previewLabel / paneLabel | string | "ຟອມ" / "ຕົວຢ່າງ" / "ຕົວຢ່າງ" | Switch labels and the aside's name. |

## Notes

- Phone: FormActions drops its lead slot, so put FormProgressFooter above FormActions (flex-col, md:flex-row) as in the example; it then stays visible on the sheet.
- Use FormDialogContent size="lg" (1024): the pane measures the dialog itself, so it also works in a custom width.
- focusField(id) scrolls, focuses and flashes the field (opacity-only ring).
- Mockup: hr_v49_preview.js pvReq / pvFoot / pvOpen / pvSide / pvMob.

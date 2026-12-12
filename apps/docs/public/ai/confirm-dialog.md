# Confirm popup

> Warning popup before anything you cannot undo. Hold-to-confirm for the really dangerous ones, so a pocket tap can't delete.

- Group: Feedback · New
- Source: `packages/ui/src/components/alerts.tsx`
- Live docs: #/docs/confirm-dialog

```ts
import { ConfirmDialog } from "@vks-kit/ui"
```

## When to use

- **ConfirmDialog**: Confirm before something that cannot be undone (delete, clock out, submit report). tone="danger" makes the confirm button red. holdToConfirm adds a 1.2 s press-and-hold guard for the worst cases. children = a short summary of what will be saved (Facts rows, chips); for a whole form use FormDialogContent instead.

## Example

```tsx
<ConfirmDialog open={open} onOpenChange={setOpen}
  tone="danger" holdToConfirm
  title="ລຶບພະນັກງານນີ້?" description="ຄຳສັ່ງນີ້ຍົກເລີກບໍ່ໄດ້."
  confirmLabel="ລຶບພະນັກງານ"   // say what it does, not "ຢືນຢັນ"
  onConfirm={async () => { await remove(id) }} />
```

### 0.9: with a summary of what will be saved

Focus starts on ກັບໄປແກ້ (the safe button).

```tsx
<ConfirmDialog open={o} onOpenChange={setO} title="ບັນທຶກລາອອກ?" cancelLabel="ກັບໄປແກ້" confirmLabel="ບັນທຶກ" onConfirm={save}>
  <Facts rows={[["ພະນັກງານ", name], ["ມື້ສຸດທ້າຍ", last], ["ບ່ອນວ່າງແຕ່", free]]} />
</ConfirmDialog>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| open / onOpenChange | boolean / (o) => void |  |  |
| title | string |  |  |
| description | ReactNode |  |  |
| tone | "warning" \| "danger" | "warning" |  |
| holdToConfirm | boolean | false | User must press and hold ~1 s; a ring fills up. |
| onConfirm | () => void \| Promise<void> |  | Button shows a spinner while the promise runs. |
| confirmLabel / cancelLabel | string | "ຢືນຢັນ" / "ຍົກເລີກ" |  |
| busy | boolean |  |  |
| children | ReactNode |  | 0.9: summary body under the title (Facts rows, chips of what will be saved). The popup widens to 32.5 rem on desktop and scrolls inside on a phone. |
| initialFocus | "cancel" \| "confirm" | "cancel" | 0.9: the button focused when it opens. The safe one by default, so Enter never confirms by accident. |

# FormActions: Delete away from Save

> On desktop a destructive rare action (more: [{ destructive: true }]) now sits at the far left of the footer, so a red Delete is never a few pixels from Save. The phone layout (⋯ sheet) is unchanged.

- Group: Overlays · New
- Source: `packages/ui/src/components/form-dialog.tsx`
- Live docs: #/docs/danger-left

```ts
import { FormActions } from "@vks-kit/ui"
```

## When to use

- **FormActions**: Use for the buttons of a FormDialogContent footer: one main action, up to two secondary ones, and any rarer ones (edit, delete, block). Desktop: everything in one row. Phone: the main action full width + a "⋯" button that opens an ActionSheet with the rest, so a footer never wraps into two rows of five buttons. For a yes/no use ConfirmDialog.

## Example

```tsx
<FormActions primary={<Button>ບັນທຶກ</Button>} secondary={[<Button variant="outline">ຍົກເລີກ</Button>]}
  more={[{ label: "ລຶບ", icon: <Trash2 />, destructive: true, onPress: remove }]} />
```

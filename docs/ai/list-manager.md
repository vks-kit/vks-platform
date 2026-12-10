# ListManager

> Settings list editor: ↑ ↓ order, rename in place, on / off switch, delete only when unused (in use = switch off), locked system items, an add row.

- Group: Form · New
- Source: `packages/ui/src/components/list-manager.tsx`
- Live docs: #/docs/list-manager

```ts
import { ListManager, listNameError, listDeleteBlock, moveItem, type ListItem } from "@vks-kit/ui"
```

## When to use

- **ListManager**: Use for a settings list the office edits itself (leave types, reasons, banks): ↑ ↓ order, rename in place, an on / off switch, delete only for items nothing uses (in use = switch off instead, the reason shows), locked system items and one add row. Every change goes through a callback; the app saves and toasts. For a plain sortable list use SortableList instead.

## Example

```tsx
<ListManager items={reasons} label="ເຫດຜົນການອອກ"
  onMove={(id, d) => setItems((l) => moveItem(l, id, d))}
  onRename={save} onToggle={setActive} onDelete={remove} onAdd={add} />
// item: { id, name, active, uses?: number, locked?: boolean, code?, meta? }
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| items | ListItem[] |  | uses > 0 = delete blocked (reason shown), locked = no rename / off / delete. |
| onRename / onToggle / onMove / onDelete / onAdd | callbacks |  | Leave one out to hide that control. Names are checked first (listNameError: empty, too long, duplicate). |
| label / addPlaceholder / maxLength | string / string / number | "ລາຍການ" / "ເພີ່ມລາຍການ…" / 60 | Accessible list name, add placeholder, name length. |

## Notes

- Run cleanText() on new names before saving.
- Mockup: hr_v28_settings.js stLBody / stLAct / stLSw.

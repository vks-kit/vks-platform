# PersonPicker

> Search-first person picker: the list shows only while typing (avatar · name · code · site · status), the match is marked, ↓ ↑ Enter picks, then the chosen-person card with ປ່ຽນຄົນ.

- Group: Form · New
- Source: `packages/ui/src/components/person-picker.tsx`
- Live docs: #/docs/person-picker

```ts
import { PersonPicker, matchPeople, splitMatch, type PersonPickerItem } from "@vks-kit/ui"
```

## When to use

- **PersonPicker**: Use for picking WHO a form is about from a long staff list: a search field first (the list appears only while typing), avatar · name · code · site rows with the match marked, ↓ ↑ Enter keys, then the chosen-person card with ປ່ຽນຄົນ. For a short fixed list use Combobox instead; for showing an already known person use UserChip variant="card" instead.

## Example

```tsx
const [id, setId] = useState<string | null>(null)
<Field label="ເລືອກຍາມ" htmlFor="who">
  <PersonPicker id="who" people={staff} value={id} onChange={setId}
    wait="ເລືອກພະນັກງານກ່ອນ · ລາຍລະອຽດຈະສະແດງຢູ່ນີ້" />
</Field>
// staff: { id, name, code: "VKS0412", sub: "ທະນາຄານ ກ · ກະເຊົ້າ", chip: <Badge variant="success">ເຮັດວຽກ</Badge>, keywords?: phone, disabled? }
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| people | PersonPickerItem[] |  | id, name, code, sub, chip, src, keywords (extra search words), disabled (shown, not pickable). |
| value / onChange | string \| null / (id \| null) => void |  | null = the search field shows; ປ່ຽນຄົນ calls onChange(null) and puts the cursor back in the search. |
| wait | ReactNode |  | One dashed line while nothing is typed: what appears after the pick. |
| hint / placeholder / label | ReactNode / string / string | "ຊອກຊື່, ລະຫັດ VKS ຫຼື ຈຸດ" / "ພິມ VKS... ຊື່ ຫຼື ຈຸດ" / "ຄົ້ນຫາ" | Muted line under the field, placeholder, accessible name. |
| max | number | 50 | Rows rendered; the rest say 'ອີກ N ຄົນ · ພິມເພີ່ມ'. |
| card / changeLabel | (p, change) => ReactNode / ReactNode | — / "ປ່ຽນຄົນ" | Own chosen card; default UserChip variant=card. |
| id / invalid / autoFocus / filter | string / boolean / boolean / fn |  | Field link, red edge, focus on open, own matching (default matchPeople: Lao-normalised name · code · sub · keywords). |

## Notes

- Keys in the search: ↓ ↑ move (disabled rows are skipped), Enter picks the highlighted row (or the only match), Esc clears the highlight, a 2nd Esc clears the text; a 3rd reaches the dialog.
- role=combobox + listbox + aria-activedescendant, rows 56 px, match = gold mark.
- Mockup: hr_ui.js uiPkBox / uiPRow / uiPkShow, hr_v3_forms.js pkOpen.

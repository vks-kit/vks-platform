# IdDocSlots (HR)

> The identity documents of a person: 3 fixed slots (ບັດປະຈຳໂຕ · ໜັງສືຜ່ານແດນ · ສຳມະໂນຄົວ). Each: add / replace (Dropzone + ເລກທີ + ວັນໝົດອາຍຸ, checked), view (Lightbox), remove (ConfirmDialog with the safe button focused, then an undo toast). Status chip ໃຊ້ໄດ້ / ໃກ້ໝົດອາຍຸ (≤ 30 days) / ໝົດອາຍຸ.

- Group: Heavy (lazy) · New
- Source: `packages/ui/src/heavy/hr.tsx`
- Live docs: #/docs/id-doc-slots

```ts
import { IdDocSlots, ID_DOC_TYPES, idDocStatus, idDocValidCount, type IdDoc, type IdDocType, type IdDocValue } from "@vks-kit/ui/hr"
```

## When to use

- **IdDocSlots**: Use for the identity documents of a person: 3 fixed slots (ບັດປະຈຳໂຕ · ໜັງສືຜ່ານແດນ · ສຳມະໂນຄົວ), each add / replace (Dropzone + number + expiry), view (Lightbox) and remove (ConfirmDialog, safe button focused, undo toast). readOnly = view only. For any other attachments use Dropzone + FileItem instead.

## Example

```tsx
const [docs, setDocs] = useState<IdDocValue>({ "1": { no: "01-123456", expires: "2027-01-01", src } })
<IdDocSlots value={docs} owner="ສົມພອນ" onChange={(type, doc) => setDocs((d) => ({ ...d, [type]: doc }))} />
// valid = idDocValidCount(docs) > 0   → any ONE valid document is enough
```

### Profile (read only)

readOnly: ເບິ່ງ only, plus one ແກ້ໄຂ in the head (onEdit).

```tsx
<IdDocSlots value={docs} readOnly onEdit={openEditDialog} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| value / onChange | IdDocValue / (type, doc \| null) => void |  | { [type]: { no, expires, src?, pdf?, fileName? } \| null }. A new image file gives an object URL in src; upload it in onChange. |
| types | IdDocType[] | ID_DOC_TYPES | { type, name, placeholder, hasExpiry } in slot order (ສຳມະໂນຄົວ has no expiry). |
| readOnly / onEdit / owner / header / today | … |  | View-only mode with a ແກ້ໄຂ button; name in the delete question; block head with the ✓ ມີແລ້ວ N chip. |

## Notes

- Removing the last valid document says 'ຫຼັງລຶບຈະບໍ່ມີເອກະສານທີ່ໃຊ້ໄດ້' inside the confirm.
- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v46_iddoc.js iddBlock / iddSlot / iddKeep / iddDel)

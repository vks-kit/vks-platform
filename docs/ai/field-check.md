# useFieldCheck (errors at the right moment)

> No red while someone is still typing: the message shows after they leave the field or press Save, then follows the value live so it disappears the moment it is fixed. checkFields() checks a whole form on submit.

- Group: Form · New
- Source: `packages/ui/src/components/form-dialog.tsx`
- Live docs: #/docs/field-check

```ts
import { useFieldCheck, checkFields } from "@vks-kit/ui"
```

## Example

```tsx
const phone = useFieldCheck(value, (v) => (v.length < 10 ? "ເບີໂທຕ້ອງມີ 10 ຕົວເລກ" : undefined))
<Field label="ເບີໂທ" error={phone.error}><Input value={value} onChange={…} onBlur={phone.onBlur} invalid={!!phone.error} /></Field>
onSubmit: if (!checkFields(name, phone)) return
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| useFieldCheck(value, validate) | { error, onBlur, check, reset } |  | validate returns the message or nothing. |
| checkFields(...fields) | boolean |  | Shows every message at once; true only if all are fine. |

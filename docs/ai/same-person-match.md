# SamePersonMatchCard (HR)

> When a new form may be someone already in the system: photo, name, code, status lines, a level chip (ແນ່ນອນ · ເບີດຽວກັນ / ອາດແມ່ນຄົນດຽວກັນ / ຊື່ດຽວກັນ), 'ກົງ: ຊື່ + ວັນເກີດ', an optional side-by-side of the fields (equal = ✓) and the two answers.

- Group: Heavy (lazy) · New
- Source: `packages/ui/src/heavy/hr.tsx`
- Live docs: #/docs/same-person-match

```ts
import { SamePersonMatchCard, sameValue, type MatchLevel, type MatchField } from "@vks-kit/ui/hr"
```

## When to use

- **SamePersonMatchCard**: Use when a new form may describe someone already in the system (same phone, or same name + birth date): the record with photo, a level chip, what matched, an optional side-by-side of the fields, and the two answers. For an exact duplicate that must block saving use Alert + Button disabledReason instead.

## Example

```tsx
<SamePersonMatchCard level="likely" title="ຊື່ນີ້ກົງກັບພະນັກງານເກົ່າ" name={p.name} code={p.code} photo={p.photo}
  lines={["ອອກແລ້ວ 03/11/2026", "ບ່ອນສຸດທ້າຍ: …"]} why={["ຊື່", "ວັນເກີດ"]}
  fields={[{ label: "ເບີໂທ", mine: form.tel, theirs: p.tel }]}
  onSame={reopen} sameLabel="ແມ່ນຄົນນີ້ → ສະໝັກຄືນ" onDifferent={askReason} decided={answer} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| level | "phone" \| "likely" \| "name" |  | phone = red card (exact number); likely = amber; name = amber with an info chip. |
| title / name / code / photo / lines / why / chips | … |  | Header line, the record, status lines, what matched, extra chips (e.g. ສິດຮັບກັບຄືນ). |
| fields / mineLabel / theirsLabel | MatchField[] / string | — / "ຟອມນີ້" / "ໃນລະບົບ" | Compare rows; equal values (sameValue: Lao-normalised, spaces ignored) get a green ✓. |
| onSame / onDifferent / sameLabel / differentLabel / decided / danger | … |  | The answers; decided = 'same' \| 'different' shows the green ກວດແລ້ວ state instead. |

## Notes

- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v8_old.js oxMatchCard, hr_v55_u37.js ickSavedCard)

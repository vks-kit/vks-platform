# Table density + DensityPicker

> Desktop DataTable rows in three sizes, ສະບາຍ · ປົກກະຕິ · ແໜ້ນ: row height, padding and font move together. DensityPicker saves each person's choice per table on the device; the table with the same densityKey follows it at once.

- Group: Data display · New
- Source: `packages/ui/src/components/data-table.tsx`
- Live docs: #/docs/table-density

```ts
import { DataTable, DensityPicker, useDensity } from "@vks-kit/ui"
```

## When to use

- **DataTable**: Rule from the old kit: a table with more than 4 columns becomes a card list on phones. Primary columns show at the top of the card, the rest as label / value rows. For a long list a person works through on a phone (calls, tasks), prefer mode="rows": 2-line rows, ~8 per screen, instead of ~2 tall cards. States: loading = skeleton rows, empty = Empty, error = inline retry. Always ship all three.
- **DensityPicker**: Use above a desktop DataTable so each person picks how tight the rows are (ສະບາຍ · ປົກກະຕິ · ແໜ້ນ); give the table the same densityKey. Hidden on phones, where tables become cards. For page-wide filters use ControlRow instead.

## Example

```tsx
<DensityPicker densityKey="hr-guards" />
<DataTable densityKey="hr-guards" columns={cols} rows={rows} rowKey={(r) => r.id} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| DataTable density | "comfortable" \| "default" \| "compact" |  | Controlled density. |
| DataTable densityKey / DensityPicker densityKey | string |  | Use and save the person's choice for this table. |
| useDensity(key) | [Density, set] |  | The same saved value for your own layouts. |

## Notes

- Only with a mouse: touch screens keep 44 px rows; phones keep their cards.
- Tables only, never forms.

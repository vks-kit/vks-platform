# DataTable rowMuted

> Rows that need no attention (staff who left, closed sites, finished shifts) fade to 55%, still readable and tappable, so the active ones stand out. Works in table, rows and cards view. Pair with a Badge for the status.

- Group: Data display · New
- Source: `packages/ui/src/components/data-table.tsx`
- Live docs: #/docs/row-muted

```ts
import { DataTable } from "@vks-kit/ui"
```

## When to use

- **DataTable**: Rule from the old kit: a table with more than 4 columns becomes a card list on phones. Primary columns show at the top of the card, the rest as label / value rows. For a long list a person works through on a phone (calls, tasks), prefer mode="rows": 2-line rows, ~8 per screen, instead of ~2 tall cards. States: loading = skeleton rows, empty = Empty, error = inline retry. Always ship all three.

## Example

```tsx
<DataTable rows={staff} rowKey={(r) => r.id} columns={cols} rowMuted={(r) => r.status === "left"} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| rowMuted | (row) => boolean |  | True = fade this row to 55%. |

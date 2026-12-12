# Data table

> A table on desktop that turns into cards on a phone when there are more than 4 columns. Loading, error and empty states built in.

- Group: Data display · Mobile
- Source: `packages/ui/src/components/data-table.tsx`
- Live docs: #/docs/data-table

```ts
import { DataTable, revealDelay, type Column, type DataTableSwipe } from "@vks-kit/ui"
```

## When to use

- **DataTable**: Rule from the old kit: a table with more than 4 columns becomes a card list on phones. Primary columns show at the top of the card, the rest as label / value rows. For a long list a person works through on a phone (calls, tasks), prefer mode="rows": 2-line rows, ~8 per screen, instead of ~2 tall cards. States: loading = skeleton rows, empty = Empty, error = inline retry. Always ship all three.

## Example

```tsx
const cols: Column<Row>[] = [
  { key: "s", header: "ຈຸດ", cell: (r) => r.site, primary: true },
  { key: "st", header: "ສະຖານະ", cell: (r) => <Badge variant="success">{r.status}</Badge> },
  { key: "k", header: "ເງິນ", cell: (r) => fmtKip(r.kip), align: "right" },
]
<DataTable columns={cols} rows={rows} rowKey={(r) => r.id} onRowClick={open} />
```

### Card layout (what phones see)

mode="cards" forces cards at every width, e.g. inside a narrow side panel on desktop.

```tsx
<DataTable mode="cards" columns={cols} rows={rows} rowKey={(r) => r.id} />
```

### Always a table

mode="table" keeps the table on a phone. Only for ≤ 4 short columns; wide tables scroll sideways and nobody finds the last column. See the Desktop ↔ Mobile guide.

```tsx
<DataTable mode="table" columns={cols} rows={rows} rowKey={(r) => r.id} />
```

### Loading

```tsx
<DataTable loading … />
```

### Rows fill in after loading

When loading ends the rows fade in top to bottom, 40 ms apart, only the first 8 wait (whole list under 400 ms). skeletonRows = your page size so nothing jumps. reveal="none" turns it off.

```tsx
<DataTable loading={loading} rows={rows} skeletonRows={8} reveal="stagger" … />
```

### Error with retry

```tsx
<DataTable error="ໂຫຼດບໍ່ສຳເລັດ" onRetry={refetch} … />
```

### Empty

```tsx
<DataTable rows={[]} emptyTitle="ຍັງບໍ່ມີຍາມໃນກະນີ້" emptyHint="ເພີ່ມຄົນທຳອິດເພື່ອເລີ່ມ"
  emptyAction={<Button onClick={add}><Plus />ເພີ່ມຍາມ</Button>} … />
```

### 0.9: stickyFirst (pinned columns)

A wide table scrolls sideways and the pinned column(s) stay put (true = 1, a number = that many, e.g. 2 = ID + name), with an opaque fill that follows the row (card / zebra / hover) and a 1 px edge.

```tsx
<DataTable mode="table" stickyFirst={2} columns={cols} rows={people} rowKey={(p) => p.id} onRowClick={open} />
```

### 0.9: phone rows with avatar, chip and swipe (rowsLook="list")

HR phone list: avatar (row: "lead") · name + status chip (row: "chip") on line 1, code · site on line 2, ⋯ on the right; 56 px rows in one card. swipe = the second action behind a left swipe (keep it in ⋯ too). rowsAt="always" shows it at every width (here, so desktop can see it).

```tsx
const cols: Column<Emp>[] = [
  { key: "av", header: "", cell: (e) => <Avatar name={e.name} />, row: "lead" },
  { key: "n", header: "ຊື່", cell: (e) => e.name, row: "title" },
  { key: "s", header: "ສະຖານະ", cell: (e) => <Badge variant="success">ເຮັດວຽກ</Badge>, row: "chip" },
  { key: "c", header: "ລະຫັດ", cell: (e) => e.code, row: "sub" },
  { key: "a", header: "", cell: (e) => <IconButton label="ເພີ່ມເຕີມ" … />, row: "action" },
]
<DataTable mode="rows" rowsLook="list" columns={cols} rows={rows} rowKey={(e) => e.id} onRowClick={open}
  swipe={{ label: "ລຶບ", icon: <Trash2 />, onAction: (e) => remove(e.id) }} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| columns | { key; header; cell(row); primary?; className? }[] |  | primary columns become the card title on a phone. |
| rows | T[] |  |  |
| rowKey | (row: T) => string |  |  |
| onRowClick | (row: T) => void |  | Pair with Drawer. |
| loading | boolean |  | Shimmer rows. |
| reveal | "stagger" \| "none" | "stagger" | Rows fill in top to bottom when loading ends. |
| skeletonRows | number | 4 | Skeleton rows while loading; match the page size. |
| error / onRetry | string / () => void |  |  |
| emptyTitle | string | "ຍັງບໍ່ມີຂໍ້ມູນ" |  |
| emptyHint / emptyAction | ReactNode / ReactNode |  | 0.9.2: a muted line and the next step (e.g. <Button>+ ເພີ່ມຍາມ</Button>) so an empty table is never a dead end. |
| align (column) | "left" \| "right" \| "center" |  | 0.9.2: "right" for numbers (money, counts, %): header and cells right-aligned with tabular figures. |
| mode | "auto" \| "table" \| "cards" \| "rows" | "auto" | auto = table on desktop, cards on a phone when there are more than 4 columns. table / cards force one layout. |
| sortValue (column) | (row: T) => string \| number \| Date |  | Give it to a column to make its header sortable. |
| forceCards | boolean |  | Deprecated: use mode="cards". Still works. |
| row (column) | "title" \| "sub" \| "action" \| "lead" \| "chip" |  | With mode="rows": title = line 1, sub = line 2 (joined with ·), action = the button on the right. 0.9: lead = left of both lines (Avatar), chip = after the title. Other columns are not shown on a phone. |
| stickyFirst | boolean \| number |  | 0.9: table view: pinned while the table scrolls sideways. true = the first column; a number = that many columns (e.g. 2 = ID + name). Only the last pinned column draws the edge. |
| rowsLook / rowsAt | "cards" \| "list" / "phone" \| "always" | "cards" / "phone" | 0.9 mode="rows": list = one card with 56 px rows split by lines; always = 2-line rows at every width. |
| swipe / rowLabel | { label; icon?; onAction(row) } / (row) => string |  | 0.9 mode="rows": swipe-left second action (SwipeRow); accessible name of a tappable row. |

## Notes

- A long list a person works through on a phone (calls, tasks): mode="rows". Two lines per row, ~8 rows per 360×780 screen, instead of ~2 label/value cards. Desktop still shows the table.
- Rows sit in a minmax(0,1fr) grid: a long line truncates, a row never gets wider than the screen (also inside SwipeRow).

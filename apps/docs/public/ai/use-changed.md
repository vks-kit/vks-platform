# useChanged

> Shows what just changed after a background refresh. useChanged compares each load with the last; DataTable changed= gives those rows one soft gold glow, and ChangeDot marks them until the person has looked. Nothing is marked on the first load.

- Group: Data display · New
- Source: `packages/ui/src/components/delight.tsx`
- Live docs: #/docs/use-changed

```ts
import { useChanged, ChangeDot, DataTable } from "@vks-kit/ui"
```

## When to use

- **ChangeDot**: Use next to a row's title for "changed since you last looked" (from useChanged's unseen). For a count use Badge instead.
- **DataTable**: Rule from the old kit: a table with more than 4 columns becomes a card list on phones. Primary columns show at the top of the card, the rest as label / value rows. For a long list a person works through on a phone (calls, tasks), prefer mode="rows": 2-line rows, ~8 per screen, instead of ~2 tall cards. States: loading = skeleton rows, empty = Empty, error = inline retry. Always ship all three.

## Example

```tsx
const ch = useChanged(rows, (r) => r.id, (r) => r.inn + "/" + r.need)
<DataTable rows={rows} rowKey={(r) => r.id} changed={ch.flash} onRowClick={(r) => ch.seen(r.id)} columns={[
  { key: "site", header: "ສະຖານທີ່", cell: (r) => <>{r.site}<ChangeDot show={ch.unseen.has(r.id)} /></> }, …]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| useChanged(rows, key, sig) | → { flash, unseen, seen, clear } |  | sig = the fields that matter, as a string. |
| DataTable changed | ReadonlySet<string> |  | Row keys that glow once. |
| ChangeDot show | boolean |  | From ch.unseen.has(key). |

## Notes

- For a number that should roll to its new value use NumberTicker in the cell.

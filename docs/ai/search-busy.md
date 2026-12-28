# SearchBox busy

> While a server search runs the search icon turns into a spinner, a thin gold line sweeps under the field and an optional line says what is being searched, so nobody types again or thinks nothing matched.

- Group: Form · New
- Source: `packages/ui/src/components/combobox.tsx`
- Live docs: #/docs/search-busy

```ts
import { SearchBox } from "@vks-kit/ui"
```

## When to use

- **SearchBox**: Use for a plain inline search field that filters a list on the page. For picking one value from a long list use Combobox instead; for an iOS search bar with Cancel use SearchBar instead; for app-wide jump-to use CommandPalette instead. 0.9.2: the × clears at once and the old words dissolve upward. 0.9.3: busy + busyLabel while a server search runs.

## Example

```tsx
<SearchBox value={q} onChange={setQ} busy={loading} busyLabel={"ກຳລັງຄົ້ນຫາໃນ " + total + " ລາຍການ…"} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| busy | boolean |  | A search is running. |
| busyLabel | ReactNode |  | One short line under the field while busy (role=status). Its row is kept when idle, so nothing jumps. |

## Notes

- Lite mode drops the sweeping line; the spinner icon still shows.

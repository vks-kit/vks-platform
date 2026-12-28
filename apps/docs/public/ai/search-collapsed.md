# SearchBox collapsed

> SearchBox collapsed: a 44 px magnifier in a small phone header; tap it and the field grows out of it and takes focus. Esc, or leaving it empty, shrinks it back. onOpenChange lets the header hide its title while searching.

- Group: Form · New
- Source: `packages/ui/src/components/combobox.tsx`
- Live docs: #/docs/search-collapsed

```ts
import { SearchBox } from "@vks-kit/ui"
```

## When to use

- **SearchBox**: Use for a plain inline search field that filters a list on the page. For picking one value from a long list use Combobox instead; for an iOS search bar with Cancel use SearchBar instead; for app-wide jump-to use CommandPalette instead. 0.9.2: the × clears at once and the old words dissolve upward. 0.9.3: busy + busyLabel while a server search runs.

## Example

```tsx
<header className="flex items-center gap-2">
  {!open && <b className="flex-1">ລາຍງານ</b>}
  <SearchBox collapsed value={q} onChange={setQ} onOpenChange={setOpen} />
</header>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| collapsed | boolean |  | Start as a magnifier button. |
| onOpenChange | (open: boolean) => void |  | Told when the field opens or shrinks back. |

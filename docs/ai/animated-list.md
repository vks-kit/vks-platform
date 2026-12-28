# AnimatedList

> A short list whose rows glide when sorted or filtered, slide away when removed and come back on undo.

- Group: Data display · New
- Source: `packages/ui/src/components/animated-list.tsx`
- Live docs: #/docs/animated-list

```ts
import { AnimatedList, leavingRows, type AnimatedListProps } from "@vks-kit/ui"
```

## When to use

- **AnimatedList**: Use for a short list whose rows are sorted, filtered, removed or restored: rows glide to their new place, a removed row slides away and an undone one comes back where it was. For dragging rows into order use SortableList; for rows arriving after a skeleton use Reveal. Lists over 60 rows, lite mode and reduced motion change at once.

## Example

```tsx
<AnimatedList items={rows} getKey={(x) => x.id} label="ໃບເຕືອນ"
  rowClassName="border-b bg-card" render={(x) => <Row {...x} />} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| items / getKey / render | T[] / (item) => string / (item, i) => node |  | The rows. The key must stay the same for the same thing, or it counts as removed and added. |
| as | "ul" \| "ol" \| "div" | "ul" | Element of the list. |
| rowClassName | string |  | Classes of every row; give it a background. |

## Notes

- Over 60 rows, lite mode and reduced motion change at once.
- Not for table rows: DataTable draws its own.
- For dragging rows into order use SortableList.

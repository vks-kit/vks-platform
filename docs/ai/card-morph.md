# useCardMorph

> Card → page: the tapped card grows into the header of the page it opens (browser View Transitions), so on a phone you never lose which card you tapped. Name the card and the header the same with morphName(id). Browsers without View Transitions, lite mode and reduced motion just switch pages.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/delight.tsx`
- Live docs: #/docs/card-morph

```ts
import { useCardMorph, morphName } from "@vks-kit/ui"
```

## Example

```tsx
const morph = useCardMorph()
// list
<button style={{ viewTransitionName: morphName(site.id) }} onClick={() => morph(() => navigate("/sites/" + site.id))}>…</button>
// detail page header
<header style={{ viewTransitionName: morphName(site.id) }}>…</header>
```

## Notes

- Only one element may carry a name at a time: the card on the list, the header on the page.
- The state change inside morph() runs synchronously (flushSync) so the browser sees the new page.

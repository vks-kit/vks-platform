# Kanban

> Task board. Desktop: drag cards between columns (keyboard: Space + arrows). Phone: no dragging — one column per screen with count tabs, swipe between columns, tap a card to move it from a bottom sheet. ~17 KB gzip.

- Group: Heavy (lazy) · Lazy
- Source: `packages/ui/src/heavy/kanban.tsx`
- Live docs: #/docs/kanban

```ts
import { Kanban, moveCard, chipOverflow, groupCards, type KanbanCard, type KanbanMove, type KanbanGroup, type KanbanChip } from "@vks-kit/ui/kanban"
```

## When to use

- **Kanban**: Task board. Desktop: drag cards between columns (mouse drags after 4 px; keyboard: Space + arrows; cards move live while dragging). Desktop columns stay on one row and share the width (min 8.5rem); more than fit scroll sideways, never wrap to a second row. Phone: no dragging — one column per screen with a tab strip (name + count) and swipe between columns; a tap opens the "move to" sheet, or with phoneTap="open" the card itself (onOpen). 0.9: rich cards (chips row with +N, action row, gold edge) or renderCard, an onMove confirm hook (e.g. open the stage dialog; false puts the card back) and groups = day buckets inside each column. Use for status boards (todo / doing / done); for a plain list use ListGroup instead. Import from "@vks-kit/ui/kanban".

## Example

```tsx
<Kanban columns={[{ id: "todo", title: "ຕ້ອງເຮັດ" }, { id: "done", title: "ສຳເລັດ" }]}
  cards={cards} onChange={(next, { id, to }) => { setCards(next); save(id, to) }} />
```

### 0.9: HR ຮັບສະໝັກ board (chips, actions, confirm, day groups)

Drag a card to another column (or press its stage button): a ConfirmDialog asks first; ຍົກເລີກ puts the card back. ລໍຖ້າສຳພາດ is split into ມື້ນີ້ · ມື້ອື່ນ · ຕໍ່ໄປ.

```tsx
<Kanban columns={cols} cards={cards.map((c) => ({ ...c, chips: chipsOf(c), actions: <Button size="sm" onClick={() => next(c)}>ສຳພາດ</Button> }))}
  groups={[{ id: "today", title: "ມື້ນີ້", accent: true }, { id: "tomorrow", title: "ມື້ອື່ນ" }, { id: "later", title: "ຕໍ່ໄປ" }]}
  onMove={({ card, to }) => askStageDialog(card, to)}   // Promise<boolean>
  onChange={(next) => setCards(next)} phoneTap="open" onOpen={openApplicant} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| cardLines | 1 |  | 0.6: title and meta stay on one line each (… + full text on hover), so cards in a column have the same height. Use it for boards people scan by row. |
| phoneTap | "move" \| "open" | "move" | Phone: what a tap on a card does. "open" calls onOpen (recommended when the card has its own actions: tap opens, moving is inside); "move" shows the move-to sheet. |
| columns | { id; title; tone? }[] |  | tone colours the dot: muted \| primary \| warning \| success \| destructive. Desktop columns stay on one row (min 8.5rem) and scroll sideways when they do not fit. |
| cards | { id; column; title; meta?; tone? }[] |  | tone colours the left edge. |
| onChange | (cards, { id, to }) => void |  | Fires once on drop, only when something changed. |
| onAdd | (column) => void |  | Shows a + button under each column. |
| onOpen | (card) => void |  | Click / tap a card. |
| emptyLabel / addLabel | string | "ລາກບັດມາວາງບ່ອນນີ້" / "ເພີ່ມບັດ" |  |
| cards[].chips / cards[].actions / tone "gold" | { label; tone?; icon? }[] / ReactNode |  | 0.9: one chip row (maxChips, rest = +N with the full list in its title) and an action row over a divider (presses there never drag or open). gold edge for done. |
| maxChips / renderCard | number / (card, { phone, lifted }) => ReactNode | 2 / — | 0.9: chips before +N; draw the card body yourself (frame, edge and action row stay). |
| onMove | ({ id, from, to, card }) => boolean \| Promise<boolean> |  | 0.9: confirm before a card changes column (drag or phone sheet), e.g. open the stage dialog; false = the card goes back, onChange does not run. |
| groups / cards[].group | { id; title; accent? }[] / string |  | 0.9: buckets inside each column (ມື້ນີ້ · ມື້ອື່ນ · ຕໍ່ໄປ) with a head and count; accent = gold dot. |

## Notes

- Phone: tab strip with counts + swipe between columns; tap a card → sheet with a "move to" list (and an Open button when onOpen is set). Desktop (md+): columns share the width, drag and drop.
- Optional phone labels: moveLabel, openLabel.
- dropCard(cards, id, overId, columnIds) and moveCard are pure and unit tested — use them server-side too.

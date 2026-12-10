# SeatPicker (HR)

> Where a guard works: ① site (sorted: with room → leaving soon → full) ② shift buttons (day / night, free / total, a rule hook such as the 2-shift rule blocks a shift with its reason) ③ post cards with seat circles: leaver = orange ring + 'ອີກ N ມື້', empty = dashed +, the person being placed = gold circle. Picking a leaver's seat sets value.from.

- Group: Heavy (lazy) · New
- Source: `packages/ui/src/heavy/hr.tsx`
- Live docs: #/docs/seat-picker

```ts
import { SeatPicker, twoShiftRule, seatCount, postState, rankSites, bestShift, shiftOverlapMin, shiftRestMin, isNightShift, type Seat, type SeatPost, type SeatShift, type SeatSite, type SeatValue } from "@vks-kit/ui/hr"
```

## When to use

- **SeatPicker**: Use to choose where a guard works: ① site (sorted: with room → leaving soon → full) ② shift (day / night, free / total, a rule hook such as twoShiftRule blocks a shift with its reason) ③ post cards with seat circles (leaver = orange ring + "ອີກ N ມື້", empty = dashed +). Picking a leaver's seat sets value.from. For a weekly guard × day plan use ShiftRosterGrid instead.

## Example

```tsx
const [v, setV] = useState<SeatValue>({})
<SeatPicker sites={sites} shifts={shifts} posts={posts} value={v} onChange={setV}
  who={{ name: person.name }}                       // gold circle in the chosen post
  rule={twoShiftRule(heldShifts)}                   // ເພີ່ມກະທີ 2: overlap / < 11 h rest = blocked + reason
  aside={<Summary value={v} />} />                  // right column ≥ md, under the posts on a phone
// v = { site, shift, seat, from? }  (from = the day a leaver's seat frees)
```

### ເພີ່ມກະທີ 2: the 2-shift rule

The person already works 06:00–14:00: shifts that overlap or leave under 11 h of rest are disabled and say why.

```tsx
rule={twoShiftRule([{ starts: "06:00", ends: "14:00" }], 11)}
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| sites / shifts / posts | SeatSite[] / SeatShift[] / SeatPost[] |  | Site {id, name, code}; shift {id, siteId, starts, ends}; post {id, shiftId, label, kind gate\|door\|car\|guard, seats}. |
| posts[].seats | Seat[] |  | { id, state: free \| taken \| planned, person?: {id, name, code, src}, soon?: { from, why } } — taken + soon = a leaver (the seat frees from soon.from). |
| value / onChange | SeatValue |  | { site, shift, seat, from }. Picking a site opens its best shift (bestShift). |
| rule | (shift) => string \| null |  | Hook: return a reason to block a shift. twoShiftRule(held, minRestHours = 11) is the HR rule. |
| who / aside / today | {name, src} / ReactNode / ISO |  | Person being placed; summary column; the day 'ອີກ N ມື້' counts from. |

## Notes

- More than 4 posts: filter chips ຕ້ອງການຍາມ N · ທັງໝົດ N and a folded 'ເຕັມ N ບ່ອນ' line.
- A whole shift full: a panel with the 3 roomiest other sites.
- Post cards are buttons (aria-pressed); a full post is aria-disabled. Every target ≥ 44 px.
- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v36_place.js pkSiteBox / pkShifts / pkPost)

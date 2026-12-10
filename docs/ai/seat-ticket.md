# SeatTicket (HR)

> The seat 'ticket' next to a map: a move (ຈາກ → ໄປ with km + minutes, the new place in gold) or where a guard works now (one end, shift rows with sun / moon), a tear line and a stub of 2–3 cells (hours / day, rest between shifts, dates). floating = glass card over a map.

- Group: Heavy (lazy) · New
- Source: `packages/ui/src/heavy/hr.tsx`
- Live docs: #/docs/seat-ticket

```ts
import { SeatTicket, ticketHours, kmBetween, shiftHours, type TicketEnd, type TicketShift, type TicketCell } from "@vks-kit/ui/hr"
```

## When to use

- **SeatTicket**: Use for the seat "ticket" next to a map: where a guard works now (one end + shift rows) or a move (ຈາກ → ໄປ with the distance), then a tear line and a stub of 2–3 cells (hours, rest, dates). floating = glass card over a map's top-left. The map itself is MapView from @vks-kit/ui/map. For a read-only list of facts use Facts instead.

## Example

```tsx
<SeatTicket from={{ label: "ຈາກ", title: old.site, sub: "ປະຕູໜ້າ · 06:00–18:00" }}
  to={{ label: "ໄປ", title: next.site, sub: "ໂຖງ · 07:00–19:00", accent: true }}
  mid={{ value: km.toFixed(1) + " km", sub: "~6 ນາທີ" }}
  stub={[{ label: "ຍ້າຍ", value: "15/12" }, { label: "ບັນທຶກ", value: "11/12" }]} />
<MapView pins={[oldPin, newPin]} />          // from @vks-kit/ui/map
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| from / to / mid / chip | TicketEnd / TicketEnd / {value, sub} / ReactNode |  | TicketEnd = { label, title, sub, accent (gold), muted (placeholder) }. Without from: one end + chip ('2 ກະ'). |
| shifts / stub | TicketShift[] / TicketCell[] |  | Shift rows {starts, ends, title, sub}; stub cells {label, value, tone ok\|warn\|bad}. ticketHours(shifts) gives hours and the shortest rest. |
| floating | boolean |  | Glass card for the top-left of a map (the profile seat card). |

## Notes

- The map is MapView (@vks-kit/ui/map); the ticket does not import Leaflet, so @vks-kit/ui/hr stays light.
- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v49_preview.js pvTicket, hr_v50_person.js peTicket)

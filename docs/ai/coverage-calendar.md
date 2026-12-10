# CoverageCalendar (HR)

> Month grid of daily counts (seats without a guard): the number per day with ± against the day before (up = red, down = green), a moon count for night seats, a gold dot on days with a change, past days muted. A day opens a popup (Dialog 768, sheet on a phone).

- Group: Heavy (lazy) · New
- Source: `packages/ui/src/heavy/hr.tsx`
- Live docs: #/docs/coverage-calendar

```ts
import { CoverageCalendar, coverageDelta, type CoverageDay } from "@vks-kit/ui/hr"
```

## When to use

- **CoverageCalendar**: Use for a month of daily counts where each day opens a detail popup (seats without a guard per day, ± against the day before, a gold dot on days with a change). Past days are muted and not clickable. For a status grid of many rows × days use DateGrid / AttendanceBoard (@vks-kit/ui/charts) instead; for picking a date use DatePicker.

## Example

```tsx
<CoverageCalendar month={month} onMonthChange={setMonth} minMonth={thisMonth} maxMonth={in2Months}
  days={{ "2026-12-11": { count: 6, night: 2, changed: true }, … }}
  renderDay={(d) => <DayDetail date={d} />} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| month / onMonthChange / minMonth / maxMonth | "YYYY-MM" |  | Header with ‹ › and ມື້ນີ້ (44 px buttons); omit onMonthChange for a fixed month. |
| days | Record<ISO, { count; night?; changed? }> |  | Days without data (or before today) are muted and not pressable. |
| renderDay / onDay / dayTitle | (iso) => ReactNode / (iso) => void / (iso) => ReactNode |  | Popup body (no popup without it); press callback; popup title (default 'ວັນທີ dd/mm · weekday'). |
| unit / goodWhen / today | string / "down" \| "up" / ISO | "ບ່ອນ" / "down" | Word after the number; which direction is good (colour of the ± chip). |

## Notes

- Phone: 68 px cells show the day and the number only (month name, unit and ± hide below md; the ± stays in aria-label).
- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v39_place.js plCalHtml / plDay)

# ReportHubRow (HR)

> One report in a reports hub: a 76 px row (icon tile, name, the headline number + unit + sub line, up to 2 chips, chevron) that opens the report. 2 per row from md.

- Group: Heavy (lazy) · New
- Source: `packages/ui/src/heavy/hr.tsx`
- Live docs: #/docs/report-hub-row

```ts
import { ReportHubRow } from "@vks-kit/ui/hr"
```

## When to use

- **ReportHubRow**: Use for one report in a reports hub: a 76 px row (icon tile, name, the headline number with its unit / sub line, a chip row, chevron) that opens the report. Lay them out with grid gap-3 md:grid-cols-2. For a settings-style list use ListGroup + ListRow instead; for a big KPI use StatCard.

## Example

```tsx
<div className="grid gap-3 md:grid-cols-2">
  <ReportHubRow icon={<CalendarDays />} title="ລາພັກ" value={12} unit="ຄົນ" sub="ເດືອນນີ້" chips={<Badge variant="warning">ລໍຖ້າ 3</Badge>} onClick={() => go("leave")} />
</div>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| icon / title / value / unit / sub / chips | ReactNode |  | Chips hide below 640 px (the number line stays). |
| onClick / href | () => void / string |  | Button by default, a link with href. |

## Notes

- Hover lifts 2 px (transform only, off with reduced motion).
- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v25_reports.js pReportsHub .rp-tile)

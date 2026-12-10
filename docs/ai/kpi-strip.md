# KPI strip

> Top-of-dashboard numbers for DESKTOP: 4 tiles in a row. On a phone use KpiHero (one hero card), because 4 tiles eat the first screen. Money uses ກີບ, never ₭.

- Group: Data display · New
- Source: `packages/ui/src/components/data-display.tsx`
- Live docs: #/docs/kpi-strip

```ts
import { KpiStrip } from "@vks-kit/ui"
```

## When to use

- **KpiStrip**: Use for a row of 2-6 headline numbers at the top of a dashboard. For one big metric with a trend line use StatCard instead; for a chart use @vks-kit/ui/charts instead. 0.9: variant="slim" = ONE line ≤ 48 px, no card (report pages): "label <b>n</b> suffix" cells; an item with filter is a 44 px button that filters the list below (active / onFilter, press again to clear); a sum without filter stays plain text. Phone: scrolls sideways.

## Example

```tsx
<KpiStrip items={[
  { label: "ສະແກນມື້ນີ້", value: "2,431", hint: "+12%", tone: "success", icon: <ScanLine />, spark: [12, 18, 15, 22, 34] },
  { label: "ຊ້າ", value: "18", hint: "-4 ຈາກມື້ວານ", tone: "warning", icon: <Clock /> },
  { label: "ເງິນເດືອນ", value: fmtKipShort(482000000), hint: "+3.2%", icon: <Wallet /> },
]} />
```

### 0.9: variant="slim" (numbers that filter)

Report pages (SSO, ໃບເຕືອນ): one slim line instead of tiles. Plain sums stay text; a number that leads to a list is a button that filters it (press again to clear). device: both.

```tsx
<KpiStrip variant="slim" label="ສະຫຼຸບ" active={filter} onFilter={setFilter} items={[
  { label: "", value: "24", suffix: "ຄົນ" },
  { label: "ຄ່າປັບລວມ", value: "1,200,000", suffix: "ກີບ" },
  { label: "ຄົນ ≥ 2 ໃບ", value: "3", tone: "danger", filter: "rep" },
]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| items | { label; value: ReactNode; hint?; tone?; icon?: ReactNode; trend?: "up" \| "down" \| "flat"; spark?: number[] }[] |  | hint starting with + or - gets an automatic up/down arrow pill. spark draws a faint trend line behind the tile. |
| variant | "tiles" \| "slim" | "tiles" | 0.9: slim = ONE line ≤ 48 px, no card: "label <b>value</b> suffix" cells; scrolls sideways on a phone. |
| items[].filter / items[].suffix | string / string |  | 0.9 slim: a cell with filter is a 44 px toggle button (aria-pressed); suffix = text after the number. |
| active / onFilter / label | string \| null / (f: string \| null) => void / string |  | 0.9 slim: the filter that is on; pressing it again gives null; accessible name of the strip. |

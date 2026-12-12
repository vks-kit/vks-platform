# Number ticker

> Counts smoothly to a new value. Jumps straight there on low-end phones.

- Group: Data display · New
- Source: `packages/ui/src/components/extras.tsx`
- Live docs: #/docs/number-ticker

```ts
import { NumberTicker } from "@vks-kit/ui"
```

## When to use

- **NumberTicker**: Counts from the previous value to the new one (KPIs, money). Uses rAF with an ease-out; lite phones / reduced motion jump straight there. format: e.g. (n) => n.toLocaleString("lo") + " ກີບ" 0.9.2: mode="pop" skips the in-between numbers: each changed digit rises into place from a soft blur, 40 ms apart, so the new value is readable at once (scan counts, headcounts).

## Example

```tsx
<NumberTicker value={income} format={(n) => Math.round(n).toLocaleString() + " ກີບ"} />
<NumberTicker mode="pop" value={scans} />   // 0.9.2: changed digits rise into place, no counting
```

### 0.9.2: mode="pop"

Skips the in-between numbers: each changed digit rises from a soft blur, 40 ms apart. Unchanged digits stay still.

```tsx
<NumberTicker mode="pop" value={scans} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| mode | "count" \| "pop" | "count" | count = rAF count-up; pop = per-digit rise (readable at once). |
| format / duration | (n) => string / number | toLocaleString / 900 | duration only for count. |

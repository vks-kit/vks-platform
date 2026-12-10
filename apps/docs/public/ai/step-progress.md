# Step progress

> Compact 'Step 2 of 4' bar for long phone forms where the full wizard header won't fit.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/wizard.tsx`
- Live docs: #/docs/step-progress

```ts
import { StepProgress } from "@vks-kit/ui"
```

## When to use

- **StepProgress**: Thin progress for long single-page forms or uploads: "Step 2 of 5" + filling bar. 0.9: gaps adds the ✓ ຄົບ / ຍັງວ່າງ N chip after the label.

## Example

```tsx
<StepProgress step={1} total={4} label="ລາຍງານເຫດການ" />
<StepProgress step={2} total={4} label="ທີ່ຢູ່" gaps={{ missing: 1, empty: 1 }} tried={tried} />   // 0.9: chip ຍັງວ່າງ 2 / ຂາດ 1
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| step / total / label | number / number / ReactNode |  |  |
| gaps / tried | { missing?; empty? } / boolean |  | 0.9: state chip after the label (see Wizard gaps). |

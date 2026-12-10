# Wizard

> Multi-step form with a step bar. Long forms on a phone should always be a wizard.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/wizard.tsx`
- Live docs: #/docs/wizard

```ts
import { Wizard, gapState, type StepGaps } from "@vks-kit/ui"
```

## When to use

- **Wizard**: Step dots + current step content + Back/Next. Controlled: you own "step". The connector fills as you advance, the current dot pops with a halo, done dots turn into a drawn tick, and the content slides in from the side you are moving towards.

## Example

```tsx
<Wizard steps={["ຂໍ້ມູນ", "ຮູບ", "ຢືນຢັນ"]} step={step} onStep={setStep} onFinish={submit}
  canNext={valid} finishLabel="ສົ່ງ" nextLabel="ຕໍ່ໄປ" backLabel="ກັບຄືນ">
  {step === 0 && <InfoStep />}
</Wizard>
```

### 0.9: section rail with ✓ ຄົບ / ຍັງວ່າງ N / ຂາດ N

HR hire / edit forms: each section says what is still empty. Before a save try everything empty is amber ຍັງວ່າງ; after one, missing required turns red ຂາດ. Press ບັນທຶກ on the last step to see it.

```tsx
<Wizard layout="rail" steps={["ຂໍ້ມູນສ່ວນຕົວ", "ທີ່ຢູ່", "ເອກະສານ"]} step={step} onStep={setStep}
  gaps={[{}, { missing: 1, empty: 1 }, { empty: 2 }]} tried={tried} onFinish={save} …>{…}</Wizard>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| steps | string[] |  |  |
| step / onStep | number / (i) => void |  | 0-based. |
| onFinish | () => void |  |  |
| canNext | boolean | true | Disable Next until the step is valid. |
| finishLabel / nextLabel / backLabel | string | "Done" / "Next" / "Back" |  |
| gaps / tried | ({ missing?; empty? } \| undefined)[] / boolean |  | 0.9: per step what is empty → chip ✓ ຄົບ / ຍັງວ່າງ N / ຂາດ N (red only after tried). gapState(g, tried) is the pure rule. |
| layout / railTitle | "dots" \| "rail" / string | "dots" / "ພາກສ່ວນ" | 0.9: rail = section rail on the left from md (number · name · chip, tap = go there, total + gold bar at the bottom); phone shows StepProgress with the chip. |

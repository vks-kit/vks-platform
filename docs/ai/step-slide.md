# StepSlide

> The Wizard's slide for step windows you build yourself: forward comes from the right, back from the left.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/wizard.tsx`
- Live docs: #/docs/step-slide

```ts
import { StepSlide } from "@vks-kit/ui"
```

## When to use

- **StepSlide**: Use around the content of a step, page or month that you change yourself (a hand-built step window): going forward slides it in from the right, going back from the left. For dots, Back and Next as well use Wizard instead.

## Example

```tsx
<StepSlide step={step}>{step === 0 ? <PickPerson /> : <LastDay />}</StepSlide>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| step | number |  | The page shown. A higher number slides forward, a lower one back. |

## Notes

- Wizard already uses it: do not wrap a Wizard in it.

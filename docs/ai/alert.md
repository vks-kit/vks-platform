# Alert

> Inline warning strip with a coloured left edge. Info, success, warning, danger.

- Group: Feedback · New
- Source: `packages/ui/src/components/alerts.tsx`
- Live docs: #/docs/alert

```ts
import { Alert } from "@vks-kit/ui"
```

## When to use

- **Alert**: Inline notice inside a page or form; variant="card" gives the glass card with a round tone badge, variant="box" a fully tinted box with a thin border (notes inside forms). Use a toast for things that pass, an Alert for things that stay.

## Example

```tsx
<Alert title="ຂໍ້ມູນ">ລະບົບຈະປິດປັບປຸງ 22:00.</Alert>
<Alert tone="success" title="ສົ່ງແລ້ວ">…</Alert>
<Alert tone="warning" title="ຊ້າ 6 ນາທີ" action={<Button size="sm" variant="outline">ເບິ່ງ</Button>}>…</Alert>
<Alert tone="danger" title="ພາດຈຸດກວດ" onClose={dismiss}>…</Alert>
```

### Card variant

Same tones, premium look: the colour lives in the round badge, the text stays neutral.

```tsx
<Alert variant="card" tone="success" title="ສົ່ງແລ້ວ">…</Alert>
<Alert variant="card" tone="danger" title="ພາດຈຸດກວດ" onClose={dismiss}>…</Alert>
```

### 0.9: box variant (notes inside a form)

The whole note is tinted and has a thin border on all four sides; text stays in the foreground colour so it reads at 4.5:1+. Title is optional.

```tsx
<Alert variant="box" tone="warning" title="ມື້ສຸດທ້າຍບໍ່ແມ່ນວັນທີ 15 / 30">ອາດເປັນອອກຜິດລະບຽບ.</Alert>
<Alert variant="box" tone="success">ເອກະສານຄົບ 3 / 3.</Alert>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| tone | "info" \| "success" \| "warning" \| "danger" | "info" |  |
| title | string |  |  |
| action | ReactNode |  | A button on the right. |
| onClose | () => void |  | Shows the shared CloseButton (44 px, label ປິດ). |
| variant | "bar" \| "card" \| "box" | "bar" | card = glass card, gold top hairline, round tone badge (matches toast / IOSAlert). box (0.9) = whole note tinted + thin border on all sides, for notes inside a form. |
| icon | ReactNode |  | Replace the tone icon. |

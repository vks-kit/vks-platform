# Squircle & concentric corners

> Buttons, cards, fields and menus get squircle corners where the browser supports corner-shape (Chrome/Android); others keep the plain radius. Inside a padded box use inner radius = outer − padding.

- Group: Data display · New
- Source: `packages/ui/src/styles/animations.css`
- Live docs: #/docs/corners

```ts
import { Card, Button } from "@vks-kit/ui"   // .vks-squircle · .vks-inner-r
```

## When to use

- **Card**: Use for a bordered surface that groups related content. For a number with a label use StatCard or KpiStrip instead; for a tappable settings row use ListGroup/ListRow instead.
- **Button**: Use for any clickable action (44 px tall, loading spinner built in). variant="action" for scan/save/done, "destructive" for delete. For a button that stays pressed use Toggle instead; for an icon-only row action use size="icon"; for a floating main action on phones use Fab instead.

## Example

```tsx
<div className="vks-squircle rounded-[20px] p-3" style={{ "--r": "20px", "--p": "12px" }}>
  …
  <Button className="vks-inner-r">ເບິ່ງລາຍລະອຽດ</Button>   {/* 20 − 12 = 8 px */}
</div>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| .vks-squircle | class |  | corner-shape: squircle inside @supports. Already on Button, Card, fields and menus/selects/popovers. |
| .vks-inner-r | class |  | border-radius = var(--r) − var(--p) (min 4 px). Set --r and --p on the parent. |

## Notes

- Same radius inside and out pinches the gap at the corners; that is the one thing to avoid.

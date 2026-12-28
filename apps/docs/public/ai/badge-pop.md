# Calmer badge entrance

> Count badges (nav, sidebar) and the toast icon used to grow from nothing and overshoot to 125%. They now fade in from 60% in 240 ms with no bounce, as the motion rules ask.

- Group: Feedback · New
- Source: `packages/ui/src/styles/animations.css`
- Live docs: #/docs/badge-pop

```ts
import { BottomNav, Sidebar } from "@vks-kit/ui"
```

## When to use

- **BottomNav**: Frosted tab bar. Rises in on first paint; the active icon sits on a pill that springs across; the icon bounces when tapped. 0.9.3: hideOnScroll.
- **Sidebar**: Dark rail. A soft pill with a gold edge springs between items, the active icon glows, items stagger in, the logo spins in once. Collapsible to a 72 px icon rail: labels fade and slide out, badges shrink to a gold dot and every item gets a tooltip.

## Example

```tsx
@keyframes vks-badge-pop { from { transform: scale(.6); opacity: 0 } to { transform: none; opacity: 1 } }
```

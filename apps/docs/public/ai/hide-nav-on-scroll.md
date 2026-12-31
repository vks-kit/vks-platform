# BottomNav hideOnScroll

> On a phone the bottom bar steps aside while you scroll down a long list (more rows on screen) and comes back on any scroll up. AppShell hideNavOnScroll turns it on for the app.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/shell.tsx`
- Live docs: #/docs/hide-nav-on-scroll

```ts
import { AppShell, BottomNav } from "@vks-kit/ui"
```

## When to use

- **AppShell**: One breakpoint, whole system pivots on it: 768 px (rule from vks-kit RESPONSIVE.md). Desktop = sidebar rail (collapsible, remembered). Mobile = bottom nav, max 5 items, the rest under "More"; phoneHeader={false} drops the top bar on a phone (when it would only repeat the nav); phoneProfile makes the profile page a bottom tab. Pages slide in the direction you moved in the nav and a thin gold bar sweeps across the top. Every page sits in a PageBoundary: a crash or a page file that will not load shows "reload", never a white screen. 0.6: desktopHeader={false} drops the top bar on desktop too; profile={{ id, name, sub }} builds the sidebar user button. New apps: tabBar swaps the phone's bottom nav for the floating TabBar (search, main action, live, shrink, More).
- **BottomNav**: Frosted tab bar. Rises in on first paint; the active icon sits on a pill that springs across; the icon bounces when tapped. 0.9.3: hideOnScroll.

## Example

```tsx
<AppShell hideNavOnScroll … />
<BottomNav hideOnScroll items={items} active={tab} onNavigate={setTab} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| hideOnScroll / hideNavOnScroll | boolean | false | Opt-in. |

## Notes

- Never hides on short pages (less than 160 px to scroll), at the top, while a sheet or dialog locks the page, or after you change page.
- Moves with the CSS translate property (transform family), 240 ms.

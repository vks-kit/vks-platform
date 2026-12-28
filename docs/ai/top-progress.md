# TopProgress

> A thin gold bar along the very top while data loads: it runs to 70% fast, creeps, then finishes when the data lands. A 3 s server call feels shorter than a spinner in the middle. Loads under 150 ms show nothing.

- Group: Feedback · New
- Source: `packages/ui/src/components/feedback.tsx`
- Live docs: #/docs/top-progress

```ts
import { TopProgress } from "@vks-kit/ui"
```

## When to use

- **TopProgress**: Use for a thin gold bar at the very top of the page while data loads: it runs to 70% fast, creeps, and finishes when active turns false, so a 3 s server call feels shorter. Loads under `delay` ms show nothing. AppShell loading={…} renders it for you. For a blocking wait use ProgressHUD instead; for a known percent use Progress instead; for the list itself use Skeleton (or cached rows) instead.

## Example

```tsx
<TopProgress active={loading} />

// or let the shell draw it
<AppShell loading={loading} … />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| active | boolean |  | true while the request runs. |
| delay | number | 150 | ms before the bar appears; fast answers never flash it. |
| label | string | "ກຳລັງໂຫລດ" | Accessible name of the progressbar. |
| AppShell loading | boolean |  | Renders TopProgress for the whole app. |

## Notes

- Use with cached rows / skeletons, not instead of them: the bar says 'still working', the page still shows something.
- Transform + opacity only. The slow creep is progress meaning (like a progress bar), not decoration. Reduced motion: it jumps.

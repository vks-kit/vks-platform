# Anchors clear the sticky header

> Anything with an id gets scroll-margin-top, so jumping to a section (On this page, report section links, scroll to the first error) stops below a sticky header instead of under it.

- Group: Foundations · New
- Source: `packages/ui/src/styles/theme.css`
- Live docs: #/docs/anchor-offset

```ts
import "@vks-kit/ui/theme.css"
```

## Example

```tsx
[id] { scroll-margin-top: var(--vks-anchor-offset, 5rem); }
/* an app with a taller header */
:root { --vks-anchor-offset: 7rem; }
```

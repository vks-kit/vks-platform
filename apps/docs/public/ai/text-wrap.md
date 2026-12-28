# Text wrap

> theme.css now gives headings text-wrap: balance and paragraphs text-wrap: pretty, so a heading or short note does not end with one word alone on a line. Lao keeps breaking at word edges; line height stays ≥ 1.5.

- Group: Foundations · New
- Source: `packages/ui/src/styles/theme.css`
- Live docs: #/docs/text-wrap

```ts
import "@vks-kit/ui/theme.css"
```

## Example

```tsx
h1, h2, h3, h4, h5, h6 { text-wrap: balance; }
p, li, dd, figcaption, blockquote { text-wrap: pretty; }
```

## Notes

- Browsers without support simply wrap as before.

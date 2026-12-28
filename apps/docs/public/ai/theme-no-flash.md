# Dark mode without the white flash

> themeScript() returns a tiny script for the top of index.html that applies the saved theme before anything draws, so a night-shift guard in dark mode never sees a white flash on open or reload. ThemeProvider now also switches before paint.

- Group: Foundations · New
- Source: `packages/ui/src/lib/theme.tsx`
- Live docs: #/docs/theme-no-flash

```ts
import { ThemeProvider, themeScript } from "@vks-kit/ui"
```

## Example

```tsx
<!-- index.html, first thing in <head> (output of themeScript()) -->
<script>(function(){try{var t=localStorage.getItem("vks-theme");if(t!=="light"&&t!=="dark")t="light";if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})()</script>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| themeScript(defaultTheme?) | "light" \| "dark" | "light" | Same default as your ThemeProvider. |

## Notes

- Uses the same storage key as ThemeProvider (vks-theme).
- If your site sends a Content-Security-Policy, allow this one inline script (its sha256 hash, or 'unsafe-inline' for scripts).

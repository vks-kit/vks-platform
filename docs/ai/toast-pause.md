# Toast countdown pauses in the background

> Sonner already stops a toast's timer while the app is hidden (another tab, WhatsApp). The kit's thin countdown line now pauses with it, so a guard who comes back sees the message and a line that still matches.

- Group: Feedback · New
- Source: `packages/ui/src/components/toaster.tsx`
- Live docs: #/docs/toast-pause

```ts
import { Toaster, toast } from "@vks-kit/ui"
```

## When to use

- **Toaster**: Use once at the app root so toast() messages can appear (follows the theme). Then call toast.success / toast.error / toast.promise anywhere. For an inline persistent message use Alert instead; for an iOS push-style banner use Banner instead.

## Example

```tsx
<Toaster />   // nothing to change in apps
```

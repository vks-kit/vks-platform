# AvatarGroup name tags

> AvatarGroup tags: hover (mouse), focus or tap (phone) an avatar and it lifts while a small tilted name tag springs up, with an optional post. A supervisor sees who is on shift without opening it.

- Group: Data display · New
- Source: `packages/ui/src/components/data-display.tsx`
- Live docs: #/docs/avatar-tags

```ts
import { AvatarGroup } from "@vks-kit/ui"
```

## When to use

- **AvatarGroup**: Overlapping stack. Shows max, then a "+N" chip. Fans out on hover (desktop).

## Example

```tsx
<AvatarGroup tags people={[{ name: "ສົມຊາຍ", sub: "ປະຕູໜ້າ" }, { name: "ນ້ອຍ", sub: "ລານຈອດ" }]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| tags | boolean | false | Name tags on hover, focus or tap. |
| people[].sub | string |  | Second part of the tag. |

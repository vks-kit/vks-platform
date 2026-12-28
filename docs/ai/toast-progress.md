# toast.progress

> One toast that shows how far a batch has got ("3 / 8" and a thin gold bar), updated in place by calling again with the same id, and that turns into the success toast (with its buzz) when done reaches total. On slow 3G a guard can see the upload is moving instead of sending again.

- Group: Feedback · New
- Source: `packages/ui/src/components/toaster.tsx`
- Live docs: #/docs/toast-progress

```ts
import { toast } from "@vks-kit/ui"
```

## Example

```tsx
toast.progress("ສົ່ງຮູບລາດຕະເວນ", { id: batchId, done: 3, total: 8, doneTitle: "ສົ່ງຮູບຄົບແລ້ວ" })
// with useEarlyUpload
const up = useEarlyUpload(send)
React.useEffect(() => { toast.progress("ສົ່ງຮູບ", { id: "photos", done: up.items.filter((u) => u.status === "done").length, total: up.items.length }) }, [up.items])
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| id | string \| number |  | Same on every call. |
| done / total | number |  | Leave total out while unknown: the toast just spins. |
| doneTitle | ReactNode |  | Title at the end. |
| description | ReactNode |  | Extra line above the bar. |

# Timeline

> What happened on a shift, newest first.

- Group: Data display · New
- Source: `packages/ui/src/components/data-display.tsx`
- Live docs: #/docs/timeline

```ts
import { Timeline } from "@vks-kit/ui"
```

## When to use

- **Timeline**: Use for a vertical history of events (patrol log, status changes) and for an audit trail: add actor and changes (from diffFields) to show who changed which field from what to what. For a table of records use DataTable instead; for a live feed with read/unread use NotificationList instead.

## Example

```tsx
<Timeline items={[
  { id: "1", time: "08:12", title: "ສະແກນປະຕູໜ້າ", tone: "success" },
  { id: "2", time: "08:41", title: "ຊ້າ 6 ນາທີ", detail: "ບ່ອນຈອດລົດ", tone: "warning" },
]} />
```

### Audit trail (who, what, when, diff)

Same Timeline with actor and changes. diffFields skips fields that did not change; pass ignore for noise such as updatedAt.

```tsx
import { Timeline, diffFields } from "@vks-kit/ui"

<Timeline items={log.map((e) => ({
  id: e.id, time: e.at, actor: e.by, title: e.action,
  changes: diffFields(e.before, e.after, { labels: { shift: "ກະ", site: "ສະຖານທີ່" }, ignore: ["updatedAt"] }),
}))} />
```

### 0.9: icons + month heads (profile ປະຫວັດ)

Each event gets an icon circle in its tone; group puts a month head above the first event of each month.

```tsx
<Timeline items={[
  { id: "2", group: "ທັນວາ 2026", time: "08/12/2026", title: "ຍ້າຍຈຸດ", icon: <ArrowRightLeft />, tone: "primary" },
  { id: "1", group: "ສິງຫາ 2026", time: "15/08/2026", title: "ເລີ່ມວຽກ", icon: <BriefcaseBusiness /> },
]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| items | { id; time; title; detail?; tone?: "success" \| "warning" \| "danger" \| "neutral"; actor?; changes? }[] |  |  |
| items[].actor | string |  | Audit trail: who did it. Shown after the time. |
| items[].changes | { field; label; from; to }[] |  | Audit trail: changed fields, old value struck through, then the new one. Build it with diffFields(before, after, { labels, ignore }). |
| items[].icon | ReactNode |  | 0.9: a 28 px tinted circle with the icon instead of the dot (tint = tone; tone "primary" added). |
| items[].group | string |  | 0.9: group head (month) shown where the value changes. Keep items sorted. |

## Notes

- Audit rows are read-only. Never let the user edit history in place.

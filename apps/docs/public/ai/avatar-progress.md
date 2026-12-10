# Avatar & progress

> Initials avatar (works with Lao names) and a labelled progress bar.

- Group: Data display · Stable
- Source: `packages/ui/src/components/data-display.tsx`
- Live docs: #/docs/avatar-progress

```ts
import { Avatar, AvatarGroup, UserChip, Progress, ProgressRing } from "@vks-kit/ui"
```

## When to use

- **Avatar**: Photo with a soft fade-in; falls back to initials on a colour picked from the name (same person = same colour). ring = gold conic ring (supervisor / on duty). status = presence dot; "online" pulses unless the phone is in lite mode.
- **AvatarGroup**: Overlapping stack. Shows max, then a "+N" chip. Fans out on hover (desktop).
- **UserChip**: Profile row: avatar + name + sub line. Common in lists, headers, sidebars. 0.9: variant="card" = the chosen-person card at the top of a person form: bordered card, name 16 px bold, meta line (code · site), a status chip and a ປ່ຽນ button (onChange) that goes back to the picker.
- **Progress**: Use for a linear percent bar (upload, form completion). For a circular gauge use ProgressRing instead; for numbered steps use StepProgress instead; for an indeterminate wait use Spinner instead.
- **ProgressRing**: Circular progress (patrol completion, shift time). Arc eases with the iOS curve.

## Example

```tsx
<Avatar name="ສົມຊາຍ ແກ້ວ" />
<Avatar name="Bounmy K" size={32} src={photoUrl} />
<Progress value={12} max={20} label="ຈຸດກວດ 12 / 20" />
```

### Avatar group & user chip

Group stacks faces and shows +N after max. UserChip is avatar + name + sub line for lists and sidebars.

```tsx
<AvatarGroup people={staff} max={4} />
<UserChip name="ສົມຊາຍ ແກ້ວ" sub="ຫົວໜ້າກະ · ປະຕູໜ້າ" status="online" />
```

### Progress ring

Circular gauge for a single score. tone: success | warning | danger | gold.

```tsx
<ProgressRing value={86} label="86%" />
<ProgressRing value={42} tone="warning" size={80} label="42%" />
```

### 0.9: UserChip variant="card" (chosen person)

Top of every person form: who the form is about. meta = code · site, chip = status Badge, onChange shows ປ່ຽນ (back to the picker), danger = red edge.

```tsx
<UserChip variant="card" name={p.name} meta={<><b>{p.code}</b> · {p.site}</>} chip={<Badge variant="success">ເຮັດວຽກ</Badge>}
  onChange={reopenPicker} changeLabel="ປ່ຽນຄົນ" />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| name | string |  | Avatar: initials come from it. |
| size | number | 40 | px |
| value / max / label | number / number / string | — / 100 / — | Progress. |
| UserChip: variant / meta / chip / onChange / changeLabel / danger | "row" \| "card" / ReactNode / ReactNode / () => void / ReactNode / boolean | "row" / — / — / — / "ປ່ຽນ" / false | 0.9 card: the chosen-person card. |

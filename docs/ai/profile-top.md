# ProfileTop (HR)

> Top of an employee profile: the photo card (main photo 4:5 + thumbnails, Lightbox) with name (nickname), copyable code, ONE chip row, start / tenure line and the ⋯ slot, the contact lines (phone + WhatsApp via ContactActions, emergency, lodging; numbers copy on tap), and the current-seat card (ticket over a map).

- Group: Heavy (lazy) · New
- Source: `packages/ui/src/heavy/hr.tsx`
- Live docs: #/docs/profile-top

```ts
import { ProfileTop, type ProfileContact } from "@vks-kit/ui/hr"
```

## When to use

- **ProfileTop**: Use for the top of an employee profile: a photo card (main photo + thumbnails, Lightbox) with name, copyable code, one chip row, start / tenure line, the ⋯ menu slot and the contact lines (phone + WhatsApp, emergency, lodging), plus the current-seat card (a SeatTicket over a MapView). For a generic person page use ProfileView instead.

## Example

```tsx
<ProfileTop name={p.name} nickname={p.nick} code={p.code} photos={photos}
  chips={<><Badge>ຍາມປະຈຳ</Badge><Badge variant="success">ເຮັດວຽກ</Badge></>}
  meta={[{ label: "ເລີ່ມວຽກ", value: "01/03/2025" }, { label: "ອາຍຸງານ", value: "1 ປີ 9 ເດືອນ" }]}
  more={<PersonMenu />}
  contacts={[{ kind: "phone", label: "ເບີ " + p.first, phone: p.tel }, { kind: "emergency", label: "ສຸກເສີນ · ນາງ ແສງ (ແມ່)", phone: [p.em1, p.em2] }, { kind: "home", label: "ທີ່ພັກ", value: "ຫໍພັກ VKS" }]}
  seat={<><MapView pins={pins} height="100%" /><SeatTicket floating … /></>} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| name / nickname / code / photos / chips / meta / more | … |  | Identity block; code copies on tap (toast); more = the only action (⋯ menu). |
| contacts | ProfileContact[] |  | { kind: phone \| emergency \| home, label, value?, phone?: string \| string[] } — phone kind adds the WhatsApp button (mobiles only). |
| seat / seatTitle | ReactNode / ReactNode | — / "ຈຸດຍາມ ແລະ ແຜນທີ່" | Second card (side by side from xl, stacked below); omit for office staff. |

## Notes

- Needs the TooltipProvider the kit apps already mount (ContactActions uses tooltips).
- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v50_person.js peTop / peHero / peContacts / peSite)

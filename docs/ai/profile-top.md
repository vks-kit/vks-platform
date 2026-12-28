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

### 0.9.3: photo controls (onPhoto / onPhotos)

HR can change photos on the card itself: the camera changes the photo shown, an empty slot says ໃສ່ຮູບ…, the switch on the photo picks the slot, ⊕ fills the first empty one. On a touch screen the buttons stay visible; with a mouse they show on hover / focus.

```tsx
<ProfileTop name={p.name} code={p.code}
  photos={[{ src: uniform?.src, caption: "ຊຸດ VKS" }, { src: plain?.src, caption: "ເສື້ອທຳມະດາ" }]}
  onPhoto={(i) => openUpload(i === 0 ? 1 : 2)} onPhotos={openPhotoManager} … />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| name / nickname / code / photos / chips / meta / more | … |  | Identity block; code copies on tap (toast); more = the only action (⋯ menu). |
| photos[].src | string \| null |  | 0.9.3: optional — an entry without src is an empty slot (shown only with onPhoto). caption = the slot name (ຊຸດ VKS · ເສື້ອທຳມະດາ). |
| onPhoto | (index: number) => void |  | 0.9.3: photo controls: camera on the photo (change the one shown), empty slot = initials + ໃສ່ຮູບ…, slot switch on the photo, n/N + ⊕ (first empty slot). Open your upload for that slot. |
| onPhotos | () => void |  | 0.9.3: ⤢ / tap on a photo opens your photo manager instead of the Lightbox. |
| contacts | ProfileContact[] |  | { kind: phone \| emergency \| home, label, value?, phone?: string \| string[] } — phone kind adds the WhatsApp button (mobiles only). |
| seat / seatTitle | ReactNode / ReactNode | — / "ຈຸດຍາມ ແລະ ແຜນທີ່" | Second card (side by side from xl, stacked below); omit for office staff. |

## Notes

- Needs the TooltipProvider the kit apps already mount (ContactActions uses tooltips).
- Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences. (hr_v50_person.js peTop / peHero / peContacts / peSite)

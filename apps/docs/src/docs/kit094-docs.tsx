/** 0.9 (K4): docs entries for @vks-kit/ui/hr (D1–D7). Demos live in kit094-hr.tsx and load lazily, like the other heavy pages. */
import * as React from "react"
import type { Doc } from "./types"

type K = "SeatPickerDemo" | "CoverageCalendarDemo" | "MatchCardDemo" | "IdDocsDemo" | "SeatTicketDemo" | "ProfileTopDemo" | "ReportHubDemo"
const L = (k: K, props?: Record<string, unknown>): React.FC => React.lazy(() => import("./kit094-hr").then((m) => {
  const C = m[k] as React.FC<Record<string, unknown>>
  return { default: () => <C {...props} /> }
}))
const FILE = "packages/ui/src/heavy/hr.tsx"
const MOCK = "Ported from the working HR mockup (mockup-v2); see PROGRESS_K4 for the differences."

export const kit094Docs: Doc[] = [
  {
    slug: "seat-picker", name: "SeatPicker (HR)", group: "Heavy (lazy)", badge: "New",
    desc: "Where a guard works: ① site (sorted: with room → leaving soon → full) ② shift buttons (day / night, free / total, a rule hook such as the 2-shift rule blocks a shift with its reason) ③ post cards with seat circles: leaver = orange ring + 'ອີກ N ມື້', empty = dashed +, the person being placed = gold circle. Picking a leaver's seat sets value.from.",
    file: FILE, importLine: 'import { SeatPicker, twoShiftRule, seatCount, postState, rankSites, bestShift, shiftOverlapMin, shiftRestMin, isNightShift, type Seat, type SeatPost, type SeatShift, type SeatSite, type SeatValue } from "@vks-kit/ui/hr"',
    demo: L("SeatPickerDemo"),
    code: `const [v, setV] = useState<SeatValue>({})
<SeatPicker sites={sites} shifts={shifts} posts={posts} value={v} onChange={setV}
  who={{ name: person.name }}                       // gold circle in the chosen post
  rule={twoShiftRule(heldShifts)}                   // ເພີ່ມກະທີ 2: overlap / < 11 h rest = blocked + reason
  aside={<Summary value={v} />} />                  // right column ≥ md, under the posts on a phone
// v = { site, shift, seat, from? }  (from = the day a leaver's seat frees)`,
    examples: [{ id: "second", title: "ເພີ່ມກະທີ 2: the 2-shift rule", note: "The person already works 06:00–14:00: shifts that overlap or leave under 11 h of rest are disabled and say why.", demo: L("SeatPickerDemo", { second: true }), code: "rule={twoShiftRule([{ starts: \"06:00\", ends: \"14:00\" }], 11)}" }],
    props: [
      { name: "sites / shifts / posts", type: "SeatSite[] / SeatShift[] / SeatPost[]", desc: "Site {id, name, code}; shift {id, siteId, starts, ends}; post {id, shiftId, label, kind gate|door|car|guard, seats}." },
      { name: "posts[].seats", type: "Seat[]", desc: "{ id, state: free | taken | planned, person?: {id, name, code, src}, soon?: { from, why } } — taken + soon = a leaver (the seat frees from soon.from)." },
      { name: "value / onChange", type: "SeatValue", desc: "{ site, shift, seat, from }. Picking a site opens its best shift (bestShift)." },
      { name: "rule", type: "(shift) => string | null", desc: "Hook: return a reason to block a shift. twoShiftRule(held, minRestHours = 11) is the HR rule." },
      { name: "who / aside / today", type: "{name, src} / ReactNode / ISO", desc: "Person being placed; summary column; the day 'ອີກ N ມື້' counts from." },
    ],
    notes: ["More than 4 posts: filter chips ຕ້ອງການຍາມ N · ທັງໝົດ N and a folded 'ເຕັມ N ບ່ອນ' line.", "A whole shift full: a panel with the 3 roomiest other sites.", "Post cards are buttons (aria-pressed); a full post is aria-disabled. Every target ≥ 44 px.", MOCK + " (hr_v36_place.js pkSiteBox / pkShifts / pkPost)"],
  },
  {
    slug: "coverage-calendar", name: "CoverageCalendar (HR)", group: "Heavy (lazy)", badge: "New",
    desc: "Month grid of daily counts (seats without a guard): the number per day with ± against the day before (up = red, down = green), a moon count for night seats, a gold dot on days with a change, past days muted. A day opens a popup (Dialog 768, sheet on a phone).",
    file: FILE, importLine: 'import { CoverageCalendar, coverageDelta, type CoverageDay } from "@vks-kit/ui/hr"',
    demo: L("CoverageCalendarDemo"),
    code: `<CoverageCalendar month={month} onMonthChange={setMonth} minMonth={thisMonth} maxMonth={in2Months}
  days={{ "2026-12-11": { count: 6, night: 2, changed: true }, … }}
  renderDay={(d) => <DayDetail date={d} />} />`,
    props: [
      { name: "month / onMonthChange / minMonth / maxMonth", type: '"YYYY-MM"', desc: "Header with ‹ › and ມື້ນີ້ (44 px buttons); omit onMonthChange for a fixed month." },
      { name: "days", type: "Record<ISO, { count; night?; changed? }>", desc: "Days without data (or before today) are muted and not pressable." },
      { name: "renderDay / onDay / dayTitle", type: "(iso) => ReactNode / (iso) => void / (iso) => ReactNode", desc: "Popup body (no popup without it); press callback; popup title (default 'ວັນທີ dd/mm · weekday')." },
      { name: "unit / goodWhen / today", type: 'string / "down" | "up" / ISO', def: '"ບ່ອນ" / "down"', desc: "Word after the number; which direction is good (colour of the ± chip)." },
    ],
    notes: ["Phone: 68 px cells show the day and the number only (month name, unit and ± hide below md; the ± stays in aria-label).", MOCK + " (hr_v39_place.js plCalHtml / plDay)"],
  },
  {
    slug: "same-person-match", name: "SamePersonMatchCard (HR)", group: "Heavy (lazy)", badge: "New",
    desc: "When a new form may be someone already in the system: photo, name, code, status lines, a level chip (ແນ່ນອນ · ເບີດຽວກັນ / ອາດແມ່ນຄົນດຽວກັນ / ຊື່ດຽວກັນ), 'ກົງ: ຊື່ + ວັນເກີດ', an optional side-by-side of the fields (equal = ✓) and the two answers.",
    file: FILE, importLine: 'import { SamePersonMatchCard, sameValue, type MatchLevel, type MatchField } from "@vks-kit/ui/hr"',
    demo: L("MatchCardDemo"),
    code: `<SamePersonMatchCard level="likely" title="ຊື່ນີ້ກົງກັບພະນັກງານເກົ່າ" name={p.name} code={p.code} photo={p.photo}
  lines={["ອອກແລ້ວ 03/11/2026", "ບ່ອນສຸດທ້າຍ: …"]} why={["ຊື່", "ວັນເກີດ"]}
  fields={[{ label: "ເບີໂທ", mine: form.tel, theirs: p.tel }]}
  onSame={reopen} sameLabel="ແມ່ນຄົນນີ້ → ສະໝັກຄືນ" onDifferent={askReason} decided={answer} />`,
    props: [
      { name: "level", type: '"phone" | "likely" | "name"', desc: "phone = red card (exact number); likely = amber; name = amber with an info chip." },
      { name: "title / name / code / photo / lines / why / chips", type: "…", desc: "Header line, the record, status lines, what matched, extra chips (e.g. ສິດຮັບກັບຄືນ)." },
      { name: "fields / mineLabel / theirsLabel", type: "MatchField[] / string", def: '— / "ຟອມນີ້" / "ໃນລະບົບ"', desc: "Compare rows; equal values (sameValue: Lao-normalised, spaces ignored) get a green ✓." },
      { name: "onSame / onDifferent / sameLabel / differentLabel / decided / danger", type: "…", desc: "The answers; decided = 'same' | 'different' shows the green ກວດແລ້ວ state instead." },
    ],
    notes: [MOCK + " (hr_v8_old.js oxMatchCard, hr_v55_u37.js ickSavedCard)"],
  },
  {
    slug: "id-doc-slots", name: "IdDocSlots (HR)", group: "Heavy (lazy)", badge: "New",
    desc: "The identity documents of a person: 3 fixed slots (ບັດປະຈຳໂຕ · ໜັງສືຜ່ານແດນ · ສຳມະໂນຄົວ). Each: add / replace (Dropzone + ເລກທີ + ວັນໝົດອາຍຸ, checked), view (Lightbox), remove (ConfirmDialog with the safe button focused, then an undo toast). Status chip ໃຊ້ໄດ້ / ໃກ້ໝົດອາຍຸ (≤ 30 days) / ໝົດອາຍຸ.",
    file: FILE, importLine: 'import { IdDocSlots, ID_DOC_TYPES, idDocStatus, idDocValidCount, type IdDoc, type IdDocType, type IdDocValue } from "@vks-kit/ui/hr"',
    demo: L("IdDocsDemo"),
    code: `const [docs, setDocs] = useState<IdDocValue>({ "1": { no: "01-123456", expires: "2027-01-01", src } })
<IdDocSlots value={docs} owner="ສົມພອນ" onChange={(type, doc) => setDocs((d) => ({ ...d, [type]: doc }))} />
// valid = idDocValidCount(docs) > 0   → any ONE valid document is enough`,
    examples: [{ id: "ro", title: "Profile (read only)", note: "readOnly: ເບິ່ງ only, plus one ແກ້ໄຂ in the head (onEdit).", demo: L("IdDocsDemo", { readOnly: true }), code: "<IdDocSlots value={docs} readOnly onEdit={openEditDialog} />" }],
    props: [
      { name: "value / onChange", type: "IdDocValue / (type, doc | null) => void", desc: "{ [type]: { no, expires, src?, pdf?, fileName? } | null }. A new image file gives an object URL in src; upload it in onChange." },
      { name: "types", type: "IdDocType[]", def: "ID_DOC_TYPES", desc: "{ type, name, placeholder, hasExpiry } in slot order (ສຳມະໂນຄົວ has no expiry)." },
      { name: "readOnly / onEdit / owner / header / today", type: "…", desc: "View-only mode with a ແກ້ໄຂ button; name in the delete question; block head with the ✓ ມີແລ້ວ N chip." },
    ],
    notes: ["Removing the last valid document says 'ຫຼັງລຶບຈະບໍ່ມີເອກະສານທີ່ໃຊ້ໄດ້' inside the confirm.", MOCK + " (hr_v46_iddoc.js iddBlock / iddSlot / iddKeep / iddDel)"],
  },
  {
    slug: "seat-ticket", name: "SeatTicket (HR)", group: "Heavy (lazy)", badge: "New",
    desc: "The seat 'ticket' next to a map: a move (ຈາກ → ໄປ with km + minutes, the new place in gold) or where a guard works now (one end, shift rows with sun / moon), a tear line and a stub of 2–3 cells (hours / day, rest between shifts, dates). floating = glass card over a map.",
    file: FILE, importLine: 'import { SeatTicket, ticketHours, kmBetween, shiftHours, type TicketEnd, type TicketShift, type TicketCell } from "@vks-kit/ui/hr"',
    demo: L("SeatTicketDemo"),
    code: `<SeatTicket from={{ label: "ຈາກ", title: old.site, sub: "ປະຕູໜ້າ · 06:00–18:00" }}
  to={{ label: "ໄປ", title: next.site, sub: "ໂຖງ · 07:00–19:00", accent: true }}
  mid={{ value: km.toFixed(1) + " km", sub: "~6 ນາທີ" }}
  stub={[{ label: "ຍ້າຍ", value: "15/12" }, { label: "ບັນທຶກ", value: "11/12" }]} />
<MapView pins={[oldPin, newPin]} />          // from @vks-kit/ui/map`,
    props: [
      { name: "from / to / mid / chip", type: "TicketEnd / TicketEnd / {value, sub} / ReactNode", desc: "TicketEnd = { label, title, sub, accent (gold), muted (placeholder) }. Without from: one end + chip ('2 ກະ')." },
      { name: "shifts / stub", type: "TicketShift[] / TicketCell[]", desc: "Shift rows {starts, ends, title, sub}; stub cells {label, value, tone ok|warn|bad}. ticketHours(shifts) gives hours and the shortest rest." },
      { name: "floating", type: "boolean", desc: "Glass card for the top-left of a map (the profile seat card)." },
    ],
    notes: ["The map is MapView (@vks-kit/ui/map); the ticket does not import Leaflet, so @vks-kit/ui/hr stays light.", MOCK + " (hr_v49_preview.js pvTicket, hr_v50_person.js peTicket)"],
  },
  {
    slug: "profile-top", name: "ProfileTop (HR)", group: "Heavy (lazy)", badge: "New",
    desc: "Top of an employee profile: the photo card (main photo 4:5 + thumbnails, Lightbox) with name (nickname), copyable code, ONE chip row, start / tenure line and the ⋯ slot, the contact lines (phone + WhatsApp via ContactActions, emergency, lodging; numbers copy on tap), and the current-seat card (ticket over a map).",
    file: FILE, importLine: 'import { ProfileTop, type ProfileContact } from "@vks-kit/ui/hr"',
    demo: L("ProfileTopDemo"), bleed: false,
    examples: [{ id: "edit", title: "0.9.3: photo controls (onPhoto / onPhotos)", note: "HR can change photos on the card itself: the camera changes the photo shown, an empty slot says ໃສ່ຮູບ…, the switch on the photo picks the slot, ⊕ fills the first empty one. On a touch screen the buttons stay visible; with a mouse they show on hover / focus.", demo: L("ProfileTopDemo", { edit: true }),
      code: `<ProfileTop name={p.name} code={p.code}\n  photos={[{ src: uniform?.src, caption: "ຊຸດ VKS" }, { src: plain?.src, caption: "ເສື້ອທຳມະດາ" }]}\n  onPhoto={(i) => openUpload(i === 0 ? 1 : 2)} onPhotos={openPhotoManager} … />` }],
    code: `<ProfileTop name={p.name} nickname={p.nick} code={p.code} photos={photos}
  chips={<><Badge>ຍາມປະຈຳ</Badge><Badge variant="success">ເຮັດວຽກ</Badge></>}
  meta={[{ label: "ເລີ່ມວຽກ", value: "01/03/2025" }, { label: "ອາຍຸງານ", value: "1 ປີ 9 ເດືອນ" }]}
  more={<PersonMenu />}
  contacts={[{ kind: "phone", label: "ເບີ " + p.first, phone: p.tel }, { kind: "emergency", label: "ສຸກເສີນ · ນາງ ແສງ (ແມ່)", phone: [p.em1, p.em2] }, { kind: "home", label: "ທີ່ພັກ", value: "ຫໍພັກ VKS" }]}
  seat={<><MapView pins={pins} height="100%" /><SeatTicket floating … /></>} />`,
    props: [
      { name: "name / nickname / code / photos / chips / meta / more", type: "…", desc: "Identity block; code copies on tap (toast); more = the only action (⋯ menu)." },
      { name: "photos[].src", type: "string | null", desc: "0.9.3: optional — an entry without src is an empty slot (shown only with onPhoto). caption = the slot name (ຊຸດ VKS · ເສື້ອທຳມະດາ)." },
      { name: "onPhoto", type: "(index: number) => void", desc: "0.9.3: photo controls: camera on the photo (change the one shown), empty slot = initials + ໃສ່ຮູບ…, slot switch on the photo, n/N + ⊕ (first empty slot). Open your upload for that slot." },
      { name: "onPhotos", type: "() => void", desc: "0.9.3: ⤢ / tap on a photo opens your photo manager instead of the Lightbox." },
      { name: "contacts", type: "ProfileContact[]", desc: "{ kind: phone | emergency | home, label, value?, phone?: string | string[] } — phone kind adds the WhatsApp button (mobiles only)." },
      { name: "seat / seatTitle", type: "ReactNode / ReactNode", def: '— / "ຈຸດຍາມ ແລະ ແຜນທີ່"', desc: "Second card (side by side from xl, stacked below); omit for office staff." },
    ],
    notes: ["Needs the TooltipProvider the kit apps already mount (ContactActions uses tooltips).", MOCK + " (hr_v50_person.js peTop / peHero / peContacts / peSite)"],
  },
  {
    slug: "report-hub-row", name: "ReportHubRow (HR)", group: "Heavy (lazy)", badge: "New",
    desc: "One report in a reports hub: a 76 px row (icon tile, name, the headline number + unit + sub line, up to 2 chips, chevron) that opens the report. 2 per row from md.",
    file: FILE, importLine: 'import { ReportHubRow } from "@vks-kit/ui/hr"',
    demo: L("ReportHubDemo"),
    code: `<div className="grid gap-3 md:grid-cols-2">
  <ReportHubRow icon={<CalendarDays />} title="ລາພັກ" value={12} unit="ຄົນ" sub="ເດືອນນີ້" chips={<Badge variant="warning">ລໍຖ້າ 3</Badge>} onClick={() => go("leave")} />
</div>`,
    props: [
      { name: "icon / title / value / unit / sub / chips", type: "ReactNode", desc: "Chips hide below 640 px (the number line stays)." },
      { name: "onClick / href", type: "() => void / string", desc: "Button by default, a link with href." },
    ],
    notes: ["Hover lifts 2 px (transform only, off with reduced motion).", MOCK + " (hr_v25_reports.js pReportsHub .rp-tile)"],
  },
]

/**
 * 0.9 (K4) demos: D1–D7 from @vks-kit/ui/hr (lazy entry). Shared by the docs entries (kit094-docs, loaded with React.lazy)
 * and the gallery (#/more → "HR (@vks-kit/ui/hr)"). Lao names are sample data only.
 */
import * as React from "react"
import { Badge, IconButton, Menu, MenuContent, MenuItem, MenuTrigger, todayISO, addDays, toast } from "@vks-kit/ui"
import {
  CoverageCalendar, IdDocSlots, ProfileTop, ReportHubRow, SamePersonMatchCard, SeatPicker, SeatTicket, ticketHours, twoShiftRule,
  type CoverageDay, type IdDocValue, type SeatPost, type SeatShift, type SeatSite, type SeatValue,
} from "@vks-kit/ui/hr"
import { MapView } from "@vks-kit/ui/map"
import { CalendarDays, FileText, MoreHorizontal, ShieldAlert, Users, Wallet } from "@vks-kit/ui/icons"

const T = todayISO()
const ddmm = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7)
const P = (id: string, name: string) => ({ id, name })

export const HR_SITES: SeatSite[] = [
  { id: "VKS014", name: "ທະນາຄານການຄ້າຕ່າງປະເທດ", code: "VKS014" }, { id: "VKS022", name: "ໂຮງແຮມລາວພລາຊ່າ", code: "VKS022" },
  { id: "VKS031", name: "ສູນການຄ້າວຽງຈັນເຊັນເຕີ", code: "VKS031" }, { id: "VKS040", name: "ໂຮງງານເບຍລາວ", code: "VKS040" },
]
export const HR_SHIFTS: SeatShift[] = [
  { id: "14d", siteId: "VKS014", starts: "06:00", ends: "18:00" }, { id: "14n", siteId: "VKS014", starts: "18:00", ends: "06:00" },
  { id: "22d", siteId: "VKS022", starts: "07:00", ends: "19:00" }, { id: "22n", siteId: "VKS022", starts: "19:00", ends: "07:00" },
  { id: "31d", siteId: "VKS031", starts: "08:00", ends: "20:00" }, { id: "40d", siteId: "VKS040", starts: "06:00", ends: "14:00" },
]
const soon = (n: number, why = "ລາອອກ") => ({ from: addDays(T, n), why })
export const HR_POSTS: SeatPost[] = [
  { id: "a", shiftId: "14d", label: "ປະຕູໜ້າ", kind: "gate", seats: [{ id: "a1", state: "taken", person: P("1", "ສົມພອນ ພົມມະວົງ") }, { id: "a2", state: "free" }] },
  { id: "b", shiftId: "14d", label: "ໂຖງທະນາຄານ", kind: "door", seats: [{ id: "b1", state: "taken", person: P("2", "ບົວລະພາ ແກ້ວມະນີ"), soon: soon(6) }] },
  { id: "c", shiftId: "14d", label: "ບ່ອນຈອດລົດ B1", kind: "car", seats: [{ id: "c1", state: "taken", person: P("3", "ຄຳພັນ ສີສຸວັນ") }, { id: "c2", state: "taken", person: P("4", "ດາວເຮືອງ ວົງສາ") }] },
  { id: "d", shiftId: "14d", label: "ຫຼັງອາຄານ", seats: [{ id: "d1", state: "taken", person: P("5", "ນ້ອຍ ສີສະຫວັດ") }, { id: "d2", state: "taken", person: P("6", "ແສງເດືອນ ພິລາວົງ") }, { id: "d3", state: "taken", person: P("7", "ທອງໃສ ຈັນທະລາ") }, { id: "d4", state: "planned", person: P("8", "ພອນສະຫວັນ ໄຊຍະ") }] },
  { id: "e", shiftId: "14d", label: "ປະຕູຂົນສົ່ງ", kind: "gate", seats: [{ id: "e1", state: "taken", person: P("9", "ວັນນາ ສີລາ") }] },
  { id: "f", shiftId: "14n", label: "ປະຕູໜ້າ", kind: "gate", seats: [{ id: "f1", state: "taken", person: P("10", "ສົມສັກ ອິນທະວົງ") }] },
  { id: "g", shiftId: "22d", label: "ໂຖງ", kind: "door", seats: [{ id: "g1", state: "free" }, { id: "g2", state: "free" }, { id: "g3", state: "taken", person: P("11", "ບຸນມີ ແກ້ວ") }] },
  { id: "h", shiftId: "22n", label: "ບ່ອນຈອດລົດ", kind: "car", seats: [{ id: "h1", state: "taken", person: P("12", "ຄຳແພງ ວົງສາ"), soon: soon(3, "ຍ້າຍຈຸດ") }] },
  { id: "i", shiftId: "31d", label: "ທາງເຂົ້າ A", kind: "door", seats: [{ id: "i1", state: "taken", person: P("13", "ອານຸສອນ ໄຊ") }] },
  { id: "j", shiftId: "40d", label: "ປະຕູໃຫຍ່", kind: "gate", seats: [{ id: "j1", state: "free" }] },
]

/** D1: placement picker (site → shift → post) with the 2-shift rule as a hook and a small summary aside. */
export function SeatPickerDemo({ second }: { second?: boolean }) {
  const [v, setV] = React.useState<SeatValue>({ site: "VKS014", shift: "14d" })
  const site = HR_SITES.find((s) => s.id === v.site), sh = HR_SHIFTS.find((h) => h.id === v.shift)
  const seat = HR_POSTS.flatMap((p) => p.seats.map((s) => ({ p, s }))).find((x) => x.s.id === v.seat)
  const rule = second ? twoShiftRule([{ starts: "06:00", ends: "14:00" }]) : undefined
  const Row = ({ ok, l, val }: { ok: boolean; l: string; val?: string }) => <div className="flex items-start gap-2 text-sm leading-normal"><span className={"mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs " + (ok ? "bg-success text-success-foreground" : "border border-input")}>{ok ? "✓" : ""}</span><span className="min-w-0"><small className="block text-xs text-muted-foreground">{l}</small><b className="block truncate">{val ?? "ຍັງບໍ່ເລືອກ"}</b></span></div>
  return <SeatPicker sites={HR_SITES} shifts={HR_SHIFTS} posts={HR_POSTS} value={v} onChange={setV} who={{ name: "ພອນໄຊ ສຸລິຍະ" }} rule={rule}
    aside={<div className="grid gap-3 rounded-2xl border bg-muted/40 p-3 md:sticky md:top-2"><b className="text-sm">ສະຫຼຸບ</b>
      <Row ok={!!site} l="ຈຸດຍາມ" val={site?.name} /><Row ok={!!sh} l="ກະ" val={sh && sh.starts + "–" + sh.ends} /><Row ok={!!seat} l="ບ່ອນຍາມ" val={seat?.p.label} />
      {v.from && <p className="text-xs leading-normal text-warning-text">ບ່ອນນີ້ວ່າງແຕ່ {ddmm(v.from)} → ເລີ່ມວັນນັ້ນ</p>}</div>} />
}

const covDays = (): Record<string, CoverageDay> => {
  const D: Record<string, CoverageDay> = {}; const y = +T.slice(0, 4), m = +T.slice(5, 7) - 1
  const last = new Date(Date.UTC(y, m + 2, 0)).getUTCDate()
  let n = 5
  for (let i = 0; i < 70; i++) { const d = addDays(T, i - 3); const w = Math.sin(i * 1.7) ; n = Math.max(0, n + (i % 6 === 2 ? 2 : i % 7 === 4 ? -2 : w > 0.8 ? 1 : w < -0.8 ? -1 : 0)); D[d] = { count: n, night: Math.min(n, (i * 3) % 4), changed: i % 6 === 2 || i % 7 === 4 } }
  void last; return D
}
/** D2: month of seats without a guard, ± against the day before, gold dot = a change; a day opens the popup. */
export function CoverageCalendarDemo() {
  const [month, setMonth] = React.useState(T.slice(0, 7)); const days = React.useMemo(covDays, [])
  const max = (() => { const y = +T.slice(0, 4), m = +T.slice(5, 7) - 1 + 2; return Math.floor(y + m / 12) + "-" + String((m % 12) + 1).padStart(2, "0") })()
  return <CoverageCalendar month={month} onMonthChange={setMonth} minMonth={T.slice(0, 7)} maxMonth={max} days={days} today={T}
    renderDay={(d) => <div className="grid gap-3 text-sm leading-normal">
      <div className="grid grid-cols-3 gap-2">{[["ບໍ່ມີຄົນ", days[d]?.count ?? 0], ["ກາງຄືນ", days[d]?.night ?? 0], ["ຈຸດຍາມ", Math.min(3, days[d]?.count ?? 0)]].map(([l, n]) => <div key={l} className="rounded-xl bg-muted p-2"><b className="block text-xl tabular-nums">{n}</b><span className="text-xs text-muted-foreground">{l}</span></div>)}</div>
      <p className="text-muted-foreground">ບ່ອນທີ່ບໍ່ມີຄົນ · ຫວ່າງດົນສຸດຢູ່ເທິງ (ຕາຕະລາງຂອງແອັບ)</p></div>} />
}

/** D3: two match cards (likely by name + birth date with a compare table; exact phone of a former employee). */
export function MatchCardDemo() {
  const [a, setA] = React.useState<"same" | "different" | null>(null)
  return <div className="grid gap-3">
    <SamePersonMatchCard level="likely" title="ຊື່ນີ້ກົງກັບພະນັກງານເກົ່າ" name="ສົມພອນ ພົມມະວົງ" code="G0412" lines={["ອອກແລ້ວ 03/11/2026", "ບ່ອນສຸດທ້າຍ: ທະນາຄານການຄ້າຕ່າງປະເທດ · ປະຕູໜ້າ"]} why={["ຊື່", "ວັນເກີດ"]}
      chips={<Badge variant="success">ສິດຮັບກັບຄືນ: ໄດ້</Badge>} decided={a}
      fields={[{ label: "ຊື່ ນາມສະກຸນ", mine: "ສົມພອນ ພົມມະວົງ", theirs: "ສົມພອນ ພົມມະວົງ" }, { label: "ວັນເກີດ", mine: "12/04/1998", theirs: "12/04/1998" }, { label: "ເບີໂທ", mine: "020 5512 3456", theirs: "020 9876 5432" }]}
      onSame={() => { setA("same"); toast.success("ສະໝັກຄືນ · ເປີດໃບເກົ່າ") }} sameLabel="ແມ່ນຄົນນີ້ → ສະໝັກຄືນ" onDifferent={() => setA("different")} />
    <SamePersonMatchCard level="phone" title="ເບີນີ້ເປັນຂອງພະນັກງານທີ່ຍັງເຮັດວຽກຢູ່" name="ບົວລະພາ ແກ້ວມະນີ" code="G0518" lines={["ຍັງເຮັດວຽກຢູ່ (ແຈ້ງອອກ)", "ໂຮງແຮມລາວພລາຊ່າ · ໂຖງ · 07:00–19:00"]}
      onSame={() => toast("ເປີດໂປຣໄຟລ໌")} sameLabel="ເບິ່ງໂປຣໄຟລ໌" />
  </div>
}

/** Fake photo / scan placeholders (sample data, not UI colour): named SVG colours. */
const svg = (t: string, c: string) => "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" rx="14" fill="' + c + '"/><text x="20" y="44" font-family="sans-serif" font-size="22" fill="white">' + t + '</text><rect x="20" y="70" width="84" height="104" rx="8" fill="white" opacity=".35"/><rect x="124" y="82" width="170" height="12" rx="6" fill="white" opacity=".5"/><rect x="124" y="108" width="130" height="12" rx="6" fill="white" opacity=".5"/></svg>')
/** D4: the 3 identity-document slots (one expiring soon, one empty, one without expiry). */
export function IdDocsDemo({ readOnly }: { readOnly?: boolean }) {
  const [v, setV] = React.useState<IdDocValue>({ "1": { no: "01-123456", expires: addDays(T, 21), src: svg("ID CARD", "midnightblue") }, "2": null, "3": { no: "H-778/2019", expires: null, pdf: true } })
  return <IdDocSlots value={v} onChange={(t, d) => setV((x) => ({ ...x, [t]: d }))} owner="ສົມພອນ" readOnly={readOnly} onEdit={() => toast("ເປີດຟອມແກ້ໄຂ")} />
}

const PINS = [{ id: "a", lat: 17.9666, lng: 102.6142, label: "ທະນາຄານການຄ້າຕ່າງປະເທດ", tone: "primary" as const }, { id: "b", lat: 17.9757, lng: 102.6331, label: "ໂຮງແຮມລາວພລາຊ່າ", tone: "success" as const }]
/** D5: a move ticket (ຈາກ → ໄປ) next to the map, and the "where now" ticket with 2 shifts. */
export function SeatTicketDemo() {
  const t = ticketHours([{ starts: "06:00", ends: "14:00" }, { starts: "18:00", ends: "22:00" }])
  return <div className="grid min-w-0 gap-3 lg:grid-cols-2">
    <div className="grid min-w-0 content-start gap-3">
      <SeatTicket from={{ label: "ຈາກ", title: "ທະນາຄານການຄ້າຕ່າງປະເທດ", sub: "ປະຕູໜ້າ · 06:00–18:00" }} to={{ label: "ໄປ", title: "ໂຮງແຮມລາວພລາຊ່າ", sub: "ໂຖງ · 07:00–19:00", accent: true }}
        mid={{ value: "2.6 km", sub: "~6 ນາທີ" }} stub={[{ label: "ຍ້າຍ", value: ddmm(addDays(T, 4)) }, { label: "ບັນທຶກ", value: ddmm(T) }]} />
      <MapView pins={PINS} height={220} />
    </div>
    <SeatTicket to={{ label: "ຈຸດຍາມຕອນນີ້", title: "ທະນາຄານການຄ້າຕ່າງປະເທດ", sub: "VKS014" }} chip={<Badge>2 ກະ</Badge>}
      shifts={[{ starts: "06:00", ends: "14:00", title: "ປະຕູໜ້າ", sub: "ກາງວັນ · ແຕ່ 01/03/2025 · 1 ປີ" }, { starts: "18:00", ends: "22:00", title: "ບ່ອນຈອດລົດ B1", sub: "ກາງຄືນ · ແຕ່ 15/10/2026 · 2 ເດືອນ" }]}
      stub={[{ label: "ຊົ່ວໂມງ / ມື້", value: t.hours + " ຊມ" }, { label: "ພັກລະຫວ່າງກະ", value: t.rest + " ຊມ", tone: t.rest! < 11 ? "warn" : undefined }]} />
  </div>
}

/** D6: the employee profile top row (photo card + contacts) with the seat card (ticket over the map). */
export function ProfileTopDemo({ edit }: { edit?: boolean }) {
  // 0.9.3 edit demo: the ເສື້ອທຳມະດາ slot is empty; camera / ໃສ່ຮູບ / ⊕ fill it with a sample picture
  const [second, setSecond] = React.useState<string | null>(null)
  const photos = edit ? [{ src: svg("PHOTO 1", "darkslateblue"), caption: "ຊຸດ VKS" }, { src: second, caption: "ເສື້ອທຳມະດາ" }] : [{ src: svg("PHOTO 1", "darkslateblue") }, { src: svg("PHOTO 2", "sienna") }]
  return <ProfileTop name="ສົມພອນ ພົມມະວົງ" nickname="ພອນ" code="G0412" photos={photos}
    onPhoto={edit ? (i) => { if (i === 1) { setSecond(svg("PHOTO 2", "sienna")); toast.success("ໃສ່ຮູບເສື້ອທຳມະດາແລ້ວ") } else toast("ປ່ຽນຮູບຊຸດ VKS (ເປີດຟອມອັບໂຫຼດ)") } : undefined}
    onPhotos={edit ? () => toast("ເປີດຈັດການຮູບ (ຮູບທັງໝົດ · ປະຫວັດ)") : undefined}
    chips={<><Badge>ຍາມປະຈຳ</Badge><Badge variant="success">ເຮັດວຽກ</Badge><Badge variant="info">ໄລຍະ 2</Badge></>}
    meta={[{ label: "ເລີ່ມວຽກ", value: "01/03/2025" }, { label: "ອາຍຸງານ", value: "1 ປີ 9 ເດືອນ" }]}
    more={<Menu><MenuTrigger asChild><IconButton label="ຕື່ມ · ສົມພອນ" icon={<MoreHorizontal />} /></MenuTrigger><MenuContent align="end"><MenuItem>ບັດລູກຄ້າ</MenuItem><MenuItem>ຍ້າຍຈຸດ</MenuItem><MenuItem destructive>ລາອອກ</MenuItem></MenuContent></Menu>}
    contacts={[{ kind: "phone", label: "ເບີ ສົມພອນ", phone: "020 5512 3456" }, { kind: "emergency", label: "ສຸກເສີນ · ນາງ ແສງ (ແມ່)", phone: ["020 9876 5432"] }, { kind: "home", label: "ທີ່ພັກ", value: "ຫໍພັກ VKS · ແຕ່ 01/03/2025" }]}
    seat={<div className="relative h-full min-h-[17.5rem]"><MapView pins={PINS.slice(0, 1)} height="100%" /><div className="absolute left-3 top-3 z-[500] w-[min(18.75rem,calc(100%-1.5rem))]">
      <SeatTicket floating to={{ label: "ຈຸດຍາມຕອນນີ້", title: "ທະນາຄານການຄ້າຕ່າງປະເທດ", sub: "VKS014" }} chip={<Badge>1 ກະ</Badge>} shifts={[{ starts: "06:00", ends: "18:00", title: "ປະຕູໜ້າ" }]} stub={[{ label: "ຊົ່ວໂມງ / ມື້", value: "12 ຊມ" }]} /></div></div>} />
}

/** D7: the reports hub rows (76 px, number + chips), 2 per row from md. */
export function ReportHubDemo() {
  return <div className="grid min-w-0 gap-3 md:grid-cols-2">
    <ReportHubRow icon={<CalendarDays />} title="ລາພັກ" value={12} unit="ຄົນ" sub="ເດືອນນີ້" chips={<Badge variant="warning">ລໍຖ້າ 3</Badge>} onClick={() => toast("ເປີດລາຍງານລາພັກ")} />
    <ReportHubRow icon={<ShieldAlert />} title="ໃບເຕືອນ" value={4} unit="ໃບ" sub="2 ຄົນຮອດໃບທີ 3" chips={<Badge variant="danger">ໃບທີ 3</Badge>} onClick={() => toast("ເປີດໃບເຕືອນ")} />
    <ReportHubRow icon={<Users />} title="ອາຍຸງານ" value={7} unit="ຄົນ" sub="ຄົບປີໃນເດືອນໜ້າ" onClick={() => toast("ເປີດອາຍຸງານ")} />
    <ReportHubRow icon={<Wallet />} title="ປະກັນສັງຄົມ" value={118} unit="ຄົນ" sub="ຢືນຢັນແລ້ວ 96" chips={<><Badge variant="success">ສົ່ງແລ້ວ</Badge><Badge>12/2026</Badge></>} onClick={() => toast("ເປີດປະກັນສັງຄົມ")} />
    <ReportHubRow icon={<FileText />} title="ລາຍຊື່ພະນັກງານ" value="Excel" sub="ທຸກລາຍງານສົ່ງອອກໄດ້" onClick={() => toast("ສົ່ງອອກ")} />
  </div>
}

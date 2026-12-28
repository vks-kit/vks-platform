/**
 * @vks-kit/ui/hr: the HR app's own composite parts (0.9), ported from the working HR mockup (mockup-v2). Lazy entry:
 * import from "@vks-kit/ui/hr" only on HR screens, so none of this enters the main bundle. Tokens only, 44 px targets.
 * D1 SeatPicker · D2 CoverageCalendar · D3 SamePersonMatchCard · D4 IdDocSlots · D5 SeatTicket · D6 ProfileTop · D7 ReportHubRow.
 */
import * as React from "react"
import {
  ArrowRight, Camera, Car, Check, ChevronLeft, ChevronRight, DoorOpen, Eye, FileText, House, IdCard, ImagePlus, MapPin, Maximize2, Moon,
  Phone, Plus, RotateCcw, Shield, Siren, Sun, Trash2, TriangleAlert, Upload, Users, Fence,
} from "lucide-react"
import { normalizeLao } from "@vks-kit/types"
import { cn } from "../lib/cn"
import { LAO_MONTHS, LAO_WEEKDAYS, monthCells, parseISO, toISO, todayISO } from "../lib/date"
import { addDays, daysBetween } from "../lib/date-range"
import { Avatar } from "../components/data-display"
import { Badge } from "../components/badge"
import { Button, IconButton } from "../components/button"
import { Combobox } from "../components/combobox"
import { Dialog } from "../components/overlay"
import { FormDialogContent, Field } from "../components/form-dialog"
import { ConfirmDialog } from "../components/alerts"
import { Dropzone } from "../components/desktop-kit"
import { Lightbox } from "../components/lightbox"
import { DatePicker } from "../components/date-picker"
import { Input } from "../components/input"
import { ContactActions } from "../components/contact"
import { toast } from "../components/toaster"

/* ================================================================ shift time helpers (pure) */
const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3, 5)
const span = (s: { starts: string; ends: string }): [number, number] => { const a = mins(s.starts); let b = mins(s.ends); if (b <= a) b += 1440; return [a, b] }
/** Night shift = starts at 17:00 or later, or before 05:00 (the mockup pkNight rule). */
export const isNightShift = (starts: string) => { const h = +starts.slice(0, 2); return h >= 17 || h < 5 }
/** Length of a shift in hours (an overnight shift wraps: 18:00–06:00 = 12). */
export const shiftHours = (s: { starts: string; ends: string }) => { const [a, b] = span(s); return (b - a) / 60 }
/** Minutes two shifts share on the 24 h clock (0 = no overlap). */
export function shiftOverlapMin(a: { starts: string; ends: string }, b: { starts: string; ends: string }): number {
  const [a1, a2] = span(a), [b1, b2] = span(b); let m = 0
  for (const off of [-1440, 0, 1440]) m = Math.max(m, Math.min(a2, b2 + off) - Math.max(a1, b1 + off))
  return Math.max(0, m)
}
/** Shortest rest in minutes between two shifts of the same person (either order). */
export function shiftRestMin(a: { starts: string; ends: string }, b: { starts: string; ends: string }): number {
  const [s1, e1] = span(a), [s2, e2] = span(b), w = (x: number) => ((x % 1440) + 1440) % 1440
  return Math.min(w(s2 - e1), w(s1 - e2))
}
/**
 * The 2-shift rule as a SeatPicker rule hook: a second shift may not overlap a shift the person already holds and must leave
 * at least minRestHours (default 11) of rest. Returns the reason, or null when the shift is allowed.
 */
export function twoShiftRule(held: { starts: string; ends: string }[], minRestHours = 11) {
  return (s: { starts: string; ends: string }): string | null => {
    for (const h of held) {
      const ov = shiftOverlapMin(h, s)
      if (ov > 0) return "ເວລາທັບກັບກະທີ 1 (" + h.starts + "–" + h.ends + ")"
      const r = shiftRestMin(h, s)
      if (r < minRestHours * 60) return "ພັກ " + Math.round(r / 60) + " ຊມ (ຕ່ຳກວ່າ " + minRestHours + ")"
    }
    return null
  }
}

/* ================================================================ D1 SeatPicker */
export type SeatPerson = { id: string; name: string; code?: string; src?: string }
/** free = empty now · taken = someone works there (soon = leaves, the seat frees from soon.from) · planned = booked to start later. */
export type Seat = { id: string; state: "free" | "taken" | "planned"; person?: SeatPerson; soon?: { from: string; why?: string } }
export type SeatPost = { id: string; shiftId: string; label: string; kind?: "guard" | "car" | "door" | "gate"; seats: Seat[] }
export type SeatShift = { id: string; siteId: string; starts: string; ends: string }
export type SeatSite = { id: string; name: string; code?: string }
export type SeatValue = { site?: string; shift?: string; seat?: string; /** start date when a soon-free seat was picked */ from?: string }
export type SeatCount = { free: number; soon: number; total: number }

/** Counts of seats: free now, soon free (a leaver), all. Pure. */
export function seatCount(seats: Seat[]): SeatCount {
  return { free: seats.filter((s) => s.state === "free").length, soon: seats.filter((s) => s.state === "taken" && !!s.soon).length, total: seats.length }
}
const addCount = (a: SeatCount, b: SeatCount): SeatCount => ({ free: a.free + b.free, soon: a.soon + b.soon, total: a.total + b.total })
/** free (a seat is empty) · soon (only a leaver's seat) · full. */
export const postState = (p: SeatPost): "free" | "soon" | "full" => { const c = seatCount(p.seats); return c.free ? "free" : c.soon ? "soon" : "full" }
/** Sites with room first (free × 10 + soon), then full ones; the order of the mockup site list. Pure. */
export function rankSites(sites: SeatSite[], shifts: SeatShift[], posts: SeatPost[]) {
  const c = (id: string) => shifts.filter((h) => h.siteId === id).map((h) => seatCount(posts.filter((p) => p.shiftId === h.id).flatMap((p) => p.seats))).reduce(addCount, { free: 0, soon: 0, total: 0 })
  return sites.map((s) => ({ site: s, count: c(s.id) })).filter((x) => x.count.total).sort((a, b) => (b.count.free * 10 + b.count.soon) - (a.count.free * 10 + a.count.soon))
}
/** The shift to open first for a site: first with a free seat, else one with a leaver, else the first. Pure. */
export function bestShift(siteId: string, shifts: SeatShift[], posts: SeatPost[]): string | undefined {
  const L = shifts.filter((h) => h.siteId === siteId), c = (h: SeatShift) => seatCount(posts.filter((p) => p.shiftId === h.id).flatMap((p) => p.seats))
  return (L.find((h) => c(h).free) ?? L.find((h) => c(h).soon) ?? L[0])?.id
}
const ddmm = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7)
const KIND = { guard: Shield, car: Car, door: DoorOpen, gate: Fence }
const StepHead = ({ n, children, sub }: { n: number; children: React.ReactNode; sub?: React.ReactNode }) => (
  <div className="flex min-w-0 items-center gap-2 text-sm font-bold leading-normal"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs text-primary-foreground">{n}</span>{children}{sub && <span className="truncate font-normal text-muted-foreground">· {sub}</span>}</div>
)
const CountChips = ({ c, full = "ເຕັມ" }: { c: SeatCount; full?: string }) => <span className="inline-flex shrink-0 flex-wrap gap-1">{c.free ? <Badge variant="success">ວ່າງ {c.free}</Badge> : null}{c.soon ? <Badge variant="warning">ຈະວ່າງ {c.soon}</Badge> : null}{!c.free && !c.soon ? <Badge>{full}</Badge> : null}</span>

/**
 * Use to choose where a guard works: ① site (sorted: with room → leaving soon → full) ② shift (day / night, free / total,
 * a rule hook such as twoShiftRule blocks a shift with its reason) ③ post cards with seat circles (leaver = orange ring +
 * "ອີກ N ມື້", empty = dashed +). Picking a leaver's seat sets value.from. For a weekly guard × day plan use ShiftRosterGrid instead.
 */
export function SeatPicker({ sites, shifts, posts, value, onChange, who, rule, today = todayISO(), aside, className, idPrefix = "seat" }: {
  sites: SeatSite[]; shifts: SeatShift[]; posts: SeatPost[]
  value: SeatValue; onChange: (v: SeatValue) => void
  /** The person being placed: drawn as the gold circle in the chosen post. */
  who?: { name: string; src?: string }
  /** 2-shift rule hook: return a reason to block a shift (shown on it), e.g. twoShiftRule(heldShifts). */
  rule?: (shift: SeatShift) => string | null | undefined
  /** Day the counts are for (soon-free badges count days from it). Default today. */
  today?: string
  /** Right column from md (summary, dates…); under the posts on a phone. */
  aside?: React.ReactNode
  className?: string; idPrefix?: string
}) {
  const [flt, setFlt] = React.useState<"need" | "all">("need"), [showFull, setShowFull] = React.useState(false)
  const ranked = React.useMemo(() => rankSites(sites, shifts, posts), [sites, shifts, posts])
  const site = sites.find((s) => s.id === value.site)
  const siteShifts = shifts.filter((h) => h.siteId === value.site)
  const shift = siteShifts.find((h) => h.id === value.shift)
  const P = posts.filter((p) => p.shiftId === shift?.id)
  const cnt = (h: SeatShift) => seatCount(posts.filter((p) => p.shiftId === h.id).flatMap((p) => p.seats))
  const pickSite = (id: string) => { setFlt("need"); setShowFull(false); onChange({ site: id, shift: bestShift(id, shifts, posts) }) }
  const pickPost = (p: SeatPost) => {
    const st = postState(p); if (st === "full") return
    const s = st === "free" ? p.seats.find((x) => x.state === "free")! : p.seats.find((x) => x.soon)!
    onChange({ site: value.site, shift: value.shift, seat: s.id, from: st === "soon" ? s.soon!.from : undefined })
  }
  const sc = shift ? cnt(shift) : null, roomy = !!sc && sc.free + sc.soon > 0
  const many = P.length > 4, need = P.filter((p) => postState(p) !== "full"), full = P.filter((p) => postState(p) === "full")
  const shown = !many || flt === "all" || showFull ? P : need
  return (
    <div data-slot="seat-picker" className={cn("grid min-w-0 gap-4", aside && "md:grid-cols-[minmax(0,1fr)_16rem]", className)}>
      <div className="grid min-w-0 content-start gap-3">
        <StepHead n={1} sub="ມີບ່ອນວ່າງ → ຈະວ່າງ → ເຕັມ">ຈຸດຍາມ</StepHead>
        <div className="flex min-w-0 items-center gap-2">
          <div className="min-w-0 flex-1"><Combobox placeholder="ເລືອກຈຸດຍາມ" value={value.site ? [value.site] : []} onChange={(v) => v[0] && pickSite(v[0])}
            options={ranked.map(({ site: s, count: c }) => ({ value: s.id, label: s.name, hint: (s.code ? s.code + " · " : "") + (c.free ? "ວ່າງ " + c.free : c.soon ? "ຈະວ່າງ " + c.soon : "ເຕັມ") }))} /></div>
          {site && <CountChips c={ranked.find((r) => r.site.id === site.id)?.count ?? { free: 0, soon: 0, total: 0 }} />}
        </div>
        {site && <>
          <StepHead n={2}>ກະ</StepHead>
          {siteShifts.length === 0 ? <p className="text-sm text-muted-foreground">ຈຸດນີ້ຍັງບໍ່ມີກະ</p> :
            <div role={siteShifts.length > 1 ? "radiogroup" : "group"} aria-label="ກະ" className="flex min-w-0 flex-wrap gap-2">
              {siteShifts.map((h) => {
                const c = cnt(h), noRoom = !(c.free + c.soon), why = rule?.(h) || null, on = h.id === value.shift, one = siteShifts.length === 1
                const night = isNightShift(h.starts), Ic = night ? Moon : Sun
                return <button key={h.id} type="button" role={one ? undefined : "radio"} aria-checked={one ? undefined : on} disabled={!one && (noRoom || !!why)}
                  title={why ?? (noRoom ? "ກະນີ້ເຕັມ" : undefined)} onClick={() => !one && onChange({ site: value.site, shift: h.id })}
                  className={cn("flex min-h-14 min-w-0 flex-[1_1_13.75rem] items-center gap-2.5 rounded-[14px] border-[1.5px] bg-card px-3 py-2 text-left transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    on ? "border-foreground shadow-[0_0_0_1px_var(--foreground)]" : "border-border hover:border-input", "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60", one && "cursor-default")}>
                  <span className={cn("grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-muted [&_svg]:size-4", night ? "text-primary dark:text-gold" : "text-warning")}><Ic aria-hidden /></span>
                  <span className="flex min-w-0 flex-1 flex-col leading-normal"><b className="whitespace-nowrap text-sm tabular-nums">{h.starts}–{h.ends}</b>
                    <small className="truncate text-xs text-muted-foreground">{why ?? ((one ? "ກະດຽວ · " : "") + (night ? "ກາງຄືນ" : "ກາງເວັນ"))}</small></span>
                  <span className="inline-flex shrink-0 flex-col items-end gap-1">{noRoom ? <Badge>ເຕັມ {c.total} / {c.total}</Badge> : <Badge variant={c.free ? "success" : "neutral"}>ວ່າງ {c.free} / {c.total}</Badge>}{c.soon ? <Badge variant="warning">ຈະວ່າງ {c.soon}</Badge> : null}</span>
                </button>
              })}
            </div>}
        </>}
        {shift && sc && <>
          <StepHead n={3} sub={P.length + " ບ່ອນ · ຕ້ອງການ " + sc.total + " ຄົນ · ມີ " + (sc.total - sc.free) + " · ວ່າງ " + sc.free}>ບ່ອນຍາມ</StepHead>
          {!roomy && !showFull ? (
            <div data-slot="seat-full" className="grid gap-2 rounded-2xl border border-dashed bg-muted/50 p-4 text-sm leading-normal">
              <b>ຈຸດນີ້ເຕັມທຸກບ່ອນ · {sc.total} / {sc.total} ຄົນ</b>
              <span className="text-muted-foreground">ບໍ່ມີບ່ອນວ່າງ ແລະ ບໍ່ມີຍາມຈະອອກໃນກະນີ້ · ເລືອກຈຸດອື່ນ:</span>
              <div className="flex flex-wrap gap-2">{ranked.filter((r) => r.site.id !== site?.id && r.count.free).slice(0, 3).map((r) =>
                <Button key={r.site.id} variant="outline" onClick={() => pickSite(r.site.id)}>{r.site.name}<Badge variant="success">ວ່າງ {r.count.free}</Badge></Button>)}</div>
              <button type="button" onClick={() => setShowFull(true)} className="min-h-11 justify-self-start font-semibold text-primary underline-offset-4 hover:underline dark:text-gold">ເບິ່ງ {P.length} ບ່ອນຂອງຈຸດນີ້</button>
            </div>
          ) : <>
            {many && <div role="group" aria-label="ກັ່ນຕອງບ່ອນຍາມ" className="flex flex-wrap gap-2">{([["need", "ຕ້ອງການຍາມ " + need.length], ["all", "ທັງໝົດ " + P.length + " ບ່ອນ"]] as const).map(([k, l]) =>
              <button key={k} type="button" aria-pressed={flt === k} onClick={() => { setFlt(k); setShowFull(false) }}
                className={cn("min-h-11 rounded-full border px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", flt === k ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-muted")}>{l}</button>)}</div>}
            <div id={idPrefix + "-posts"} className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,12.8rem),1fr))] gap-2.5">
              {shown.map((p) => <PostCard key={p.id} post={p} picked={p.seats.some((s) => s.id === value.seat)} who={who} today={today} onPick={() => pickPost(p)} />)}
            </div>
            {many && flt === "need" && !showFull && full.length > 0 && <p className="text-sm leading-normal text-muted-foreground">ເຕັມ {full.length} ບ່ອນ: {full.map((p) => p.label).join(" · ")} · <button type="button" className="min-h-11 min-w-11 px-1 font-semibold text-primary dark:text-gold" onClick={() => setShowFull(true)}>ສະແດງ</button></p>}
          </>}
        </>}
      </div>
      {aside && <aside className="min-w-0">{aside}</aside>}
    </div>
  )
}

function PostCard({ post, picked, who, today, onPick }: { post: SeatPost; picked: boolean; who?: { name: string; src?: string }; today: string; onPick: () => void }) {
  const st = postState(post), c = seatCount(post.seats), K = KIND[post.kind ?? "guard"]
  const ppl = post.seats.filter((s) => s.person), MAX = 3
  const leaver = post.seats.find((s) => s.soon)
  const empty = c.free - (picked && st === "free" ? 1 : 0)
  const names = ppl.slice(0, 2).map((s) => s.person!.name.split(" ")[0]).join(", ") + (ppl.length > 2 ? " +" + (ppl.length - 2) : "")
  const first = who?.name.split(" ")[0] ?? "ຄົນໃໝ່"
  const label = post.label + (st === "free" ? " · ວ່າງ " + c.free : st === "soon" ? " · ຈະວ່າງແຕ່ " + ddmm(leaver!.soon!.from) : " · ເຕັມ") + " · " + (c.total - c.free) + " / " + c.total + " ຄົນ"
  return (
    <button type="button" data-state={st} aria-pressed={picked} aria-disabled={st === "full" || undefined} aria-label={label} onClick={onPick}
      className={cn("relative flex min-w-0 flex-col gap-2 rounded-2xl border-[1.5px] bg-card p-3 text-left transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        st === "free" && "border-success/40 hover:shadow-[0_8px_20px_-14px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        st === "soon" && "border-warning/45 hover:shadow-[0_8px_20px_-14px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        st === "full" && "cursor-default border-border bg-muted",
        picked && "border-ring bg-gold-tint shadow-[0_0_0_2px_var(--ring)]")}>
      <span className={cn("flex min-w-0 items-center gap-2.5", st === "full" && "opacity-75")}>
        <span className={cn("grid size-[38px] shrink-0 place-items-center rounded-[4px] bg-muted [&_svg]:size-5", st === "free" && "bg-success/14 text-success-text", st === "soon" && "bg-warning/16 text-warning-text")}><K aria-hidden /></span>
        <span className="min-w-0 flex-1 leading-normal"><b className="block truncate text-sm" title={post.label}>{post.label}</b>
          <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{c.total - c.free} / {c.total} ຄົນ
            {st === "free" ? <Badge variant="success">ວ່າງ {c.free}</Badge> : st === "soon" ? <Badge variant="warning">ຈະວ່າງ {ddmm(leaver!.soon!.from)}</Badge> : <Badge>ເຕັມ</Badge>}</span></span>
      </span>
      <span data-slot="seat-slots" className="flex min-h-11 flex-wrap items-center gap-2" aria-hidden>
        <span className="flex items-center">{ppl.slice(0, MAX).map((s, i) => {
          const d = s.soon ? Math.max(0, daysBetween(today, s.soon.from) - 1) : 0
          return <span key={s.id} title={s.person!.name + (s.soon ? " · ອີກ " + d + " ມື້" : "")}
            className={cn("relative rounded-full ring-2 ring-card", i && "-ml-2", s.state === "planned" && "opacity-60", s.soon && "ring-warning ring-offset-2 ring-offset-card", picked && st === "soon" && s.soon && "opacity-45 grayscale")}>
            <Avatar name={s.person!.name} src={s.person!.src} size={40} />
            {s.soon && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-warning px-1.5 text-xs font-bold leading-[15px] text-warning-foreground">ອີກ {d} ມື້</span>}
          </span>
        })}{ppl.length > MAX && <span className="ml-1 text-xs font-bold text-muted-foreground">+{ppl.length - MAX}</span>}</span>
        {picked && st === "soon" && <ArrowRight className="size-4 text-muted-foreground" />}
        {picked && <span data-slot="seat-new" className="grid size-10 place-items-center rounded-full bg-gold text-sm font-bold text-gold-foreground ring-2 ring-gold ring-offset-2 ring-offset-card">{(who?.name ?? "ໃ").trim().slice(0, 2)}</span>}
        {Array.from({ length: Math.min(Math.max(empty, 0), 2) }, (_, k) => <span key={k} className="grid size-10 place-items-center rounded-full border-2 border-dashed border-success/55 bg-card text-lg text-success-text">+</span>)}
        {empty > 2 && <span className="text-xs font-bold text-success-text">+{empty - 2}</span>}
      </span>
      <span className="truncate text-xs leading-normal text-muted-foreground" title={ppl.map((s) => s.person!.name).join(", ")}>
        {picked ? <b className="text-foreground">{st === "soon" && leaver ? first + " ແທນ " + leaver.person!.name.split(" ")[0] + " ແຕ່ " + ddmm(leaver.soon!.from) : "+ " + first}</b> : null}
        {picked && st !== "soon" && names ? " · " + names : !picked ? (names || "ຍັງບໍ່ມີຍາມ") : null}
      </span>
      {picked && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-gold text-gold-foreground"><Check className="size-3.5" aria-hidden /></span>}
    </button>
  )
}

/* ================================================================ D2 CoverageCalendar */
export type CoverageDay = { /** the number shown (e.g. seats without a guard) */ count: number; /** how many of them are night seats */ night?: number; /** something changes that day (gold dot) */ changed?: boolean }
/** Change against the day before (0 when the day before is in the past or has no data). Pure. */
export function coverageDelta(days: Record<string, CoverageDay>, iso: string, today: string): number {
  const y = addDays(iso, -1); if (y < today || !days[y] || !days[iso]) return 0
  return days[iso].count - days[y].count
}
const SHORT_MON = (m: number) => LAO_MONTHS[m].slice(0, 3)

/**
 * Use for a month of daily counts where each day opens a detail popup (seats without a guard per day, ± against the day
 * before, a gold dot on days with a change). Past days are muted and not clickable. For a status grid of many rows × days
 * use DateGrid / AttendanceBoard (@vks-kit/ui/charts) instead; for picking a date use DatePicker.
 */
export function CoverageCalendar({ month, onMonthChange, minMonth, maxMonth, days, today = todayISO(), unit = "ບ່ອນ", label = "ປະຕິທິນບ່ອນບໍ່ມີຄົນ", goodWhen = "down", onDay, renderDay, dayTitle, className }: {
  /** "YYYY-MM" */ month: string; onMonthChange?: (m: string) => void; minMonth?: string; maxMonth?: string
  days: Record<string, CoverageDay>; today?: string
  /** Word after the number ("ບ່ອນ"). */ unit?: string; label?: string
  /** "down" (default): a rising count is bad (red), a falling one good (green). */ goodWhen?: "down" | "up"
  /** Called on a day press (also when renderDay opens the popup). */ onDay?: (iso: string) => void
  /** Body of the day popup (kit Dialog 768, sheet on a phone). Without it no popup opens. */ renderDay?: (iso: string) => React.ReactNode
  dayTitle?: (iso: string) => React.ReactNode; className?: string
}) {
  const y = +month.slice(0, 4), m = +month.slice(5, 7) - 1
  const [open, setOpen] = React.useState<string | null>(null)
  const shift = (d: number) => { const t = y * 12 + m + d; return Math.floor(t / 12) + "-" + String((t % 12) + 1).padStart(2, "0") }
  const tm = today.slice(0, 7)
  const press = (iso: string) => { onDay?.(iso); if (renderDay) setOpen(iso) }
  const title = (iso: string) => dayTitle ? dayTitle(iso) : "ວັນທີ " + ddmm(iso) + " · " + LAO_WEEKDAYS[(new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7]
  return (
    <section data-slot="coverage-calendar" aria-label={label} className={cn("min-w-0", className)}>
      {onMonthChange && <div className="mb-3 flex items-center gap-2">
        <IconButton label="ເດືອນກ່ອນ" icon={<ChevronLeft />} disabled={!!minMonth && month <= minMonth} onClick={() => onMonthChange(shift(-1))} />
        <h3 className="min-w-[7.5rem] text-center text-base font-bold" aria-live="polite">{LAO_MONTHS[m]} {y}</h3>
        <IconButton label="ເດືອນຕໍ່ໄປ" icon={<ChevronRight />} disabled={!!maxMonth && month >= maxMonth} onClick={() => onMonthChange(shift(1))} />
        <Button variant="outline" disabled={month === tm} onClick={() => onMonthChange(tm)}>ມື້ນີ້</Button>
      </div>}
      <div className="grid grid-cols-7 gap-1 md:gap-1.5">
        <div className="contents">{LAO_WEEKDAYS.map((w) => <div key={w} aria-hidden className="grid h-6 place-items-center text-xs font-bold text-muted-foreground">{w}</div>)}</div>
        {monthCells(y, m).map((d, i) => {
          if (d == null) return <div key={"x" + i} aria-hidden className="h-[68px] rounded-xl border border-dashed opacity-50 md:h-28" />
          const iso = toISO(y, m, d), x = days[iso], ml = d === 1 ? <span className="font-semibold max-md:hidden"> {SHORT_MON(m)}</span> : null
          if (iso < today || !x) return <div key={iso} aria-label={d + " " + LAO_MONTHS[m] + " · ຜ່ານມາແລ້ວ"} className="flex h-[68px] min-w-0 flex-col rounded-xl border border-border bg-muted/60 p-1.5 text-xs text-muted-foreground md:h-28"><b>{d}{ml}</b></div>
          const dl = coverageDelta(days, iso, today), bad = goodWhen === "down" ? dl > 0 : dl < 0, good = dl !== 0 && !bad
          return (
            <button key={iso} type="button" data-d={iso} data-delta={dl} onClick={() => press(iso)}
              aria-label={d + " " + LAO_MONTHS[m] + " · " + x.count + " " + unit + (dl ? " · " + (dl > 0 ? "+" : "−") + Math.abs(dl) : "") + (x.changed ? " · ມີການປ່ຽນແປງ" : "")}
              className="relative flex h-[68px] min-w-0 flex-col items-stretch gap-1 overflow-hidden rounded-xl border border-input bg-card p-1.5 text-left transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-28">
              <span className="flex w-full items-center gap-1.5 text-xs">
                <b className={cn("whitespace-nowrap", iso === today && "inline-grid h-6 min-w-6 place-items-center rounded-full bg-foreground px-1.5 text-background")}>{d}{ml}</b>
                {x.night ? <span className="ml-auto inline-flex items-center gap-0.5 font-bold text-primary max-md:hidden dark:text-gold" title="ກາງຄືນບໍ່ມີຄົນ"><Moon className="size-3" aria-hidden />{x.night}</span> : null}
              </span>
              <span className={cn("inline-flex w-max max-w-full items-baseline gap-1 rounded-lg px-1.5 py-0.5", bad ? "bg-destructive/13 text-destructive-text" : good ? "bg-success/14 text-success-text" : "bg-muted text-foreground")}>
                <b className="text-base leading-tight tabular-nums md:text-xl">{x.count}</b><span className="text-xs font-semibold max-md:hidden">{unit}</span>
                {dl ? <em className="text-xs font-extrabold not-italic max-md:hidden">{(dl > 0 ? "+" : "−") + Math.abs(dl)}</em> : null}
              </span>
              {x.changed && <span aria-hidden data-slot="change-dot" className="absolute bottom-2 right-2 size-1.5 rounded-full bg-gold" />}
            </button>
          )
        })}
      </div>
      {renderDay && <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        {open && <FormDialogContent size="md" title={title(open)} description={(open === today ? "ມື້ນີ້ · " : "") + (days[open]?.count ?? 0) + " " + unit}>{renderDay(open)}</FormDialogContent>}
      </Dialog>}
    </section>
  )
}

/* ================================================================ D3 SamePersonMatchCard */
export type MatchLevel = "phone" | "likely" | "name"
export type MatchField = { label: string; mine: React.ReactNode; theirs: React.ReactNode; /** override the automatic equal check */ same?: boolean }
/** Same text after Lao normalisation, case and spaces ignored (for side-by-side fields). Pure. */
export const sameValue = (a: unknown, b: unknown) => typeof a === "string" && typeof b === "string" && !!a.trim() && normalizeLao(a).replace(/\s+/g, "").toLowerCase() === normalizeLao(b).replace(/\s+/g, "").toLowerCase()
const LEVEL: Record<MatchLevel, { v: "danger" | "warning" | "info"; t: string }> = { phone: { v: "danger", t: "ແນ່ນອນ · ເບີດຽວກັນ" }, likely: { v: "warning", t: "ອາດແມ່ນຄົນດຽວກັນ" }, name: { v: "info", t: "ຊື່ດຽວກັນ" } }

/**
 * Use when a new form may describe someone already in the system (same phone, or same name + birth date): the record
 * with photo, a level chip, what matched, an optional side-by-side of the fields, and the two answers. For an exact
 * duplicate that must block saving use Alert + Button disabledReason instead.
 */
export function SamePersonMatchCard({ level, title, name, code, photo, lines, why, chips, fields, mineLabel = "ຟອມນີ້", theirsLabel = "ໃນລະບົບ", danger, onSame, onDifferent, sameLabel = "ແມ່ນຄົນນີ້", differentLabel = "ບໍ່ແມ່ນ", decided, className }: {
  level: MatchLevel
  /** "ເບີນີ້ເປັນຂອງພະນັກງານເກົ່າ" */ title: React.ReactNode
  name: string; code?: string; photo?: string
  /** Status lines under the name (ອອກແລ້ວ 03/11 · ບ່ອນສຸດທ້າຍ…). */ lines?: React.ReactNode[]
  /** What matched: ["ຊື່", "ວັນເກີດ"] → "ກົງ: ຊື່ + ວັນເກີດ". */ why?: string[]
  chips?: React.ReactNode
  /** Side-by-side compare rows; equal values get a ✓. */ fields?: MatchField[]; mineLabel?: string; theirsLabel?: string
  /** Red card (a current employee / an exact phone). Default: level "phone". */ danger?: boolean
  onSame?: () => void; onDifferent?: () => void; sameLabel?: React.ReactNode; differentLabel?: React.ReactNode
  /** After the answer: shows a green "ກວດແລ້ວ" state instead of the buttons. */ decided?: "same" | "different" | null
  className?: string
}) {
  const red = danger ?? level === "phone", L = LEVEL[level], done = !!decided
  return (
    <div role="group" aria-label={typeof title === "string" ? title : undefined} data-slot="match-card" data-level={level}
      className={cn("grid min-w-0 grid-cols-[3rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-[14px] border px-3.5 py-3 leading-normal text-foreground",
        done ? "border-success/45 bg-[color-mix(in_oklab,var(--success)_7%,var(--card))]" : red ? "border-destructive/45 bg-[color-mix(in_oklab,var(--destructive)_6%,var(--card))]" : "border-warning/50 bg-[color-mix(in_oklab,var(--warning)_9%,var(--card))]", className)}>
      <div className={cn("col-span-full flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm font-bold [&>svg]:size-4 [&>svg]:shrink-0", done ? "text-success-text" : red ? "text-destructive-text" : "text-warning-text")}>
        {level === "phone" ? <Phone aria-hidden /> : red ? <TriangleAlert aria-hidden /> : <Users aria-hidden />}<span className="min-w-0">{title}</span>
        {done ? <Badge variant="success">ກວດແລ້ວ · {decided === "same" ? "ແມ່ນ" : "ບໍ່ແມ່ນ"}</Badge> : <Badge variant={L.v}>{L.t}</Badge>}
      </div>
      {photo ? <img src={photo} alt="" className="h-16 w-12 rounded-[4px] border object-cover" /> : <Avatar name={name} size={48} />}
      <div className="min-w-0">
        <b className="block break-words text-base">{name}</b>
        {code && <small className="block font-mono text-sm">{code}</small>}
        {lines?.map((l, i) => <small key={i} className="block break-words text-sm">{l}</small>)}
        {why?.length ? <small className="block text-sm font-bold">ກົງ: {why.join(" + ")}</small> : null}
        {chips && <div className="mt-1 flex flex-wrap gap-1.5">{chips}</div>}
      </div>
      {fields?.length ? (
        <table className="col-span-full mt-1 w-full table-fixed border-collapse overflow-hidden rounded-xl bg-card text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="w-[28%] px-2 py-1.5 font-semibold" /><th className="px-2 py-1.5 font-semibold">{mineLabel}</th><th className="px-2 py-1.5 font-semibold">{theirsLabel}</th></tr></thead>
          <tbody>{fields.map((f) => { const eq = f.same ?? sameValue(f.mine, f.theirs); return (
            <tr key={f.label} data-same={eq || undefined} className="border-t">
              <th scope="row" className="px-2 py-1.5 text-left text-xs font-semibold text-muted-foreground">{f.label}</th>
              <td className="break-words px-2 py-1.5">{f.mine}</td>
              <td className={cn("break-words px-2 py-1.5", eq && "font-semibold text-success-text")}>{f.theirs}{eq && <Check className="ml-1 inline size-3.5" aria-label="ກົງກັນ" />}</td>
            </tr>) })}</tbody>
        </table>) : null}
      {!done && (onSame || onDifferent) && <div className="col-span-full mt-1 flex flex-wrap gap-2">
        {onSame && <Button variant={red ? "outline" : "gold"} onClick={onSame}><RotateCcw aria-hidden />{sameLabel}</Button>}
        {onDifferent && <Button variant="outline" onClick={onDifferent}>{differentLabel}</Button>}
      </div>}
    </div>
  )
}

/* ================================================================ D4 IdDocSlots */
export type IdDocType = { type: string; name: string; placeholder?: string; hasExpiry?: boolean }
export type IdDoc = { no: string; expires?: string | null; /** image URL (thumb + Lightbox) */ src?: string; pdf?: boolean; fileName?: string }
export type IdDocValue = Record<string, IdDoc | null | undefined>
/** The 3 identity documents in slot order (any ONE valid is enough). */
export const ID_DOC_TYPES: IdDocType[] = [
  { type: "1", name: "ບັດປະຈຳໂຕ", placeholder: "ເຊັ່ນ 01-123456", hasExpiry: true },
  { type: "2", name: "ໜັງສືຜ່ານແດນ", placeholder: "ເຊັ່ນ P1234567", hasExpiry: true },
  { type: "3", name: "ສຳມະໂນຄົວ", placeholder: "ເລກທີປື້ມສຳມະໂນຄົວ", hasExpiry: false },
]
/** expired · soon (≤ 30 days) · ok (or no expiry). Pure. */
export function idDocStatus(expires: string | null | undefined, today = todayISO(), soonDays = 30): "ok" | "soon" | "expired" {
  if (!expires) return "ok"; if (expires < today) return "expired"; return expires <= addDays(today, soonDays) ? "soon" : "ok"
}
/** How many documents are usable today. Pure. */
export const idDocValidCount = (v: IdDocValue, today = todayISO()) => Object.values(v).filter((d) => d && idDocStatus(d.expires, today) !== "expired").length
const fmtD = (iso: string) => { const p = parseISO(iso); return p ? String(p.d).padStart(2, "0") + "/" + String(p.m + 1).padStart(2, "0") + "/" + p.y : iso }
const DocChip = ({ exp, today }: { exp?: string | null; today: string }) => { const s = idDocStatus(exp, today); return s === "expired" ? <Badge variant="danger">ໝົດອາຍຸ</Badge> : s === "soon" ? <Badge variant="warning">ໃກ້ໝົດອາຍຸ</Badge> : <Badge variant="success">ໃຊ້ໄດ້</Badge> }

/**
 * Use for the identity documents of a person: 3 fixed slots (ບັດປະຈຳໂຕ · ໜັງສືຜ່ານແດນ · ສຳມະໂນຄົວ), each add / replace
 * (Dropzone + number + expiry), view (Lightbox) and remove (ConfirmDialog, safe button focused, undo toast).
 * readOnly = view only. For any other attachments use Dropzone + FileItem instead.
 */
export function IdDocSlots({ value, onChange, types = ID_DOC_TYPES, readOnly, owner, today = todayISO(), header = true, onEdit, className }: {
  value: IdDocValue; onChange?: (type: string, doc: IdDoc | null) => void
  types?: IdDocType[]; readOnly?: boolean
  /** Whose documents ("ສົມພອນ"): used in the delete question. */ owner?: string; today?: string
  /** Block head with icon, "ຕ້ອງມີຢ່າງໜ້ອຍ 1 ໃນ 3 ປະເພດ" and the ✓ ມີແລ້ວ N chip. */ header?: boolean
  /** readOnly: shows one ແກ້ໄຂ button in the head. */ onEdit?: () => void; className?: string
}) {
  const [edit, setEdit] = React.useState<string | null>(null)
  const [ask, setAsk] = React.useState<string | null>(null)
  const [view, setView] = React.useState<number | null>(null)
  const n = idDocValidCount(value, today)
  const pics = types.map((t) => ({ t, d: value[t.type] })).filter((x) => x.d?.src)
  const del = (t: IdDocType) => { const old = value[t.type]; onChange?.(t.type, null); setAsk(null); toast("ລຶບ" + t.name + "ແລ້ວ", { action: { label: "ຍ້ອນຄືນ", onClick: () => onChange?.(t.type, old ?? null) } }) }
  const askT = types.find((t) => t.type === ask)
  return (
    <div data-slot="id-doc-slots" className={cn("grid min-w-0 gap-3", className)}>
      {header && <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted [&_svg]:size-5"><IdCard aria-hidden /></span>
        <div className="min-w-0 flex-[1_1_12rem] leading-normal"><b className="block text-base font-semibold">ເອກະສານຢືນຢັນຕົວຕົນ</b><small className="block text-sm text-muted-foreground">ຕ້ອງມີຢ່າງໜ້ອຍ 1 ໃນ {types.length} ປະເພດ</small></div>
        {n ? <Badge variant="success">✓ ມີແລ້ວ {n}</Badge> : <Badge variant="danger">ຍັງບໍ່ມີ</Badge>}
        {readOnly && onEdit && <Button variant="outline" onClick={onEdit}>ແກ້ໄຂ</Button>}
      </div>}
      <div className="grid min-w-0 gap-3">
        {types.map((t) => {
          const d = value[t.type]
          if (edit === t.type && !readOnly) return <DocEditor key={t.type} t={t} old={d ?? null} onCancel={() => setEdit(null)} onKeep={(x) => { onChange?.(t.type, x); setEdit(null); toast.success((d ? "ປ່ຽນ" : "ເພີ່ມ") + t.name + "ແລ້ວ") }} />
          if (!d) return (
            <div key={t.type} data-slot="id-doc-slot" data-empty="" className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] border border-dashed bg-muted/45 p-3">
              <b className="text-base font-semibold">{t.name} <span className="font-medium text-muted-foreground">· ຍັງບໍ່ມີ</span></b>
              {!readOnly && <Button variant="outline" aria-label={"ເພີ່ມ" + t.name} onClick={() => setEdit(t.type)}><Upload aria-hidden />ເພີ່ມ</Button>}
            </div>)
          const pi = pics.findIndex((x) => x.t.type === t.type)
          return (
            <div key={t.type} data-slot="id-doc-slot" className="grid min-w-0 grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 rounded-[14px] border bg-card p-3 md:grid-cols-[5.5rem_minmax(0,1fr)_auto]">
              <button type="button" aria-label={"ເບິ່ງ" + t.name} disabled={pi < 0} onClick={() => setView(pi)} className="relative grid h-[58px] w-[88px] cursor-zoom-in place-items-center overflow-hidden rounded-[4px] border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default">
                {d.src ? <img src={d.src} alt="" className="size-full object-cover" /> : <FileText className="size-6 text-muted-foreground" aria-hidden />}
                {d.pdf && <i className="absolute bottom-1 right-1 rounded-md bg-card px-1.5 text-xs font-bold not-italic">PDF</i>}
              </button>
              <div className="min-w-0 leading-normal"><b className="block break-words text-base font-semibold">{t.name} <span className="tabular-nums">{d.no}</span></b>
                <small className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">{d.expires ? "ໝົດ " + fmtD(d.expires) : "ບໍ່ມີວັນໝົດອາຍຸ"}<DocChip exp={d.expires} today={today} /></small></div>
              <div className="col-span-full flex flex-wrap justify-end gap-2 md:col-span-1 [&>button]:flex-[1_1_auto] md:[&>button]:flex-none">
                <Button variant="outline" aria-label={"ເບິ່ງ" + t.name} disabled={pi < 0} onClick={() => setView(pi)}><Eye aria-hidden />ເບິ່ງ</Button>
                {!readOnly && <><Button variant="outline" aria-label={"ປ່ຽນ" + t.name} onClick={() => setEdit(t.type)}><RotateCcw aria-hidden />ປ່ຽນ</Button>
                  <Button variant="outline" aria-label={"ລຶບ" + t.name} className="text-destructive" onClick={() => setAsk(t.type)}><Trash2 aria-hidden />ລຶບ</Button></>}
              </div>
            </div>)
        })}
      </div>
      {askT && <ConfirmDialog open={!!ask} onOpenChange={(o) => !o && setAsk(null)} tone="danger" confirmLabel="ລຶບ" cancelLabel="ກັບຄືນ"
        title={"ລຶບ" + askT.name + (owner ? "ຂອງ " + owner : "") + "?"} description={askT.name + " " + (value[askT.type]?.no ?? "") + " ຈະຖືກເອົາອອກ · ໄຟລ໌ຍັງເກັບໄວ້ໃນປະຫວັດ"} onConfirm={() => del(askT)}>
        {n === 1 && idDocStatus(value[askT.type]?.expires, today) !== "expired" ? <p className="font-semibold text-destructive-text">ຫຼັງລຶບຈະບໍ່ມີເອກະສານທີ່ໃຊ້ໄດ້</p> : null}
      </ConfirmDialog>}
      <Lightbox images={pics.map((x) => ({ src: x.d!.src!, caption: x.t.name + " " + x.d!.no }))} index={view} onIndex={setView} onClose={() => setView(null)} />
    </div>
  )
}
function DocEditor({ t, old, onCancel, onKeep }: { t: IdDocType; old: IdDoc | null; onCancel: () => void; onKeep: (d: IdDoc) => void }) {
  const [no, setNo] = React.useState(old?.no ?? ""), [exp, setExp] = React.useState(old?.expires ?? "")
  const [file, setFile] = React.useState<File | null>(null), [err, setErr] = React.useState<{ no?: string; exp?: string }>({})
  const id = React.useId().replace(/[^\w-]/g, "")
  const keep = () => {
    const e: { no?: string; exp?: string } = {}
    if (no.trim().length < 3) e.no = "ໃສ່ເລກທີ (3 ຕົວຂຶ້ນໄປ)"
    if (t.hasExpiry && !exp) e.exp = "ໃສ່ວັນໝົດອາຍຸ"
    setErr(e); if (e.no || e.exp) return
    const pdf = file ? /pdf/i.test(file.type) || /\.pdf$/i.test(file.name) : !!old?.pdf
    const src = file && /^image\//.test(file.type) && typeof URL !== "undefined" && URL.createObjectURL ? URL.createObjectURL(file) : file ? undefined : old?.src
    onKeep({ no: no.trim(), expires: t.hasExpiry ? exp : null, pdf, src, fileName: file?.name ?? old?.fileName })
  }
  return (
    <div data-slot="id-doc-slot" data-open="" className="grid min-w-0 gap-3 rounded-[14px] border border-dashed bg-card p-3">
      <b className="text-base font-semibold">{t.name}{old && <span className="font-medium text-muted-foreground"> · ປ່ຽນ</span>}</b>
      <Field label="ຮູບ ຫຼື PDF" optional><Dropzone accept="image/*,application/pdf" multiple={false} maxSize={10 * 1024 * 1024} hint="ຮູບ JPG / PNG ຫຼື PDF · ບໍ່ເກີນ 10 MB"
        onFiles={(f) => setFile(f[0] ?? null)} onReject={(_, r) => toast.error(r === "size" ? "ໄຟລ໌ໃຫຍ່ເກີນ 10 MB" : "ຮັບແຕ່ຮູບ ຫຼື PDF")} files={file ? [file] : []} onRemove={() => setFile(null)} /></Field>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <Field label="ເລກທີ" htmlFor={id + "-no"} error={err.no}><Input id={id + "-no"} value={no} invalid={!!err.no} maxLength={40} autoComplete="off" placeholder={t.placeholder} onChange={(e) => setNo(e.target.value)} /></Field>
        <Field label="ວັນໝົດອາຍຸ" htmlFor={id + "-x"} error={err.exp}>{t.hasExpiry ? <DatePicker id={id + "-x"} value={exp || undefined} onChange={setExp} aria-invalid={!!err.exp} /> :
          <p className="flex min-h-11 items-center rounded-xl bg-muted px-3 text-sm text-muted-foreground">ບໍ່ຕ້ອງມີສຳລັບ{t.name}</p>}</Field>
      </div>
      <div className="flex flex-wrap justify-end gap-2"><Button variant="ghost" onClick={onCancel}>ຍົກເລີກ</Button><Button onClick={keep}><Check aria-hidden />ໃຊ້ເອກະສານນີ້</Button></div>
    </div>
  )
}

/* ================================================================ D5 SeatTicket */
export type TicketEnd = { label: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; /** gold title = the new place */ accent?: boolean; /** greyed placeholder ("ເລືອກຈຸດຍາມ") */ muted?: boolean }
export type TicketShift = { starts: string; ends: string; title: React.ReactNode; sub?: React.ReactNode }
export type TicketCell = { label: React.ReactNode; value: React.ReactNode; tone?: "ok" | "warn" | "bad" }
/** Hours on duty per day and the shortest rest between the shifts (null with one shift). Pure. */
export function ticketHours(shifts: { starts: string; ends: string }[]) {
  const hrs = Math.round(shifts.reduce((a, s) => a + shiftHours(s), 0) * 10) / 10
  if (shifts.length < 2) return { hours: hrs, rest: null as number | null }
  const T = shifts.map(span).sort((a, b) => a[0] - b[0])
  const gap = Math.min(...T.map((x, i) => (((T[(i + 1) % T.length][0] - x[1]) % 1440) + 1440) % 1440)) / 60
  return { hours: hrs, rest: Math.round(gap * 10) / 10 }
}
/** Straight-line km between two [lat, lng] points. Pure. */
export function kmBetween(a: [number, number], b: [number, number]) {
  const r = (x: number) => (x * Math.PI) / 180, dl = r(b[0] - a[0]), dn = r(b[1] - a[1])
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/**
 * Use for the seat "ticket" next to a map: where a guard works now (one end + shift rows) or a move (ຈາກ → ໄປ with the
 * distance), then a tear line and a stub of 2–3 cells (hours, rest, dates). floating = glass card over a map's top-left.
 * The map itself is MapView from @vks-kit/ui/map. For a read-only list of facts use Facts instead.
 */
export function SeatTicket({ from, to, mid, chip, shifts, stub, floating, className }: {
  /** Move: the old place. Omit for "where now" (one end). */ from?: TicketEnd
  to: TicketEnd
  /** Between the two ends: { value: "4.2 km", sub: "~9 ນາທີ" }. */ mid?: { value: React.ReactNode; sub?: React.ReactNode }
  /** Right of a single end ("2 ກະ"). */ chip?: React.ReactNode
  /** Shift rows (sun / moon picked from starts). */ shifts?: TicketShift[]
  stub?: TicketCell[]
  floating?: boolean; className?: string
}) {
  const End = ({ e, right }: { e: TicketEnd; right?: boolean }) => (
    <div className={cn("min-w-0 leading-normal", right && "text-right")}>
      <small className="block truncate text-xs font-bold text-muted-foreground">{e.label}</small>
      <b className={cn("block truncate text-base", e.accent && "text-[color-mix(in_oklab,var(--gold)_58%,var(--foreground))]", e.muted && "font-semibold text-muted-foreground")}>{e.title}</b>
      {e.sub && <span className="block truncate text-xs text-muted-foreground">{e.sub}</span>}
    </div>)
  return (
    <div data-slot="seat-ticket" className={cn("relative min-w-0 overflow-hidden rounded-[18px] border bg-card tabular-nums",
      floating ? "bg-card/92 shadow-[0_14px_30px_-16px_color-mix(in_oklab,var(--primary)_55%,transparent)] backdrop-blur-sm" : "shadow-[0_12px_28px_-18px_color-mix(in_oklab,var(--primary)_50%,transparent)]", className)}>
      <div className={cn("grid items-center gap-2.5 px-4 pb-3 pt-3.5", from ? "grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]" : "grid-cols-[minmax(0,1fr)_auto] items-start")}>
        {from ? <><End e={from} />
          <div className="flex min-w-[5.4rem] flex-col items-center gap-0.5 leading-normal"><b className="whitespace-nowrap text-base">{mid?.value ?? "·"}</b>
            <span aria-hidden className="relative my-1 block h-0.5 w-[86px] bg-[repeating-linear-gradient(90deg,var(--muted-foreground)_0_5px,transparent_5px_9px)]"><span className="absolute -left-[3px] -top-[3px] size-2 rounded-full bg-muted-foreground" /><ArrowRight className="absolute -right-2 -top-[7px] size-4 text-gold" /></span>
            <small className="whitespace-nowrap text-xs text-muted-foreground">{mid?.sub ?? "\u00a0"}</small></div>
          <End e={to} right /></> : <><End e={to} />{chip ?? null}</>}
      </div>
      {shifts?.length ? <div className="grid gap-0.5 px-4 pb-3">{shifts.map((s, i) => { const n = isNightShift(s.starts), I = n ? Moon : Sun; return (
        <div key={i} className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-2 py-1 leading-normal">
          <span className="grid size-7 place-items-center rounded-lg bg-muted" title={n ? "ກາງຄືນ" : "ກາງວັນ"}><I className={cn("size-4", n ? "text-primary dark:text-gold" : "text-warning")} aria-hidden /></span>
          <div className="min-w-0"><b className="block break-words text-sm">{s.title} · {s.starts}–{s.ends}</b>{s.sub && <small className="block text-xs text-muted-foreground">{s.sub}</small>}</div>
        </div>) })}</div> : null}
      {stub?.length ? <>
        <div aria-hidden className="relative mx-3.5 border-t-[1.5px] border-dashed before:absolute before:-left-[25px] before:-top-2.5 before:size-5 before:rounded-full before:border before:bg-background after:absolute after:-right-[25px] after:-top-2.5 after:size-5 after:rounded-full after:border after:bg-background" />
        <div className="grid gap-2 px-4 pb-3 pt-2.5" style={{ gridTemplateColumns: "repeat(" + stub.length + ",minmax(0,1fr))" }}>
          {stub.map((c, i) => <div key={i} className="min-w-0 leading-normal"><small className="block truncate text-xs font-bold text-muted-foreground">{c.label}</small>
            <b className={cn("block truncate text-sm", c.tone === "ok" && "text-success-text", c.tone === "warn" && "text-warning-text", c.tone === "bad" && "text-destructive-text")}>{c.value}</b></div>)}
        </div></> : null}
    </div>
  )
}

/* ================================================================ D6 ProfileTop */
export type ProfileContact = { kind: "phone" | "emergency" | "home"; label: React.ReactNode; value?: React.ReactNode; /** a number: shown copyable, with the WhatsApp button */ phone?: string | string[] }
const CK = { phone: { I: Phone, c: "bg-success/14 text-success-text" }, emergency: { I: Siren, c: "bg-destructive/12 text-destructive-text" }, home: { I: House, c: "bg-muted text-muted-foreground" } }
const copy = (t: string, what: string) => { try { void navigator.clipboard?.writeText(t) } catch { /* no clipboard */ } toast("ສຳເນົາ" + what + "ແລ້ວ · " + t) }
const CopyText = ({ text, what }: { text: string; what: string }) => (
  <button type="button" onClick={() => copy(text, what)} title="ກົດເພື່ອສຳເນົາ" aria-label={"ສຳເນົາ" + what + " " + text} className="inline-flex min-h-11 min-w-11 items-center whitespace-nowrap rounded-md font-bold tabular-nums hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:text-gold">{text}</button>)

/**
 * Use for the top of an employee profile: a photo card (main photo + thumbnails, Lightbox) with name, copyable code, one
 * chip row, start / tenure line, the ⋯ menu slot and the contact lines (phone + WhatsApp, emergency, lodging), plus the
 * current-seat card (a SeatTicket over a MapView). For a generic person page use ProfileView instead.
 */
export function ProfileTop({ name, nickname, code, photos = [], onPhoto, onPhotos, chips, meta, more, contacts = [], seat, seatTitle = "ຈຸດຍາມ ແລະ ແຜນທີ່", className }: {
  name: string; nickname?: string; code?: string
  /** The photos in slot order. 0.9.3: an entry without src is an EMPTY slot (shown only with onPhoto), e.g. [{ src, caption: "ຊຸດ VKS" }, { caption: "ເສື້ອທຳມະດາ" }]. */
  photos?: { src?: string | null; caption?: string }[]
  /**
   * 0.9.3: photo controls (HR mockup pfPhotos): a camera button on the photo (change the one shown), an empty slot = initials +
   * "ໃສ່ຮູບ…", a slot switch on the photo (captions), "n/N" + ⊕ under the thumbnails (first empty slot). Gets the slot index.
   */
  onPhoto?: (index: number) => void
  /** 0.9.3: ⤢ / a tap on a photo opens your photo manager (all photos, history) instead of the Lightbox. */
  onPhotos?: () => void
  /** ONE row of status chips (type, status, period…). */ chips?: React.ReactNode
  /** "ເລີ່ມວຽກ 01/03/2025" · "ອາຍຸງານ 1 ປີ 9 ເດືອນ" */ meta?: { label: React.ReactNode; value: React.ReactNode }[]
  /** The ⋯ menu (Menu + MenuTrigger as an IconButton). */ more?: React.ReactNode
  contacts?: ProfileContact[]
  /** Current-seat card body: a SeatTicket (floating) over a MapView, or a "ບໍ່ມີຈຸດ" line. Omit to hide the card. */ seat?: React.ReactNode
  seatTitle?: React.ReactNode; className?: string
}) {
  const [main, setMain] = React.useState(0), [view, setView] = React.useState<number | null>(null)
  const edit = !!onPhoto
  // without controls an empty slot is not a slot: show the filled ones only (0.9.2 behaviour)
  const slots = edit ? photos : photos.filter((p) => !!p.src)
  const filled = slots.map((p, i) => ({ p, i })).filter((x) => !!x.p.src)
  const cur = slots[Math.min(main, Math.max(0, slots.length - 1))], at = Math.min(main, Math.max(0, slots.length - 1))
  const pics = filled.map((x) => ({ src: x.p.src!, caption: x.p.caption }))
  const open = () => { if (!cur?.src) { if (edit) onPhoto!(at); return } if (onPhotos) onPhotos(); else setView(filled.findIndex((x) => x.i === at)) }
  const firstEmpty = slots.findIndex((p) => !p.src)
  const ini = Array.from(name.replace(/\s+/g, "")).slice(0, 2).join("")
  return (
    <div data-slot="profile-top" className={cn("grid min-w-0 gap-4", seat && "xl:grid-cols-[minmax(0,40rem)_minmax(0,1fr)]", className)}>
      <section aria-label="ພະນັກງານ" className="grid min-w-0 gap-5 rounded-2xl border bg-card p-4 sm:grid-cols-[12rem_minmax(0,1fr)] md:p-5 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-2">
          <div data-slot="profile-photo" className="group/ph relative aspect-[4/5] w-full max-w-60 max-sm:max-w-40">
            <button type="button" disabled={!cur?.src && !edit} onClick={open} aria-label={cur?.src ? "ເບິ່ງຮູບ " + name : edit ? "ໃສ່ຮູບ" + (cur?.caption ?? "") : "ເບິ່ງຮູບ " + name}
              className={cn("grid size-full place-items-center overflow-hidden rounded-[4px] border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default", cur?.src ? "cursor-zoom-in" : edit && "cursor-pointer")}>
              {cur?.src ? <img src={cur.src} alt={cur.caption ? name + " · " + cur.caption : ""} className="size-full object-cover" />
                : edit ? <span className="flex flex-col items-center gap-2 px-2 text-center leading-normal"><span aria-hidden className="grid size-16 place-items-center rounded-full bg-card text-xl font-bold text-muted-foreground">{ini}</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary dark:text-gold"><ImagePlus className="size-4" aria-hidden />ໃສ່ຮູບ{cur?.caption ?? ""}</span></span>
                : <Avatar name={name} size={96} />}
            </button>
            {edit && <div className="absolute right-2 top-2 flex gap-1.5 transition-opacity duration-200 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/ph:opacity-100 [@media(hover:hover)]:group-focus-within/ph:opacity-100">
              {cur?.src && <IconButton variant="outline" label={onPhotos ? "ຈັດການຮູບ" : "ເບິ່ງເຕັມ"} icon={<Maximize2 />} onClick={open} className="bg-card/90" />}
              <IconButton variant="outline" label={cur?.src ? "ປ່ຽນຮູບ" : "ໃສ່ຮູບ"} icon={<Camera />} onClick={() => onPhoto!(at)} className="bg-card/90" />
            </div>}
            {edit && slots.length > 1 && <div role="radiogroup" aria-label="ປະເພດຮູບ" className="absolute inset-x-2 bottom-2 flex rounded-xl bg-card/90 p-1 shadow-sm">
              {slots.map((p, i) => <button key={i} type="button" role="radio" aria-checked={i === at} onClick={() => setMain(i)}
                className={cn("min-h-11 min-w-0 flex-1 truncate rounded-lg px-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === at ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{p.caption ?? "ຮູບ " + (i + 1)}</button>)}
            </div>}
          </div>
          {(filled.length > 1 || (edit && slots.length > 0)) && <div className="flex items-center gap-1.5">
            {filled.slice(0, 4).map(({ p, i }) =>
              <button key={i} type="button" aria-label={(p.caption ?? "ຮູບ " + (i + 1))} aria-pressed={i === at} onClick={() => setMain(i)}
                className={cn("size-11 overflow-hidden rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === at && "ring-2 ring-gold")}><img src={p.src!} alt="" className="size-full object-cover" /></button>)}
            {edit && <span className="text-xs tabular-nums text-muted-foreground" aria-label={"ຮູບ " + filled.length + " ຈາກ " + slots.length}>{filled.length}/{slots.length}</span>}
            {edit && firstEmpty >= 0 && <IconButton variant="outline" label="ເພີ່ມຮູບ" icon={<Plus />} onClick={() => { setMain(firstEmpty); onPhoto!(firstEmpty) }} />}
          </div>}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1 leading-normal">
              <h2 className="break-words text-2xl font-extrabold leading-snug">{name}{nickname && <span className="text-lg font-semibold text-muted-foreground"> ({nickname})</span>}</h2>
              {code && <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><IdCard className="size-4" aria-hidden />ລະຫັດ <span className="text-sm text-foreground"><CopyText text={code} what="ລະຫັດ" /></span></p>}
              {chips && <div className="mt-2 flex flex-wrap gap-1.5">{chips}</div>}
              {meta?.length ? <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">{meta.map((x, i) => <React.Fragment key={i}>{i > 0 && <span aria-hidden>·</span>}<span>{x.label} <b className="text-foreground">{x.value}</b></span></React.Fragment>)}</p> : null}
            </div>
            {more}
          </div>
          {contacts.length > 0 && <ul aria-label="ຕິດຕໍ່" className="m-0 flex list-none flex-col gap-3.5 p-0">{contacts.map((c, i) => { const K = CK[c.kind], ph = c.phone ? ([] as string[]).concat(c.phone).filter(Boolean) : []; return (
            <li key={i} data-kind={c.kind} className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-start gap-3">
              <span className={cn("mt-0.5 grid size-9 place-items-center rounded-xl [&_svg]:size-5", K.c)}><K.I aria-hidden /></span>
              <div className="min-w-0 leading-normal"><small className="block break-words text-xs font-semibold text-muted-foreground">{c.label}</small>
                {ph.length ? <span className="flex flex-wrap items-center gap-x-3 gap-y-1">{ph.map((p) => <CopyText key={p} text={p} what="ເບີ" />)}{c.kind === "phone" && <ContactActions phone={ph[0]} />}</span>
                  : <b className="block break-words text-sm">{c.value ?? "—"}</b>}</div>
            </li>) })}</ul>}
        </div>
      </section>
      {seat && <section aria-label={typeof seatTitle === "string" ? seatTitle : "ຈຸດຍາມ"} className="relative min-h-[17.5rem] min-w-0 overflow-hidden rounded-2xl border bg-card">
        <h3 className="absolute right-3 top-3 z-[600] inline-flex items-center gap-1.5 rounded-full bg-card/92 px-3 py-1 text-xs font-bold shadow-sm"><MapPin className="size-4" aria-hidden />{seatTitle}</h3>
        {seat}
      </section>}
      <Lightbox images={pics} index={view} onIndex={setView} onClose={() => setView(null)} />
    </div>
  )
}

/* ================================================================ D7 ReportHubRow */
/**
 * Use for one report in a reports hub: a 76 px row (icon tile, name, the headline number with its unit / sub line, a chip
 * row, chevron) that opens the report. Lay them out with grid gap-3 md:grid-cols-2. For a settings-style list use
 * ListGroup + ListRow instead; for a big KPI use StatCard.
 */
export function ReportHubRow({ icon, title, value, unit, sub, chips, onClick, href, className }: {
  icon: React.ReactNode; title: React.ReactNode
  /** The headline number (12) or short text. */ value?: React.ReactNode; unit?: React.ReactNode
  /** Rest of the line ("ເດືອນ 12/2026 · ຄ້າງ 3"). */ sub?: React.ReactNode
  /** Status chips on the right (≤ 2: Badge). */ chips?: React.ReactNode
  onClick?: () => void; href?: string; className?: string
}) {
  const cls = cn("group flex h-[76px] min-w-0 items-center gap-3 rounded-2xl border border-input bg-card px-4 text-left shadow-[0_1px_2px_color-mix(in_oklab,var(--primary)_6%,transparent)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-18px_color-mix(in_oklab,var(--primary)_45%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:hover:translate-y-0", className)
  const body = <>
    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary dark:text-gold [&_svg]:size-[22px]">{icon}</span>
    <span className="flex min-w-0 flex-1 flex-col leading-normal"><b className="truncate text-base">{title}</b>
      <span className="truncate text-sm text-muted-foreground">{value != null && <b className="text-base tabular-nums text-foreground">{value}</b>}{unit != null && <> {unit}</>}{sub != null && <>{value != null || unit != null ? " · " : ""}{sub}</>}</span></span>
    {chips && <span className="hidden shrink-0 flex-wrap justify-end gap-1 sm:flex">{chips}</span>}
    <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
  </>
  return href ? <a data-slot="report-hub-row" href={href} className={cls}>{body}</a> : <button data-slot="report-hub-row" type="button" onClick={onClick} className={cls}>{body}</button>
}


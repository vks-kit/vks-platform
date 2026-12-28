import * as React from "react"
import { Popover } from "radix-ui"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "../lib/cn"
import { LAO_MONTHS, LAO_WEEKDAYS, addMonths, formatLaoDate, inRange, monthCells, parseISO, todayISO, toISO, daysIn } from "../lib/date"
import { useIsMobile } from "../lib/use-media"
import { Sheet, SheetContent, SheetTitle, InSheetView, useInSheet } from "./overlay"
import { Button } from "./button"
import type { QuickDate } from "../lib/date-quick"

/**
 * 0.9: a per-day rule. Return a reason (shown as the day's tooltip / spoken label, and in a line under the calendar when
 * the day is pressed) or true to block without a reason; return false / "" / null / undefined to allow the day.
 */
export type DayRule = (iso: string) => string | boolean | null | undefined
const ruleReason = (rule: DayRule | undefined, iso: string): string | null => {
  const r = rule?.(iso)
  return r ? (typeof r === "string" ? r : "ເລືອກມື້ນີ້ບໍ່ໄດ້") : null
}

/** Use for an always-visible month grid (value 'YYYY-MM-DD'); for a field that opens a calendar use DatePicker instead. */
export function Calendar({ value, onChange, min, max, marked, isDisabled }: { value?: string; onChange: (iso: string) => void; min?: string; max?: string; marked?: string[]
  /** 0.9: block single days with a reason (Sundays, holidays, past days): see DayRule. */
  isDisabled?: DayRule }) {
  const sel = value ? parseISO(value) : null, now = parseISO(todayISO())!
  const [why, setWhy] = React.useState<string | null>(null)
  const [view, setViewRaw] = React.useState({ y: (sel ?? now).y, m: (sel ?? now).m })
  const [slide, setSlide] = React.useState<"next" | "prev" | null>(null)
  const setView = (v: { y: number; m: number }) => { setSlide(v.y * 12 + v.m > view.y * 12 + view.m ? "next" : "prev"); setViewRaw(v) }
  const today = todayISO()
  return (
    <div className="w-full max-w-[21rem] select-none">
      <div className="mb-2 flex items-center justify-between">
        <button aria-label="prev" className="vks-press flex size-11 items-center justify-center rounded-lg hover:bg-muted" onClick={() => setView(addMonths(view.y, view.m, -1))}><ChevronLeft className="size-5" /></button>
        <b key={view.y + "-" + view.m} className={slide === "next" ? "vks-month-next" : slide === "prev" ? "vks-month-prev" : undefined}>{LAO_MONTHS[view.m]} {view.y}</b>
        <button aria-label="next" className="vks-press flex size-11 items-center justify-center rounded-lg hover:bg-muted" onClick={() => setView(addMonths(view.y, view.m, 1))}><ChevronRight className="size-5" /></button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-muted-foreground">{LAO_WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}</div>
      <div key={view.y + "-" + view.m} className={cn("grid grid-cols-7 gap-y-1", slide === "next" && "vks-month-next", slide === "prev" && "vks-month-prev")} role="grid">
        {monthCells(view.y, view.m).map((d, i) => {
          if (!d) return <div key={i} />
          const iso = toISO(view.y, view.m, d), ok = inRange(iso, min, max), on = iso === value, blocked = ok ? ruleReason(isDisabled, iso) : null
          return (
            <button key={i} type="button" disabled={!ok} aria-disabled={blocked ? true : undefined} title={blocked ?? undefined}
              onClick={() => { if (blocked) { setWhy(blocked); return } setWhy(null); onChange(iso) }} aria-pressed={on} aria-label={blocked ? iso + " · " + blocked : iso}
              className={cn("relative mx-auto flex size-11 items-center justify-center rounded-full text-sm tabular-nums transition-colors disabled:opacity-30",
                blocked ? "cursor-not-allowed text-muted-foreground line-through decoration-muted-foreground/60 opacity-45" :
                on ? "vks-day-pick bg-primary font-bold text-primary-foreground shadow-[0_6px_14px_-6px_rgb(20_23_61/.6)]" : "hover:bg-muted", iso === today && !on && "ring-1 ring-gold")}>
              {d}{marked?.includes(iso) && <span className="absolute bottom-1 size-1 rounded-full bg-success" />}
            </button>
          )
        })}
      </div>
      {isDisabled && <p role="status" aria-live="polite" className={cn("mt-2 min-h-5 text-center text-xs leading-normal", why ? "text-destructive" : "text-muted-foreground")}>{why ?? ""}</p>}
    </div>
  )
}

function WheelCol({ items, index, onIndex }: { items: string[]; index: number; onIndex: (i: number) => void }) {
  const ref = React.useRef<HTMLDivElement>(null), H = 44
  React.useEffect(() => { ref.current?.scrollTo({ top: index * H }) }, [index])
  const t = React.useRef<number>(0)
  return (
    <div ref={ref} className="h-[220px] flex-1 snap-y snap-mandatory overflow-y-auto py-[88px] [scrollbar-width:none]"
      onScroll={(e) => { const el = e.currentTarget; clearTimeout(t.current); t.current = window.setTimeout(() => { const i = Math.round(el.scrollTop / H); if (i !== index) onIndex(Math.max(0, Math.min(items.length - 1, i))) }, 90) }}>
      {items.map((s, i) => <div key={s + i} className={cn("flex h-11 snap-center items-center justify-center text-lg tabular-nums", i === index ? "font-bold" : "text-muted-foreground")}>{s}</div>)}
    </div>
  )
}
/** Use for the phone form of the picker (three wheels in a bottom sheet); for desktop use Calendar or DatePicker instead. */
export function DateWheel({ value, onChange, min, max, isDisabled }: { value?: string; onChange: (iso: string) => void; min?: string; max?: string
  /** 0.9: a blocked day is not taken; its reason shows under the wheels. */
  isDisabled?: DayRule }) {
  const p = parseISO(value ?? todayISO())!, thisY = new Date().getFullYear()
  const years = Array.from({ length: 21 }, (_, i) => thisY - 10 + i)
  const [why, setWhy] = React.useState<string | null>(null)
  const set = (y: number, m: number, d: number) => {
    const iso = toISO(y, m, Math.min(d, daysIn(y, m))); if (!inRange(iso, min, max)) return
    const r = ruleReason(isDisabled, iso); setWhy(r); if (!r) onChange(iso)
  }
  return (
    <>
    <div className="relative flex">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 rounded-lg bg-muted/70" />
      <WheelCol items={Array.from({ length: daysIn(p.y, p.m) }, (_, i) => String(i + 1))} index={p.d - 1} onIndex={(i) => set(p.y, p.m, i + 1)} />
      <WheelCol items={LAO_MONTHS} index={p.m} onIndex={(i) => set(p.y, i, p.d)} />
      <WheelCol items={years.map(String)} index={Math.max(0, years.indexOf(p.y))} onIndex={(i) => set(years[i], p.m, p.d)} />
    </div>
    {isDisabled && <p role="status" aria-live="polite" className="mt-2 min-h-5 text-center text-sm leading-normal text-destructive">{why ?? ""}</p>}
    </>
  )
}

/** Quick-date chips row (0.9): one tap sets the date. A chip whose day is blocked by the rule is disabled with its reason. */
function QuickChips({ items, value, onPick, isDisabled, label }: { items: QuickDate[]; value?: string; onPick: (iso: string) => void; isDisabled?: DayRule; label?: string }) {
  return (
    <div role="group" aria-label={label ?? "ເລືອກໄວ"} className="flex flex-wrap gap-2">
      {items.map((q) => {
        const why = ruleReason(isDisabled, q.date), on = q.date === value
        return <button key={q.label + q.date} type="button" aria-pressed={on} disabled={!!why} title={why ?? q.date} onClick={() => onPick(q.date)}
          className={cn("vks-press h-11 shrink-0 rounded-full border px-3.5 text-sm font-semibold leading-normal transition-colors disabled:opacity-40 md:pointer-fine:h-9",
            on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-muted")}>{q.label}</button>
      })}
    </div>
  )
}

/** Same value drives both forms: popover calendar on desktop, wheel bottom-sheet on phone (inside a Dialog/Sheet on phone: a pushed view in the same sheet). For a from–to span use DateRangePicker instead. */
export function DatePicker({ value, onChange, min, max, placeholder = "ເລືອກວັນທີ", className, id, isDisabled, quickDates, quickDatesLabel, ...aria }: { value?: string; onChange: (iso: string) => void; min?: string; max?: string; placeholder?: string; className?: string; id?: string
  /** 0.9: block single days with a reason (Sundays: `(d) => isSunday(d) && "ວັນອາທິດບໍ່ມີການສຳພາດ"`). See DayRule. */
  isDisabled?: DayRule
  /** 0.9: one-tap chips under the field: todayYesterday(), midOrEndChips(notice, 3, 15) or your own { label, date }[]. */
  quickDates?: QuickDate[]
  /** 0.9: accessible name of the chip row. Default "ເລືອກໄວ". */
  quickDatesLabel?: string
  "aria-describedby"?: string; "aria-invalid"?: boolean | "true" | "false"
}) {
  const field = <DatePickerField value={value} onChange={onChange} min={min} max={max} placeholder={placeholder} className={className} id={id} isDisabled={isDisabled} {...aria} />
  if (!quickDates?.length) return field
  return <div className="grid min-w-0 gap-2">{field}<QuickChips items={quickDates} value={value} onPick={onChange} isDisabled={isDisabled} label={quickDatesLabel} /></div>
}

function DatePickerField({ value, onChange, min, max, placeholder, className, id, isDisabled, ...aria }: { value?: string; onChange: (iso: string) => void; min?: string; max?: string; placeholder: string; className?: string; id?: string; isDisabled?: DayRule; "aria-describedby"?: string; "aria-invalid"?: boolean | "true" | "false" }) {
  const mobile = useIsMobile(), nested = useInSheet(), [open, setOpen] = React.useState(false)
  const todayWhy = ruleReason(isDisabled, todayISO())
  const trigger = (
    <button id={id} type="button" {...aria} className={cn("vks-field flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-left text-sm focus-visible:outline-none focus-visible:border-ring data-[state=open]:border-ring aria-[invalid=true]:border-destructive", !value && "text-muted-foreground", className)} onClick={mobile ? () => setOpen(true) : undefined}>
      <span>{value ? formatLaoDate(value) : placeholder}</span><CalendarDays className="size-4 text-muted-foreground" /></button>
  )
  if (mobile && nested) return (
    <>{trigger}
      <InSheetView open={open} onBack={() => setOpen(false)} title={placeholder}>
        <div className="my-auto py-3"><DateWheel value={value} onChange={onChange} min={min} max={max} isDisabled={isDisabled} /></div>
        <div className="flex shrink-0 gap-2"><Button variant="outline" className="flex-1" disabledReason={todayWhy} onClick={() => { onChange(todayISO()); setOpen(false) }}>ມື້ນີ້</Button><Button className="flex-1" onClick={() => setOpen(false)}>ຕົກລົງ</Button></div>
      </InSheetView></>
  )
  if (mobile) return (
    <>{trigger}
      <Sheet open={open} onOpenChange={setOpen}><SheetContent side="bottom">
        <SheetTitle>{placeholder}</SheetTitle>
        <div className="my-3"><DateWheel value={value} onChange={onChange} min={min} max={max} isDisabled={isDisabled} /></div>
        <div className="flex gap-2"><Button variant="outline" className="flex-1" disabledReason={todayWhy} onClick={() => { onChange(todayISO()); setOpen(false) }}>ມື້ນີ້</Button><Button className="flex-1" onClick={() => setOpen(false)}>ຕົກລົງ</Button></div>
      </SheetContent></Sheet></>
  )
  return (
    <Popover.Root open={open} onOpenChange={setOpen} modal={nested}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal><Popover.Content sideOffset={6} align="start" collisionPadding={12} className="vks-panel z-50 max-h-[var(--radix-popover-content-available-height)] overflow-auto rounded-2xl border bg-popover p-3 shadow-[0_24px_60px_-20px_rgb(20_23_61/.45)]">
        <Calendar value={value} min={min} max={max} isDisabled={isDisabled} onChange={(v) => { onChange(v); setOpen(false) }} />
      </Popover.Content></Popover.Portal>
    </Popover.Root>
  )
}
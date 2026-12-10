import * as React from "react"
import { cn } from "../lib/cn"

/* 0.9 C9: the tenure track of the HR mockup (hr_v56_u41.js u9Track / u9Pack / u9Lay3, hr_v57_u46.js track): one bar from
   the start to the last day. Worked = navy, planned (after today) = grey, a short gap to the milestone = soft red, an early
   leave = soft amber, an extra (late) stretch = amber; ◆ milestone (ຄົບ 3 ເດືອນ), ○ agreed day, ● last day, | today.
   Names above, dates under (≤ 4 labels), packed by measuring so they never overlap or leave the card; a long tenure
   squeezes the old part into the first ~9 % behind a break mark. */

const DAY = 86400000
const ms = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))
const daysBetween = (a: string, b: string) => Math.round((ms(b) - ms(a)) / DAY)
const addDays = (d: string, n: number) => new Date(ms(d) + n * DAY).toISOString().slice(0, 10)

/** 0.9: a coloured stretch of the track. gap = short of the milestone (red), early = left before the agreed day (amber), extra = later than agreed (amber). */
export type TenureSpan = { from: string; to: string; tone: "gap" | "early" | "extra"; label?: string }
/** 0.9: a named point under / above the track. kind: start, end (filled dot), agreed (hollow dot), mark (◆ milestone), plain (label only). */
export type TenurePoint = { date: string; label: React.ReactNode; kind?: "start" | "end" | "agreed" | "mark" | "plain"; danger?: boolean; dateText?: string }

/**
 * 0.9: x (0–100 %) of every date on the track. Over longDays (150) from start to the last point the start..(old part) is
 * squeezed into 0–9 % and the rest spread over 14–100 % (break mark at 11.5 %), so recent days stay readable.
 */
export function tenureScale(start: string, dates: string[], today?: string, longDays = 150) {
  const all = dates.filter((d) => d && d > start).sort(), hi = all[all.length - 1] ?? start   // the start itself never counts as a recent point
  const long = daysBetween(start, hi) > longDays
  let lo: string | null = null
  if (long) { const rm = [...all, ...(today && today < hi ? [today] : [])].sort()[0]; lo = addDays(rm, -Math.max(10, Math.round(daysBetween(rm, hi) * 0.6))); if (lo <= start) lo = null }
  const x = (d: string) => {
    let v: number
    if (!lo) v = (daysBetween(start, d) / Math.max(1, daysBetween(start, hi))) * 100
    else if (d <= lo) v = (daysBetween(start, d) / Math.max(1, daysBetween(start, lo))) * 9
    else v = 14 + (daysBetween(lo, d) / Math.max(1, daysBetween(lo, hi))) * 86
    return Math.max(0, Math.min(100, v))
  }
  return { x, long: !!lo, lo, hi }
}

/**
 * 0.9: left edges (px) for labels centred at c (px) with width w, kept ≥ gap apart and inside 0..W: a left-to-right pass
 * pushes right, a right-to-left pass pulls back inside. Same algorithm as the mockup's u9Pack.
 */
export function packLabels(items: { c: number; w: number }[], W: number, gap = 8): number[] {
  const it = items.map((o, i) => ({ ...o, i, l: 0 })).sort((a, b) => a.c - b.c)
  let pr = -1e9
  for (const o of it) { o.l = Math.max(0, o.c - o.w / 2, pr + gap); pr = o.l + o.w }
  let nx = W + gap
  for (let k = it.length - 1; k >= 0; k--) { const o = it[k]; o.l = Math.min(o.l, nx - gap - o.w); nx = o.l }
  const out: number[] = []; for (const o of it) out[o.i] = Math.round(o.l); return out
}

const fdShort = (d: string, year?: boolean) => d.slice(8, 10) + "/" + d.slice(5, 7) + (year ? "/" + d.slice(0, 4) : "")

/**
 * Use for one person's time with the company on a leave / late-leave form: start → ◆ milestone → last day, with the short
 * gap, early or extra stretch coloured and at most 4 labels that never overlap. For a plain percent use Progress instead;
 * for a list of past events use Timeline instead.
 */
export function TenureTrack({ start, end, today, points, spans = [], label, longDays = 150, className }: {
  /** First working day (yyyy-mm-dd). */ start: string
  /** Last working day; without it the worked bar runs to today. */ end?: string
  /** Today (yyyy-mm-dd); default the device date. */ today?: string
  /** The labelled points (≤ 4 are shown: start first, then in the order given). Default: start + end. */ points?: TenurePoint[]
  spans?: TenureSpan[]
  /** Accessible summary of the bar ("ເລີ່ມ 10/09/2026 → 20/11/2026 · 2 ເດືອນ 11 ມື້"). */ label?: string
  longDays?: number; className?: string
}) {
  const now = today ?? new Date().toISOString().slice(0, 10)
  const P0 = points ?? [{ date: start, label: "ເລີ່ມ", kind: "start" as const }, ...(end ? [{ date: end, label: "ມື້ສຸດທ້າຍ", kind: "end" as const }] : [])]
  const P = (P0.some((p) => p.kind === "start") ? P0 : [{ date: start, label: "ເລີ່ມ", kind: "start" as const }, ...P0]).slice(0, 4)
  const sc = tenureScale(start, [end ?? now, ...P.map((p) => p.date), ...spans.flatMap((s) => [s.from, s.to])], now, longDays)
  const X = sc.x
  const lastWorked = end && end < now ? end : now
  const segs: { a: number; b: number; cls: string; key: string }[] = []
  const seg = (a: string, b: string, cls: string, key: string) => { const x1 = X(a), x2 = X(b); if (x2 > x1) segs.push({ a: x1, b: x2, cls, key }) }
  seg(start, lastWorked, "bg-primary", "w")
  if (end && end > now) seg(now, end, "bg-[color-mix(in_oklab,var(--muted-foreground)_38%,var(--muted))]", "p")
  const both = spans.length > 1
  const tone = { gap: "bg-[color-mix(in_oklab,var(--destructive)_17%,var(--card))]", early: "bg-[color-mix(in_oklab,var(--warning)_28%,var(--card))]", extra: "bg-[color-mix(in_oklab,var(--warning)_28%,var(--card))]" }
  spans.forEach((s, i) => seg(s.from, s.to, cn(tone[s.tone], both && (i === 0 ? "top-1/2" : "bottom-1/2")), "s" + i))
  const ptX = P.map((p) => X(p.date))

  const nm = React.useRef<HTMLDivElement>(null), dt = React.useRef<HTMLDivElement>(null), bar = React.useRef<HTMLDivElement>(null), xl = React.useRef<HTMLDivElement>(null)
  const [under, setUnder] = React.useState<boolean[]>([])
  const lay = React.useCallback(() => {
    const W = bar.current?.clientWidth ?? 0; if (!W) return
    // span labels: inside the bar when they fit, else in the row under it (both under when two spans are stacked)
    const sl = [...(bar.current?.querySelectorAll<HTMLElement>("[data-sl]") ?? [])]
    const u = sl.map((e) => { const sw = (+e.dataset.w! / 100) * W; return both || sw < 72 || e.offsetWidth + 8 > sw })
    sl.forEach((e, k) => { if (!u[k]) e.style.left = Math.round((+e.dataset.x! / 100) * W - e.offsetWidth / 2) + "px" })
    setUnder((o) => (o.length === u.length && o.every((v, k) => v === u[k]) ? o : u))
    for (const row of [nm.current, dt.current, xl.current]) {
      if (!row || row.hidden) continue
      const A = [...row.querySelectorAll<HTMLElement>(":scope > [data-x]")]
      const L = packLabels(A.map((e) => ({ c: (+e.dataset.x! / 100) * W, w: e.offsetWidth })), W)
      A.forEach((e, k) => { e.style.left = L[k] + "px" })
    }
  }, [both])
  React.useLayoutEffect(() => { lay() })
  React.useEffect(() => {
    let live = true
    document.fonts?.ready.then(() => { if (live) lay() })   // label widths change when the Lao web font arrives
    if (typeof ResizeObserver === "undefined" || !bar.current) return () => { live = false }
    const ro = new ResizeObserver(() => lay())
    for (const el of [bar.current, nm.current, dt.current]) if (el) { ro.observe(el); el.querySelectorAll(":scope > span").forEach((s) => ro.observe(s)) }
    return () => { live = false; ro.disconnect() }
  }, [lay])

  const spanLab = spans.map((s, i) => ({ s, i, x1: X(s.from), x2: X(s.to) })).filter((o) => o.s.label && o.x2 > o.x1)
  const anyUnder = spanLab.some((o, k) => under[k])
  const labCls = "absolute top-0 left-0 whitespace-nowrap text-xs leading-5"
  return (
    <div data-slot="tenure-track" data-long={sc.long || undefined} className={cn("min-w-0 tabular-nums", className)}>
      <div ref={nm} aria-hidden className="relative h-5">{P.map((p, i) => <span key={i} data-x={ptX[i].toFixed(2)} className={cn(labCls, "font-bold", p.danger ? "text-destructive" : "text-foreground")}>{p.label}</span>)}</div>
      <div ref={bar} role="img" aria-label={label ?? P.map((p) => (typeof p.label === "string" ? p.label + " " : "") + fdShort(p.date, true)).join(" · ")} className="relative my-1 h-[18px]">
        <div className="absolute inset-0 overflow-hidden rounded-full bg-muted">{segs.map((s) => <i key={s.key} className={cn("absolute inset-y-0", s.cls)} style={{ left: s.a.toFixed(2) + "%", width: (s.b - s.a).toFixed(2) + "%" }} />)}</div>
        {sc.long && <i data-slot="track-break" aria-hidden className="absolute -inset-y-[3px] left-[11.5%] z-[1] w-[7px] -translate-x-1/2 -skew-x-[18deg] bg-card" />}
        {now <= sc.hi && (!sc.lo || now >= sc.lo) && <i aria-hidden title={"ມື້ນີ້ " + fdShort(now, true)} className="absolute -inset-y-[3px] z-[1] w-0.5 -translate-x-1/2 rounded-sm bg-foreground/50" style={{ left: X(now).toFixed(2) + "%" }} />}
        {P.map((p, i) => p.kind === "mark" ? (!sc.lo || p.date >= sc.lo) && <i key={i} aria-hidden className="absolute top-1/2 z-[2] size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] border-2 border-card bg-gold" style={{ left: ptX[i].toFixed(2) + "%" }} />
          : p.kind === "agreed" ? <i key={i} aria-hidden className="absolute top-1/2 z-[2] size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-muted-foreground bg-card" style={{ left: ptX[i].toFixed(2) + "%" }} />
          : p.kind === "end" ? <i key={i} aria-hidden className="absolute top-1/2 z-[2] size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card bg-primary shadow-[0_0_0_1.5px_var(--primary)]" style={{ left: ptX[i].toFixed(2) + "%" }} /> : null)}
        {spanLab.map((o, k) => !under[k] && <em key={o.i} data-sl data-x={((o.x1 + o.x2) / 2).toFixed(2)} data-w={(o.x2 - o.x1).toFixed(2)}
          className={cn("absolute top-0 left-0 z-[1] whitespace-nowrap text-xs font-bold not-italic leading-[18px]", o.s.tone === "gap" ? "text-destructive" : "text-warning-text")}>{o.s.label}</em>)}
        {spanLab.map((o, k) => under[k] && <em key={"m" + o.i} data-sl data-x={((o.x1 + o.x2) / 2).toFixed(2)} data-w={(o.x2 - o.x1).toFixed(2)} aria-hidden className="invisible absolute top-0 left-0 whitespace-nowrap text-xs font-bold not-italic leading-[18px]">{o.s.label}</em>)}
      </div>
      <div ref={dt} aria-hidden className="relative h-5">{P.map((p, i) => <span key={i} data-x={ptX[i].toFixed(2)} className={cn(labCls, p.danger ? "text-destructive" : "text-muted-foreground")}>{p.dateText ?? fdShort(p.date, i === 0 && sc.long)}</span>)}</div>
      <div ref={xl} aria-hidden hidden={!anyUnder} className="relative mt-1 h-5">{spanLab.map((o, k) => under[k] && <span key={o.i} data-x={Math.max(0, Math.min(100, (o.x1 + o.x2) / 2)).toFixed(2)}
        className={cn(labCls, "rounded-full px-2 font-bold", o.s.tone === "gap" ? "bg-destructive/12 text-destructive" : "bg-warning/20 text-warning-text")}>{o.s.label}</span>)}</div>
    </div>
  )
}

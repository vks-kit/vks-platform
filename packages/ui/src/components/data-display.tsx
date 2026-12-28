import * as React from "react"
import { Avatar as AV, Progress as PG, Accordion as AC } from "radix-ui"
import { ArrowDownRight, ArrowLeftRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Star } from "lucide-react"
import { cn } from "../lib/cn"
import { fitScale } from "../lib/kit093"
import { useIndicator, Indicator } from "../lib/use-indicator"
import { useFlip } from "../lib/use-flip"

export const initials = (name: string) => {
  const s = name.trim(); if (!s) return "?"
  const p = s.split(/\s+/); return p.length > 1 ? (p[0][0] + p[1][0]).toUpperCase() : s.slice(0, 2).toUpperCase()
}
const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)!) >>> 0; return h }
const AV_TONES = ["vks-av-0", "vks-av-1", "vks-av-2", "vks-av-3", "vks-av-4", "vks-av-5"] as const
const STATUS = { online: "bg-success", away: "bg-warning", busy: "bg-destructive", offline: "bg-muted-foreground" } as const
export type AvatarStatus = keyof typeof STATUS

/**
 * Photo with a soft fade-in; falls back to initials on a colour picked from the name (same person = same colour).
 * ring = gold conic ring (supervisor / on duty). status = presence dot; "online" pulses unless the phone is in lite mode.
 */
export function Avatar({ name, src, size = 40, ring, status, className }: { name: string; src?: string; size?: number; ring?: boolean; status?: AvatarStatus; className?: string }) {
  const tone = AV_TONES[hash(name) % AV_TONES.length]
  const dot = Math.max(8, Math.round(size * 0.28))
  const inner = (
    <AV.Root className={cn("relative inline-flex size-full select-none items-center justify-center overflow-hidden rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/.25),inset_0_-1px_2px_rgb(0_0_0/.15)]", tone)}>
      {src && <AV.Image src={src} alt={name} className="vks-av-img size-full object-cover" />}
      <AV.Fallback className="font-bold leading-none tracking-tight" delayMs={src ? 400 : 0}>{initials(name)}</AV.Fallback>
    </AV.Root>
  )
  return (
    <span className={cn("relative inline-flex shrink-0 rounded-full", className)} style={{ width: size, height: size, fontSize: size * 0.38 }} title={name}>
      {ring ? <span className="vks-av-ring flex size-full rounded-full p-[2px]"><span className="flex size-full rounded-full bg-background p-[2px]">{inner}</span></span> : inner}
      {status && <span aria-label={status} className={cn("absolute bottom-0 right-0 rounded-full ring-2 ring-background", STATUS[status], status === "online" && "vks-status-live")} style={{ width: dot, height: dot }} />}
    </span>
  )
}

/** Overlapping stack. Shows max, then a "+N" chip. Fans out on hover (desktop). */
export function AvatarGroup({ people, max = 4, size = 36, tags = false, className }: { people: { name: string; src?: string; /** 0.9.3: short second part of the name tag, e.g. the post "ລານຈອດ". */ sub?: string }[]; max?: number; size?: number
  /** 0.9.3: hover (mouse), focus or tap (phone) an avatar: it lifts and a small tilted name tag springs up. */
  tags?: boolean; className?: string }) {
  const shown = people.slice(0, max), extra = people.length - shown.length
  const [open, setOpen] = React.useState<number | null>(null)
  return (
    <div role={tags ? "group" : undefined} className={cn("vks-av-group flex items-center", className)} aria-label={people.map((p) => p.name).join(", ")}>
      {shown.map((p, i) => tags ? (
        <button key={p.name + i} type="button" data-open={open === i || undefined} aria-label={p.sub ? p.name + " · " + p.sub : p.name}
          onClick={() => setOpen((o) => (o === i ? null : i))} onBlur={() => setOpen((o) => (o === i ? null : o))}
          className="vks-av-btn ring-2 ring-background focus-visible:outline-none" style={{ marginLeft: i ? -size * 0.3 : 0, ["--z" as string]: shown.length - i, ["--i" as string]: i } as React.CSSProperties}>
          <span className="vks-av-face rounded-full"><Avatar name={p.name} src={p.src} size={size} /></span>
          <span aria-hidden className="vks-av-tag rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold leading-normal text-background shadow-md">{p.name}{p.sub && <span className="font-normal opacity-75"> · {p.sub}</span>}</span>
        </button>
      ) : (
        <span key={p.name + i} className="rounded-full ring-2 ring-background" style={{ marginLeft: i ? -size * 0.3 : 0, zIndex: shown.length - i, ["--i" as string]: i } as React.CSSProperties}>
          <Avatar name={p.name} src={p.src} size={size} />
        </span>
      ))}
      {extra > 0 && <span className="relative flex items-center justify-center rounded-full bg-muted font-bold text-muted-foreground ring-2 ring-background" style={{ width: size, height: size, marginLeft: -size * 0.3, fontSize: size * 0.32, ["--i" as string]: shown.length } as React.CSSProperties}>+{extra}</span>}
    </div>
  )
}

/**
 * Profile row: avatar + name + sub line. Common in lists, headers, sidebars.
 * 0.9: variant="card" = the chosen-person card at the top of a person form: bordered card, name 16 px bold, meta line
 * (code · site), a status chip and a ປ່ຽນ button (onChange) that goes back to the picker.
 */
export function UserChip({ name, sub, src, status, ring, className, variant = "row", meta, chip, onChange, changeLabel = "ປ່ຽນ", danger }: {
  name: string; sub?: string; src?: string; status?: AvatarStatus; ring?: boolean; className?: string
  /** 0.9: "card" = chosen-person card. Default "row". */ variant?: "row" | "card"
  /** card: the line under the name (wins over sub); may hold a bold code. */ meta?: React.ReactNode
  /** card: status chip on the right (a Badge). */ chip?: React.ReactNode
  /** card: shows a ປ່ຽນ button that reopens the person picker. */ onChange?: () => void
  /** card: label of that button. Default "ປ່ຽນ". */ changeLabel?: React.ReactNode
  /** card: red edge (the person cannot be used for this form). */ danger?: boolean
}) {
  if (variant === "card") return (
    <div data-slot="person-card" className={cn("flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border-[1.5px] bg-card px-3.5 py-3 shadow-[0_2px_8px_color-mix(in_oklab,var(--primary)_6%,transparent)] sm:flex-nowrap",
      danger ? "border-destructive/35" : "border-border", className)}>
      <Avatar name={name} src={src} status={status} ring={ring} />
      <div className="min-w-0 flex-1 basis-[calc(100%-3.75rem)] leading-normal sm:basis-auto">
        <div className="truncate text-base font-bold">{name}</div>
        {(meta ?? sub) && <div className="truncate text-xs text-muted-foreground">{meta ?? sub}</div>}
      </div>
      {chip && <div className="shrink-0">{chip}</div>}
      {onChange && <button type="button" onClick={onChange}
        className="vks-press ml-auto inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-input bg-card px-3.5 text-sm font-semibold hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4">
        <ArrowLeftRight aria-hidden />{changeLabel}</button>}
    </div>
  )
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <Avatar name={name} src={src} status={status} ring={ring} />
      <div className="min-w-0 leading-snug"><div className="truncate font-semibold">{name}</div>{sub && <div className="truncate text-xs text-muted-foreground">{sub}</div>}</div>
    </div>
  )
}

/** Use for a linear percent bar (upload, form completion). For a circular gauge use ProgressRing instead; for numbered steps use StepProgress instead; for an indeterminate wait use Spinner instead. */
export function Progress({ value, max = 100, label, className }: { value: number; max?: number; label?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={cn("space-y-1", className)}>
      {label && <div className="flex justify-between text-xs font-semibold"><span>{label}</span><span>{Math.round(pct)}%</span></div>}
      <PG.Root value={pct} className="h-2.5 overflow-hidden rounded-full bg-muted">
        <PG.Indicator className="h-full rounded-full bg-success transition-transform duration-700 ease-[var(--ease-ios)]" style={{ transform: "translateX(-" + (100 - pct) + "%)" }} />
      </PG.Root>
    </div>
  )
}

/** Circular progress (patrol completion, shift time). Arc eases with the iOS curve. */
export function ProgressRing({ value, max = 100, size = 64, stroke = 6, label, tone = "success", className }: { value: number; max?: number; size?: number; stroke?: number; label?: React.ReactNode; tone?: "success" | "warning" | "danger" | "gold"; className?: string }) {
  const pct = Math.max(0, Math.min(1, value / max)), r = (size - stroke) / 2, c = 2 * Math.PI * r
  const col = { success: "var(--success)", warning: "var(--warning)", danger: "var(--destructive)", gold: "var(--gold)" }[tone]
  return (
    <div role="progressbar" aria-valuenow={Math.round(pct * 100)} aria-valuemin={0} aria-valuemax={100} className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle className="vks-ring-arc" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
      </svg>
      <span className="absolute text-sm font-bold tabular-nums">{label ?? Math.round(pct * 100) + "%"}</span>
    </div>
  )
}

/** Use for collapsible sections such as FAQs or grouped settings (Radix Accordion root; pass type="single" or "multiple"). For switching between peer views use Tabs instead; for a nested hierarchy use TreeView instead. */
export const Accordion = AC.Root
/** Use for one collapsible section inside Accordion (needs a unique value). For a static divider between items use Separator instead. */
export function AccordionItem({ className, ...p }: React.ComponentProps<typeof AC.Item>) { return <AC.Item className={cn("border-b", className)} {...p} /> }
/** Use for the tappable header row of an AccordionItem (chevron rotates). For a plain heading that never collapses use CardTitle instead. */
export function AccordionTrigger({ className, children, ...p }: React.ComponentProps<typeof AC.Trigger>) {
  return (
    <AC.Header><AC.Trigger className={cn("group flex min-h-12 w-full items-center justify-between gap-2 py-3 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} {...p}>
      {children}<ChevronDown className="vks-acc-chev size-4 shrink-0 text-muted-foreground" /></AC.Trigger></AC.Header>
  )
}
/** Use for the body that expands under an AccordionTrigger. For content in a popup use Popover or Sheet instead. */
export function AccordionContent({ className, children, ...p }: React.ComponentProps<typeof AC.Content>) {
  return <AC.Content className={cn("vks-acc overflow-hidden text-sm", className)} {...p}><div className="pb-3">{children}</div></AC.Content>
}

/** Read-only or tap-to-rate. 44 px targets when interactive. Tapping pops the stars in a ripple up to the chosen one; supports half stars when read-only. */
export function StarRating({ value, onChange, max = 5, size = "md", className }: { value: number; onChange?: (v: number) => void; max?: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const [burst, setBurst] = React.useState(0)
  const shown = hover ?? value
  const sz = { sm: "size-4", md: "size-6", lg: "size-8" }[size]
  return (
    <div className={cn("inline-flex", className)} role={onChange ? "radiogroup" : "img"} aria-label={value + " / " + max} onPointerLeave={() => setHover(null)}>
      {Array.from({ length: max }, (_, i) => {
        const fill = Math.max(0, Math.min(1, shown - i))
        const star = (
          <span key={onChange ? burst + "-" + i : i} className={cn("relative inline-block", onChange && burst > 0 && i < value && "vks-star")} style={{ ["--i" as string]: i } as React.CSSProperties}>
            <Star className={cn(sz, "text-muted-foreground/40")} strokeWidth={1.5} />
            {fill > 0 && <span className="absolute inset-0 overflow-hidden" style={{ width: fill * 100 + "%" }}><Star className={cn(sz, "fill-gold text-gold drop-shadow-[0_1px_2px_rgb(176_141_74/.45)]")} strokeWidth={1.5} /></span>}
          </span>
        )
        return onChange
          ? <button key={i} type="button" role="radio" aria-checked={i + 1 === value} aria-label={String(i + 1)} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i + 1)} onClick={() => { onChange(i + 1); setBurst((b) => b + 1) }} className="vks-star-btn flex size-11 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{star}</button>
          : star
      })}
    </div>
  )
}

export type TimelineItem = {
  id: string; time: string; title: React.ReactNode; detail?: React.ReactNode; tone?: "success" | "warning" | "danger" | "neutral" | "primary"
  /** 0.9: icon in a 28 px tinted circle instead of the dot (tint = tone). */
  icon?: React.ReactNode
  /** 0.9: group head (e.g. "ທັນວາ 2026"); a head row is shown where the value changes. Keep items sorted. */
  group?: string
  /** Audit trail: who did it (shown next to the time). */
  actor?: string
  /** Audit trail: changed fields, usually from diffFields(before, after). */
  changes?: { field: string; label: string; from: string; to: string }[]
}
/** Use for a vertical history of events (patrol log, status changes) and for an audit trail: add actor and changes (from diffFields) to show who changed which field from what to what. For a table of records use DataTable instead; for a live feed with read/unread use NotificationList instead. */
export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  const dot = { success: "bg-success", warning: "bg-warning", danger: "bg-destructive", neutral: "bg-muted-foreground", primary: "bg-primary" }
  const tint = { success: "bg-success/16 text-success-text", warning: "bg-warning/16 text-warning-text", danger: "bg-destructive/14 text-destructive-text", neutral: "bg-muted text-muted-foreground", primary: "bg-primary/14 text-primary" }
  const icons = items.some((x) => x.icon)
  return (
    <ol className={cn("relative space-y-4 border-l-2 border-border", icons ? "ml-3.5 pl-6" : "pl-5", className)}>
      {items.map((it, i) => (
        <React.Fragment key={it.id}>
        {it.group && it.group !== items[i - 1]?.group && (
          <li role="presentation" data-slot="timeline-head" className={cn("relative -mb-1 bg-card text-xs font-semibold leading-normal text-muted-foreground", icons ? "-ml-[2.375rem] pl-[2.375rem]" : "-ml-[1.375rem] pl-[1.375rem]", i > 0 && "pt-1")}>{it.group}</li>
        )}
        <li className="vks-fade-up relative" style={{ animationDelay: Math.min(i, 7) * 40 + "ms" }}>
          {it.icon
            ? <span aria-hidden className={cn("absolute -left-[39px] top-0 grid size-7 place-items-center rounded-full ring-4 ring-background [&_svg]:size-[15px]", tint[it.tone ?? "neutral"])}>{it.icon}</span>
            : <span className={cn("absolute top-1.5 size-3 rounded-full ring-4 ring-background", icons ? "-left-[31px]" : "-left-[27px]", dot[it.tone ?? "neutral"])} />}
          <div className="text-xs text-muted-foreground">{it.time}{it.actor && <> · <span className="font-semibold text-foreground">{it.actor}</span></>}</div>
          <div className="font-semibold leading-snug">{it.title}</div>
          {it.detail && <div className="text-sm text-muted-foreground">{it.detail}</div>}
          {it.changes && it.changes.length > 0 && (
            <dl className="mt-2 grid gap-1 rounded-lg bg-muted/60 px-3 py-2 text-sm leading-normal">
              {it.changes.map((c) => (
                <div key={c.field} className="flex flex-wrap items-baseline gap-x-2">
                  <dt className="text-muted-foreground">{c.label}</dt>
                  <dd className="flex flex-wrap items-baseline gap-x-1.5"><span className="text-muted-foreground line-through">{c.from}</span><span aria-hidden className="text-muted-foreground">→</span><span className="font-semibold">{c.to}</span></dd>
                </div>
              ))}
            </dl>
          )}
        </li>
        </React.Fragment>
      ))}
    </ol>
  )
}

/**
 * Dashboard number tiles: 2 per row on phone, 4 on desktop. Each tile has a tone accent line, optional icon chip,
 * trend pill (auto up/down from a leading "+" / "-" in hint, or set trend) and a faint sparkline (spark).
 * All new fields are optional, so the old { label, value, hint, tone } shape still works.
 */
export type KpiItem = { label: string; value: React.ReactNode; hint?: string; tone?: "success" | "warning" | "danger"; icon?: React.ReactNode; trend?: "up" | "down" | "flat"; spark?: number[]
  /** 0.9 slim: this number is a filter; the cell becomes a 44 px toggle button (aria-pressed = active). */
  filter?: string
  /** 0.9 slim: text after the number ("ຄົນ", "ກີບ"). label goes before it. */
  suffix?: string }
/**
 * Use for a row of 2-6 headline numbers at the top of a dashboard. For one big metric with a trend line use StatCard instead; for a chart use @vks-kit/ui/charts instead.
 * 0.9: variant="slim" = ONE line ≤ 48 px, no card (report pages): "label <b>n</b> suffix" cells; an item with filter is a
 * 44 px button that filters the list below (active / onFilter, press again to clear); a sum without filter stays plain text. Phone: scrolls sideways.
 */
export function KpiStrip({ items, className, variant = "tiles", active, onFilter, label }: {
  items: KpiItem[]; className?: string
  /** 0.9: "slim" = one inline line whose numbers act as filters. Default "tiles". */ variant?: "tiles" | "slim"
  /** slim: the filter that is on (null = none). */ active?: string | null
  /** slim: a filter cell was pressed; gets null when the active one is pressed again. */ onFilter?: (filter: string | null) => void
  /** slim: accessible name of the strip. */ label?: string
}) {
  const text = { success: "text-success", warning: "text-warning", danger: "text-destructive" }
  if (variant === "slim") return (
    <div role="group" aria-label={label} data-slot="kpi-slim" className={cn("-mx-2 flex max-h-12 min-w-0 items-center gap-x-1 overflow-x-auto [scrollbar-width:none] md:flex-wrap md:overflow-hidden", className)}>
      {items.map((k) => {
        const red = k.tone === "danger", inner = <>{k.label && <span>{k.label}</span>}<b className={cn("text-base font-bold tabular-nums", red ? "text-destructive-text" : k.tone === "warning" ? "text-warning-text" : k.tone === "success" ? "text-success-text" : "text-foreground")}>{k.value}</b>{k.suffix && <span>{k.suffix}</span>}</>
        const base = cn("inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-sm leading-normal", red ? "text-destructive-text" : "text-muted-foreground")
        if (!k.filter) return <span key={k.label + k.suffix} className={base}>{inner}</span>
        const on = active === k.filter
        return <button key={k.filter} type="button" aria-pressed={on} onClick={() => onFilter?.(on ? null : k.filter!)}
          className={cn(base, "vks-press cursor-pointer underline decoration-current/40 underline-offset-4 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on && "bg-primary/10 text-foreground")}>{inner}</button>
      })}
    </div>
  )
  const chip = { success: "bg-success/12 text-success", warning: "bg-warning/14 text-warning", danger: "bg-destructive/12 text-destructive" }
  const bar = { success: "bg-success", warning: "bg-warning", danger: "bg-destructive" }
  return (
    <div className={cn("grid grid-cols-2 gap-3 md:grid-cols-4", className)}>
      {items.map((k, i) => {
        const trend = k.trend ?? (k.hint?.startsWith("+") ? "up" : /^[-\u2212]/.test(k.hint ?? "") ? "down" : undefined)
        const t = k.tone
        const sp = k.spark && k.spark.length > 1 ? k.spark : null
        let d = "", area = ""
        if (sp) {
          const mn = Math.min(...sp), mx = Math.max(...sp), r = mx - mn || 1
          const pts = sp.map((v, j) => [(j / (sp.length - 1)) * 100, 26 - ((v - mn) / r) * 22] as const)
          d = pts.map(([x, y], j) => (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1)).join(" ")
          area = d + " L100 32 L0 32 Z"
        }
        return (
          <div key={k.label} style={{ animationDelay: Math.min(i, 7) * 50 + "ms" }}
            className={cn("vks-fade-up group relative min-h-28 overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md", t && text[t])}>
            <span aria-hidden className={cn("absolute inset-x-4 top-0 h-[3px] rounded-b-full", t ? bar[t] : "bg-gold")} />
            {sp && (
              <svg aria-hidden viewBox="0 0 100 32" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full opacity-25 transition-opacity duration-300 group-hover:opacity-50">
                <path d={area} fill="currentColor" opacity=".25" /><path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            )}
            <div className="relative flex items-start justify-between gap-2">
              <div className="text-xs font-semibold leading-normal text-muted-foreground">{k.label}</div>
              {k.icon && <span className={cn("grid size-8 shrink-0 place-items-center rounded-xl [&_svg]:size-4", t ? chip[t] : "bg-primary/8 text-primary")}>{k.icon}</span>}
            </div>
            <div className={cn("relative mt-1 text-3xl font-bold leading-tight tabular-nums", t ? "" : "text-foreground")}><FitText min={0.5}>{k.value}</FitText></div>
            {k.hint && (
              <div className={cn("relative mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold leading-normal", trend === "up" ? "bg-success/12 text-success" : trend === "down" ? "bg-destructive/12 text-destructive" : "bg-muted text-muted-foreground")}>
                {trend === "up" && <ArrowUpRight className="size-3" />}{trend === "down" && <ArrowDownRight className="size-3" />}{k.hint}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** One hero metric for a phone dashboard: a big number, trend pill, sparkline and up to 3 compact secondary figures in a single card. */
export type KpiHeroItem = { label: string; value: React.ReactNode }
/** Use at the top of a PHONE dashboard when one number matters most (e.g. today's on-time rate); a KpiStrip of 4 tiles eats the whole first screen on a phone. For 2-6 equal numbers on desktop use KpiStrip instead; for a chart use @vks-kit/ui/charts instead. */
export function KpiHero({ label, value, unit, hint, tone, trend, spark, icon, secondary, className }: {
  label: string; value: React.ReactNode; unit?: string; hint?: string; tone?: "success" | "warning" | "danger"; trend?: "up" | "down" | "flat"
  spark?: number[]; icon?: React.ReactNode; secondary?: KpiHeroItem[]; className?: string
}) {
  const text = { success: "text-success", warning: "text-warning", danger: "text-destructive" }
  const tr = trend ?? (hint?.startsWith("+") ? "up" : /^[-\u2212]/.test(hint ?? "") ? "down" : undefined)
  const sp = spark && spark.length > 1 ? spark : null
  let d = "", area = ""
  if (sp) {
    const mn = Math.min(...sp), mx = Math.max(...sp), r = mx - mn || 1
    d = sp.map((v, j) => (j ? "L" : "M") + ((j / (sp.length - 1)) * 100).toFixed(1) + " " + (34 - ((v - mn) / r) * 28).toFixed(1)).join(" ")
    area = d + " L100 40 L0 40 Z"
  }
  return (
    <div className={cn("vks-fade-up relative overflow-hidden rounded-3xl border bg-card p-5 shadow-sm", tone && text[tone], className)}>
      <span aria-hidden className={cn("absolute inset-x-6 top-0 h-[3px] rounded-b-full", tone ? "bg-current" : "bg-gold")} />
      {sp && <svg aria-hidden viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-30">
        <path d={area} fill="currentColor" opacity=".25" /><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" /></svg>}
      <div className="relative flex items-center gap-2 text-sm font-semibold leading-normal text-muted-foreground">
        {icon && <span className="grid size-8 place-items-center rounded-xl bg-primary/8 text-primary [&_svg]:size-4">{icon}</span>}{label}
      </div>
      <div className="relative mt-2 flex items-baseline gap-2 text-foreground">
        <FitText className="text-5xl font-bold leading-tight tabular-nums">{value}</FitText>{unit && <span className="shrink-0 text-lg font-semibold text-muted-foreground">{unit}</span>}
      </div>
      {hint && <div className={cn("relative mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold leading-normal", tr === "up" ? "bg-success/12 text-success" : tr === "down" ? "bg-destructive/12 text-destructive" : "bg-muted text-muted-foreground")}>
        {tr === "up" && <ArrowUpRight className="size-3" />}{tr === "down" && <ArrowDownRight className="size-3" />}{hint}</div>}
      {secondary && secondary.length > 0 && <div className={cn("relative mt-4 grid gap-2 border-t pt-3", secondary.length === 1 ? "grid-cols-1" : secondary.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
        {secondary.slice(0, 3).map((k) => <div key={k.label} className="min-w-0 leading-normal"><div className="truncate text-xs text-muted-foreground">{k.label}</div><div className="truncate text-lg font-bold tabular-nums text-foreground">{k.value}</div></div>)}
      </div>}
    </div>
  )
}

/**
 * Every page button stays mounted; the ones outside the window shrink and fade instead of vanishing,
 * and the ones entering grow and fade in, so the numbers flow rather than pop. The label colour waits for the pill.
 */
function PageBtn({ active, show, className, onClick, children }: { active: boolean; show: boolean; className: string; onClick: () => void; children: React.ReactNode }) {
  return <button aria-current={active ? "page" : undefined} aria-hidden={!show || undefined} tabIndex={show ? undefined : -1} onClick={onClick}
    className={cn(className.replace("vks-press ", ""), "transition-[max-width,min-width,margin,padding,opacity,transform,color,background-color] duration-[380ms] ease-[cubic-bezier(.22,1,.36,1)]",
      show ? "mx-0.5 max-w-16 scale-100 opacity-100 active:scale-95" : "pointer-events-none m-0 max-w-0 !min-w-0 scale-50 overflow-hidden !px-0 opacity-0",
      active ? "text-primary-foreground delay-100" : show && "hover:bg-muted")}>{children}</button>
}
function PageGap({ show }: { show: boolean }) {
  return <span aria-hidden className={cn("inline-block overflow-hidden text-center text-muted-foreground transition-[max-width,opacity,transform] duration-[380ms] ease-[cubic-bezier(.22,1,.36,1)]", show ? "max-w-8 scale-100 px-1 opacity-100" : "max-w-0 scale-50 px-0 opacity-0")}>…</span>
}

/** Page numbers with a pill that springs to the current page. Compact "3 / 12" mode for phones. */
export function Pagination({ page, pages, onPage, compact, className }: { page: number; pages: number; onPage: (p: number) => void; compact?: boolean; className?: string }) {
  const { ref, box, anim, measure } = useIndicator<HTMLDivElement>("[aria-current=page]", [page, pages])
  React.useLayoutEffect(() => { // the row reflows for ~380 ms: keep the pill glued to the active number
    let id = 0; const t0 = performance.now()
    const tick = () => { measure(); if (performance.now() - t0 < 460) id = requestAnimationFrame(tick) }
    tick(); return () => cancelAnimationFrame(id)
  }, [page, pages, measure])
  const prev = React.useRef(page), dir = page >= prev.current ? "up" : "down"
  React.useEffect(() => { prev.current = page }, [page])
  if (pages <= 1) return null
  const nums: (number | "…")[] = []
  for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p); else if (nums[nums.length - 1] !== "…") nums.push("…")
  const b = "vks-press relative z-10 inline-flex h-11 min-w-11 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-colors duration-200 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  const arrow = (d: -1 | 1) => <button aria-label={d < 0 ? "previous" : "next"} className={cn(b, "hover:bg-muted [&_svg]:size-5")} disabled={d < 0 ? page <= 1 : page >= pages} onClick={() => onPage(page + d)}>{d < 0 ? <ChevronLeft /> : <ChevronRight />}</button>
  return (
    <nav aria-label="pagination" className={cn("flex items-center justify-center gap-1", className)}>
      {arrow(-1)}
      {compact
        ? <span className="min-w-16 overflow-hidden text-center text-sm font-semibold tabular-nums"><span key={page} className={cn("inline-block", dir === "up" ? "vks-tick-up" : "vks-tick-down")}>{page}</span><span className="text-muted-foreground"> / {pages}</span></span>
        : <div ref={ref} className="relative flex flex-wrap items-center">
          <Indicator box={box} anim={anim} className="rounded-xl bg-primary shadow-[0_6px_16px_-6px_rgb(20_23_61/.55)]" />
          {pages <= 40
            ? <>{Array.from({ length: pages }, (_, k) => k + 1).map((n) => {
                const show = n === 1 || n === pages || Math.abs(n - page) <= 1
                return <React.Fragment key={n}>
                  {n === 2 && pages > 4 && <PageGap show={page > 3} />}
                  <PageBtn active={n === page} show={show} className={b} onClick={() => onPage(n)}>{n}</PageBtn>
                  {n === pages - 1 && pages > 4 && <PageGap show={page < pages - 2} />}
                </React.Fragment>
              })}</>
            : nums.map((n, i) => n === "…" ? <span key={"e" + i} className="px-1 text-muted-foreground">…</span>
              : <PageBtn key={n} active={n === page} show className={b} onClick={() => onPage(n)}>{n}</PageBtn>)}
        </div>}
      {arrow(1)}
    </nav>
  )
}
/**
 * Use for a big number that must stay on one line, e.g. a kip amount on a 375 px phone: it never wraps and shrinks just
 * enough to fit its row (siblings such as a unit keep their size), down to `min` of its size; if it still does not fit,
 * the end fades out and the full value is the tooltip. KpiHero, KpiStrip and StatCard use it. For names use truncate instead.
 */
export function FitText({ children, min = 0.6, className }: { children: React.ReactNode
  /** Smallest scale, 0-1. Default 0.6. Below it the end is clipped. */
  min?: number; className?: string }) {
  const box = React.useRef<HTMLSpanElement>(null), txt = React.useRef<HTMLSpanElement>(null)
  const [k, setK] = React.useState(1), [cut, setCut] = React.useState(false)
  const cur = React.useRef(1)
  React.useLayoutEffect(() => {
    const b = box.current, t = txt.current, parent = b?.parentElement
    if (!b || !t || !parent || typeof ResizeObserver === "undefined") return
    const fit = () => {
      const ps = getComputedStyle(parent), gap = parseFloat(ps.columnGap) || 0
      let avail = parent.clientWidth - (parseFloat(ps.paddingLeft) || 0) - (parseFloat(ps.paddingRight) || 0)
      if (/flex|grid/.test(ps.display)) for (const c of Array.from(parent.children)) if (c !== b && c instanceof HTMLElement && getComputedStyle(c).position !== "absolute") avail -= c.offsetWidth + gap
      const natural = t.scrollWidth / cur.current, next = fitScale(natural, avail, min)
      if (next !== cur.current) { cur.current = next; setK(next) }
      setCut(natural * next > avail + 1)
    }
    fit()
    // the parent (rotation, layout) and the text itself (web font arriving, new value) can both change the fit
    const ro = new ResizeObserver(fit); ro.observe(parent); ro.observe(t)
    document.fonts?.ready.then(fit).catch(() => {})
    return () => ro.disconnect()
  }, [children, min])
  return (
    <span ref={box} data-cut={cut || undefined} title={cut && (typeof children === "string" || typeof children === "number") ? String(children) : undefined}
      className={cn("block min-w-0 overflow-hidden whitespace-nowrap data-[cut]:[mask-image:linear-gradient(90deg,black_80%,transparent)]", className)}>
      <span ref={txt} className="inline-block" style={k < 1 ? { fontSize: k + "em" } : undefined}>{children}</span>
    </span>
  )
}

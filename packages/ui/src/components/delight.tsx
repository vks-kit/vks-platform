import * as React from "react"
import { flushSync } from "react-dom"
import { ArrowRight, Check, Loader2, Sparkles, ChevronRight } from "lucide-react"
import { haptics } from "@vks-kit/core"
import { cn } from "../lib/cn"
import { slideRatio, slideConfirmed, diffChanged } from "../lib/kit093"

/* 0.9.3 part 3: ideas from 15 YouTube design videos (Kole Jain, Mobbin, Chris Raroque, Tim Gabe, …), rebuilt for field apps. */

const KNOB = 48, PAD = 4
const SLIDE_TONE = {
  danger: { track: "bg-destructive/10 ring-destructive/25", fill: "bg-destructive", text: "text-destructive-text", on: "text-destructive-foreground" },
  primary: { track: "bg-primary/10 ring-primary/25", fill: "bg-primary", text: "text-primary", on: "text-primary-foreground" },
  success: { track: "bg-success/10 ring-success/25", fill: "bg-success", text: "text-success-text", on: "text-success-foreground" },
} as const

/**
 * Use for an action that cannot be taken back and must not fire from a stray tap: send SOS, clock out, submit an
 * inspection. Drag the knob to the end of the track to confirm; let go early and it springs back. A quick tap on the knob
 * nudges it to show the way. Keyboard / screen reader: press the knob once, then again within 4 s to confirm.
 * It stays "done" after confirming; give it a new key to use it again. If onConfirm throws, it springs back.
 * For a confirm with a message and Cancel use ConfirmDialog instead (holdToConfirm for press-and-hold).
 */
export function SlideConfirm({ label, doneLabel = "ສຳເລັດ", onConfirm, tone = "danger", disabled, className }: {
  /** Shown in the track and read out, e.g. "ເລື່ອນເພື່ອສົ່ງ SOS". */
  label: string
  /** Shown once confirmed, e.g. "ສົ່ງ SOS ແລ້ວ". */
  doneLabel?: string
  onConfirm: () => void | Promise<unknown>
  tone?: keyof typeof SLIDE_TONE
  disabled?: boolean
  className?: string
}) {
  const track = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ x0: number; id: number; moved: boolean } | null>(null)
  const [x, setXState] = React.useState(0)
  // the latest position, for a release that comes before React has re-rendered (a fast flick)
  const xRef = React.useRef(0)
  const setX = (v: number) => { xRef.current = v; setXState(v) }
  const [state, setState] = React.useState<"idle" | "drag" | "busy" | "done">("idle")
  const [armed, setArmed] = React.useState(false)
  const [nudge, setNudge] = React.useState(0)
  const t = SLIDE_TONE[tone]
  const max = () => Math.max(0, (track.current?.clientWidth ?? 0) - KNOB - PAD * 2)
  React.useEffect(() => { if (!armed) return; const id = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(id) }, [armed])

  const confirm = async () => {
    setX(max()); setState("busy"); setArmed(false); haptics.success()
    try { await onConfirm(); setState("done") } catch { haptics.error(); setX(0); setState("idle") }
  }
  const locked = disabled || state === "busy" || state === "done"
  const ratio = slideRatio(x, max())

  return (
    <div ref={track} data-state={state} aria-disabled={disabled || undefined}
      className={cn("vks-slide relative h-14 select-none overflow-hidden rounded-full ring-1 ring-inset touch-pan-y", t.track, disabled && "opacity-50", className)}>
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 flex items-center justify-center gap-2 pl-12 pr-4 text-[15px] font-semibold leading-normal", t.text)}
        style={{ opacity: state === "done" || state === "busy" ? 0 : 1 - ratio * 1.6 }}>
        <span className="vks-shimmer-text truncate">{label}</span><span className="vks-shimmer-text tracking-[-2px]">›››</span>
      </span>
      <span className="pointer-events-none absolute left-1 top-1 bottom-1" style={{ width: `calc(100% - ${KNOB + PAD * 2}px)` }}>
        <span className={cn("vks-slide-rail absolute inset-y-0 left-0 w-full", state === "drag" && "[transition:none]", nudge > 0 && "vks-slide-nudge")} key={nudge}
          style={{ transform: `translateX(${x}px)` }}>
          <span aria-hidden className={cn("absolute inset-y-0 w-[200vw] rounded-full", t.fill)} style={{ right: `calc(100% - ${KNOB}px)`, opacity: x > 1 || state !== "idle" ? 1 : 0 }} />
          <button type="button" disabled={locked} aria-label={armed ? "ກົດອີກຄັ້ງເພື່ອຢືນຢັນ: " + label : label}
            className={cn("pointer-events-auto absolute left-0 top-0 grid size-12 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/.12),0_4px_12px_rgb(0_0_0/.18)] touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", t.text, !locked && "cursor-grab active:cursor-grabbing")}
            onPointerDown={(e) => { if (locked) return; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* synthetic or ended pointer */ } drag.current = { x0: e.clientX - xRef.current, id: e.pointerId, moved: false }; setState("drag") }}
            onPointerMove={(e) => { const d = drag.current; if (!d || d.id !== e.pointerId) return; const nx = Math.min(max(), Math.max(0, e.clientX - d.x0)); if (Math.abs(nx - xRef.current) > 2) d.moved = true; setX(nx) }}
            onPointerUp={(e) => { const d = drag.current; if (!d || d.id !== e.pointerId) return; drag.current = null; const fx = Math.max(xRef.current, Math.min(max(), Math.max(0, e.clientX - d.x0))); if (fx - xRef.current > 2) d.moved = true; if (slideConfirmed(slideRatio(fx, max()))) void confirm(); else { setX(0); setState("idle"); if (!d.moved) setNudge((n) => n + 1) } }}
            onPointerCancel={() => { drag.current = null; setX(0); setState("idle") }}
            onClick={(e) => { if (e.detail !== 0 || locked) return; if (armed) void confirm(); else setArmed(true) }}>
            {state === "busy" ? <Loader2 className="size-5 animate-spin" /> : state === "done" ? <Check className="vks-slide-check size-[22px]" strokeWidth={3} /> : <ArrowRight className="size-[22px]" strokeWidth={2.5} />}
          </button>
        </span>
      </span>
      <span role="status" className={cn("pointer-events-none absolute inset-y-0 left-6 flex items-center text-[15px] font-bold leading-normal", t.on, state === "done" ? "vks-slide-done" : "sr-only")}>
        {state === "done" ? doneLabel : armed ? "ກົດອີກຄັ້ງເພື່ອຢືນຢັນ" : ""}
      </span>
    </div>
  )
}

/**
 * Use to draw the eye to the ONE card that matters on a screen (an open SOS, a new feature): a light runs round its
 * border a few times, then it rests as a gold edge. One per screen at most. No motion in lite mode or reduced motion.
 * For a pulsing "live" dot use LiveDot instead; for a coloured status use Badge instead.
 */
export function SweepBorder({ children, turns = 3, tone = "gold", className, innerClassName }: {
  children: React.ReactNode
  /** How many times the light goes round before it rests (default 3; Infinity for an ongoing alarm). */
  turns?: number
  tone?: "gold" | "danger"
  className?: string
  innerClassName?: string
}) {
  return (
    <div data-tone={tone} data-forever={turns === Infinity || undefined} className={cn("vks-sweep-border relative isolate overflow-hidden rounded-2xl p-[2px]", className)}
      style={{ ["--turns" as string]: String(Number.isFinite(turns) ? Math.max(1, Math.round(turns)) : 1) } as React.CSSProperties}>
      <span aria-hidden className="vks-sweep-ring" />
      <div className={cn("relative rounded-[calc(1rem-2px)] bg-card", innerClassName)}>{children}</div>
    </div>
  )
}

/**
 * Use under a chart, KPI or table to say what the numbers mean and what to do next: one finding + one action, e.g.
 * "ໂຮງແຮມ Crowne ຊ້າ 5 ຈາກ 7 ຄັ້ງ" · ເບິ່ງ ›. The app writes the sentence; keep it to one. For a warning that blocks work
 * use Alert instead; for a number's own short note use the KPI's hint instead.
 */
export function Insight({ children, action, onAction, tone = "gold", icon, className }: {
  children: React.ReactNode
  /** Label of the action, e.g. "ເບິ່ງ". Needs onAction. */
  action?: string
  onAction?: () => void
  tone?: "gold" | "danger" | "info"
  icon?: React.ReactNode
  className?: string
}) {
  const tc = tone === "danger" ? "bg-destructive/10 [--ins:var(--destructive)]" : tone === "info" ? "bg-primary/10 [--ins:var(--primary)]" : "bg-gold/12 [--ins:var(--gold)]"
  return (
    <div role="note" className={cn("flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm leading-normal", tc, className)}>
      <span aria-hidden className="mt-0.5 shrink-0 text-[color:var(--ins)] [&_svg]:size-4">{icon ?? <Sparkles />}</span>
      <p className="min-w-0 flex-1">{children}</p>
      {action && onAction && <button type="button" onClick={onAction} className="vks-press -my-2 -mr-1 inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-lg px-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{action}<ChevronRight aria-hidden className="size-4" /></button>}
    </div>
  )
}

/**
 * Use at the end of a shift or patrol round so the work does not just vanish: a ring closes on done / total, the facts rise
 * in, and an optional streak ("ເຂົ້າກະກົງເວລາ 14 ມື້ຕິດ") gives a reason to be on time tomorrow. Show it once, close with a tap.
 * For a plain success message use toast.success instead; for a KPI on a dashboard use KpiHero instead.
 */
export function ShiftRecap({ title, done, total, facts = [], streak, action, onAction, className }: {
  title: React.ReactNode
  done: number
  total: number
  /** Up to 3 short lines, e.g. "ຈຸດກວດ 12/12", "ກົງເວລາທຸກຈຸດ". */
  facts?: React.ReactNode[]
  streak?: React.ReactNode
  /** e.g. "ປິດ"; needs onAction. */
  action?: string
  onAction?: () => void
  className?: string
}) {
  const share = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0
  const C = 2 * Math.PI * 28
  const full = total > 0 && done >= total
  return (
    <section aria-label={typeof title === "string" ? title : "ສະຫຼຸບກະ"} className={cn("vks-recap flex flex-col items-center gap-3 rounded-2xl bg-bar px-5 py-6 text-center text-bar-foreground", className)}>
      <span className="relative size-20" role="img" aria-label={done + " / " + total}>
        <svg viewBox="0 0 64 64" className="size-full -rotate-90">
          <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeOpacity=".14" strokeWidth="6" />
          <circle className="vks-recap-ring" cx="32" cy="32" r="28" fill="none" stroke="var(--gold)" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={C} style={{ ["--to" as string]: String(C * (1 - share)), strokeDashoffset: C * (1 - share) } as React.CSSProperties} />
        </svg>
        <span aria-hidden className="absolute inset-0 grid place-items-center text-gold">{full ? <Check className="vks-recap-check size-7" strokeWidth={3} /> : <b className="text-lg tabular-nums">{Math.round(share * 100)}%</b>}</span>
      </span>
      <h3 className="vks-fade-up text-lg font-bold leading-normal" style={{ animationDelay: "420ms" }}>{title}</h3>
      {facts.length > 0 && <ul className="flex flex-col gap-0.5 text-sm leading-normal opacity-80">{facts.slice(0, 3).map((f, i) => <li key={i} className="vks-fade-up" style={{ animationDelay: 500 + i * 70 + "ms" }}>{f}</li>)}</ul>}
      {streak && <p className="vks-fade-up rounded-full bg-gold/15 px-3 py-1 text-sm font-semibold leading-normal text-gold" style={{ animationDelay: "720ms" }}>{streak}</p>}
      {action && onAction && <button type="button" onClick={onAction} className="vks-press mt-1 inline-flex min-h-11 items-center rounded-xl px-5 font-semibold ring-1 ring-current/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{action}</button>}
    </section>
  )
}

/**
 * Track which rows changed between loads (background refresh, polling, sync). Nothing is marked on the first load.
 * flash = keys that changed just now (pass to DataTable changed= for one gold sweep; clears itself after 1.6 s).
 * unseen = changed keys the person has not looked at yet (show a ChangeDot); call seen(key) when they open the row, or clear().
 */
export function useChanged<T>(rows: readonly T[] | null | undefined, key: (r: T) => string, sig: (r: T) => string) {
  const prev = React.useRef<Map<string, string> | null>(null)
  const [flash, setFlash] = React.useState<ReadonlySet<string>>(() => new Set())
  const [unseen, setUnseen] = React.useState<ReadonlySet<string>>(() => new Set())
  const keyRef = React.useRef(key), sigRef = React.useRef(sig)
  keyRef.current = key; sigRef.current = sig
  React.useEffect(() => {
    if (!rows) return
    const { next, changed } = diffChanged(prev.current, rows, keyRef.current, sigRef.current)
    prev.current = next
    if (!changed.length) return
    setFlash(new Set(changed))
    setUnseen((u) => new Set([...u, ...changed].filter((k) => next.has(k))))
    const id = setTimeout(() => setFlash(new Set()), 1600)
    return () => clearTimeout(id)
  }, [rows])
  const seen = React.useCallback((k: string) => setUnseen((u) => { if (!u.has(k)) return u; const n = new Set(u); n.delete(k); return n }), [])
  const clear = React.useCallback(() => setUnseen(new Set()), [])
  return { flash, unseen, seen, clear }
}

/** Use next to a row's title for "changed since you last looked" (from useChanged's unseen). For a count use Badge instead. */
export function ChangeDot({ show, label = "ມີການປ່ຽນແປງ" }: { show: boolean; label?: string }) {
  if (!show) return null
  return <span className="vks-change-dot inline-block size-1.5 shrink-0 rounded-full bg-gold align-middle" role="img" aria-label={label} />
}

/** CSS view-transition-name for a card and the page header it grows into (same id on both). */
export function morphName(id: string | number): string {
  return "vks-m-" + String(id).replace(/[^a-zA-Z0-9_-]/g, "_")
}

/**
 * Card → page: run a navigation so the tapped card grows into the new page's header (browser View Transitions). Put
 * style={{ viewTransitionName: morphName(id) }} on the card AND on the header of the page it opens; then
 * const morph = useCardMorph(); onClick={() => morph(() => navigate(id))}. Browsers without View Transitions, lite mode
 * and reduced motion just switch pages as before.
 */
export function useCardMorph() {
  return React.useCallback((go: () => void) => {
    const d = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }
    const html = document.documentElement
    const still = html.dataset.perf === "lite" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (!d.startViewTransition || still) { go(); return }
    html.setAttribute("data-morph", "")
    const vt = d.startViewTransition(() => { flushSync(go) })
    vt.finished.finally(() => html.removeAttribute("data-morph"))
  }, [])
}

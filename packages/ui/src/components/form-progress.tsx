import * as React from "react"
import { Check, Clock } from "lucide-react"
import { cn } from "../lib/cn"

/* 0.9 C2 · C3 · C6: the form helpers of the HR mockup.
   C2 FormProgressFooter = hr_v49_preview.js pvReq / pvFoot: "ຄົບ n / m" bar + red chips per missing field (tap = focus it).
   C3 DialogSidePane     = hr_v49_preview.js pvOpen / pvSide / pvMob: form ‖ preview ≥ 980 px, else a ຟອມ · ຕົວຢ່າງ switch.
   C6 EmptyGap + GapJump = hr_ui_ov.js uiGapMark / uiGapFoot / uiGapJump: dashed "ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້" + jump to the next empty. */

/* ---------------- shared: go to a field ---------------- */
type PaneCtx = { showForm: () => void }
const SidePaneCtx = React.createContext<PaneCtx | null>(null)

/** 0.9: bring the control with this id (or its first control inside) into view, focus it and flash its field once. */
export function focusField(id: string, root: ParentNode = document): HTMLElement | null {
  const el = (root as Document).getElementById?.(id) ?? root.querySelector<HTMLElement>("#" + CSS.escape(id))
  if (!el) return null
  const target = el.matches("input, textarea, select, button, [tabindex]") ? el : el.querySelector<HTMLElement>("input:not([type=hidden]), textarea, select, button, [tabindex]:not([tabindex='-1'])") ?? el
  try { target.scrollIntoView({ block: "center", behavior: "smooth" }) } catch { target.scrollIntoView?.() }
  try { target.focus({ preventScroll: true }) } catch { /* not focusable */ }
  const box = el.closest<HTMLElement>("[data-slot=empty-gap], [data-field-error]") ?? el.closest<HTMLElement>(".grid") ?? el
  box.classList.remove("vks-gap-flash"); void box.offsetWidth; box.classList.add("vks-gap-flash")
  setTimeout(() => box.classList.remove("vks-gap-flash"), 1300)
  return target
}

/* ---------------- C2 ---------------- */
/** 0.9: one required part of a form for FormProgressFooter: label, the id of its control, and whether it is still missing. */
export type FormRequirement = { label: string; id: string; missing: boolean }
/** 0.9: done / total / the missing ones, and the reason text for Button disabledReason ("ຍັງຂາດ: …", null when complete). */
export function formProgress(items: FormRequirement[]) {
  const missing = items.filter((x) => x.missing)
  return { done: items.length - missing.length, total: items.length, missing, reason: missing.length ? "ຍັງຂາດ: " + missing.map((x) => x.label).join(", ") : null }
}

/**
 * Use for the left part of an add / change dialog footer: a small bar + "ຄົບ n / m" and one red chip per missing required
 * field (≤ 3, phone 2, then "+N"); a chip tap focuses that field (and switches a DialogSidePane back to ຟອມ). Block the
 * main button with Button disabledReason={formProgress(items).reason}. For the buttons themselves use FormActions (pass
 * this as its lead or info); for a step rail use Wizard gaps instead.
 */
export function FormProgressFooter({ items, okText = "ພ້ອມບັນທຶກ", max, onGo, className }: {
  items: FormRequirement[]
  /** Shown when nothing is missing (the dialog's own "what happens" line). Default "ພ້ອມບັນທຶກ". */ okText?: React.ReactNode
  /** Chips before "+N". Default 3 (2 under 640 px). */ max?: number
  /** Own jump (default: focusField(id)). */ onGo?: (id: string) => void
  className?: string
}) {
  const pane = React.useContext(SidePaneCtx)
  const { done, total, missing } = formProgress(items)
  const [narrow, setNarrow] = React.useState(false)
  React.useEffect(() => { const mq = window.matchMedia?.("(max-width: 639px)"); if (!mq) return; const f = () => setNarrow(mq.matches); f(); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f) }, [])
  const K = max ?? (narrow ? 2 : 3), ok = !missing.length
  const go = (id: string) => { pane?.showForm(); requestAnimationFrame(() => (onGo ? onGo(id) : focusField(id))) }
  const chip = "vks-press inline-flex h-11 min-w-0 max-w-[7.5rem] shrink-0 items-center truncate rounded-full border border-destructive bg-destructive/8 px-3 text-sm font-semibold text-destructive-text hover:bg-destructive/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:max-w-44"
  return (
    <div data-slot="form-progress" aria-live="polite" className={cn("flex min-w-0 flex-1 items-center gap-2 overflow-hidden", className)}>
      <span role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={"ຄົບ " + done + " / " + total}
        className="relative h-1.5 w-10 shrink-0 overflow-hidden rounded-full bg-muted sm:w-[5.5rem]">
        <span className={cn("absolute inset-0 origin-left rounded-full transition-transform duration-300", ok ? "bg-success" : "bg-gold")} style={{ transform: "scaleX(" + (total ? done / total : 1) + ")" }} />
      </span>
      <span className={cn("min-w-0 shrink truncate text-sm font-semibold leading-normal", ok ? "text-success-text" : "text-muted-foreground")}>{ok ? okText : "ຄົບ " + done + " / " + total}</span>
      {!ok && <span className="flex min-w-0 flex-1 gap-1.5 overflow-hidden py-0.5">
        {missing.slice(0, K).map((m) => <button key={m.id} type="button" data-go={m.id} className={chip} onClick={() => go(m.id)} title={m.label}>{m.label}</button>)}
        {missing.length > K && <button type="button" data-go={missing[K].id} className={chip} onClick={() => go(missing[K].id)}
          aria-label={"ຍັງຂາດອີກ " + (missing.length - K) + " ຊ່ອງ: " + missing.slice(K).map((m) => m.label).join(", ")}>+{missing.length - K}</button>}
      </span>}
    </div>
  )
}

/* ---------------- C3 ---------------- */
/**
 * Use inside FormDialogContent size="lg" when a form has a live preview (ticket + map, notice gauge, receipt): at ≥ 980 px
 * of dialog width the form and the preview sit side by side, each scrolling on its own; narrower (and on a phone) one
 * ຟອມ · ຕົວຢ່າງ switch at the top of the body swaps them. The switch is in the normal flow (never sticky), so it can never
 * cover form content while scrolling. FormProgressFooter chips switch back to ຟອມ. For list | detail pages use SplitPane instead.
 */
export function DialogSidePane({ preview, children, breakpoint = 980, formLabel = "ຟອມ", previewLabel = "ຕົວຢ່າງ", paneLabel = "ຕົວຢ່າງ", paneWidth = "44%", view, onViewChange, className }: {
  /** The right column (≥ breakpoint) / the ຕົວຢ່າງ view (narrower). */ preview: React.ReactNode
  /** The form. */ children: React.ReactNode
  /** Dialog width (px) from which both columns show. Default 980 (lg dialog = 1024). */ breakpoint?: number
  formLabel?: string; previewLabel?: string
  /** Accessible name of the preview region. */ paneLabel?: string
  /** Width of the preview column side by side. Default "44%". */ paneWidth?: string
  /** Controlled narrow view. */ view?: "form" | "preview"; onViewChange?: (v: "form" | "preview") => void
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [side, setSide] = React.useState(false)
  const [own, setOwn] = React.useState<"form" | "preview">("form"), v = view ?? own
  const set = React.useCallback((x: "form" | "preview") => { if (view === undefined) setOwn(x); onViewChange?.(x) }, [view, onViewChange])
  React.useLayoutEffect(() => {
    const el = ref.current; if (!el) return
    const box = el.closest<HTMLElement>("[role=dialog]") ?? el
    // offsetWidth = layout width: the dialog's open animation scales it (transform), which must not count
    const m = () => setSide(box.offsetWidth >= breakpoint)
    m()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(m); ro.observe(box); return () => ro.disconnect()
  }, [breakpoint])
  const ctx = React.useMemo<PaneCtx>(() => ({ showForm: () => set("form") }), [set])
  const tabs = (
    <div role="group" aria-label={formLabel + " · " + previewLabel} className="mb-3 flex w-full rounded-[0.9rem] bg-muted p-1">
      {([["form", formLabel], ["preview", previewLabel]] as const).map(([k, l]) => (
        <button key={k} type="button" aria-pressed={v === k} onClick={() => set(k)}
          className={cn("vks-press h-11 flex-1 rounded-[0.65rem] px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            v === k ? "bg-card text-foreground shadow-[0_3px_8px_rgb(20_23_61/.12)]" : "text-muted-foreground hover:text-foreground")}>{l}</button>
      ))}
    </div>
  )
  return (
    <SidePaneCtx.Provider value={ctx}>
      <div ref={ref} data-slot="dialog-side-pane" data-side={side || undefined} data-view={side ? undefined : v}
        className={cn(side ? "-mx-5 -my-4 grid h-[min(46rem,calc(90dvh-10rem))] md:-mx-6 md:-my-5" : "min-w-0", className)}
        style={side ? { gridTemplateColumns: "minmax(0,1fr) minmax(0," + paneWidth + ")" } : undefined}>
        {side ? <>
          <div data-slot="side-form" className="min-h-0 min-w-0 overflow-y-auto overscroll-contain px-5 py-4 md:px-6 md:py-5">{children}</div>
          <aside aria-label={paneLabel} data-slot="side-preview" className="flex min-h-0 min-w-0 flex-col gap-2.5 overflow-y-auto overscroll-contain border-l bg-muted/50 p-3.5">{preview}</aside>
        </> : <>
          {tabs}
          <div data-slot="side-form" hidden={v !== "form"} className="min-w-0">{children}</div>
          <aside aria-label={paneLabel} data-slot="side-preview" hidden={v !== "preview"} className="flex min-w-0 flex-col gap-2.5">{preview}</aside>
        </>}
      </div>
    </SidePaneCtx.Provider>
  )
}

/* ---------------- C6 ---------------- */
/**
 * Use around a field that may be left empty now and filled later (ໃບສະໝັກ details): while empty it gets a dashed amber
 * edge and one line "ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້"; filled = no mark. For a required field that is missing use Field error
 * instead; to jump between the empties use GapJump.
 */
export function EmptyGap({ empty, children, text = "ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້", className }: { empty: boolean; children: React.ReactNode; text?: React.ReactNode; className?: string }) {
  return (
    <div data-slot="empty-gap" data-empty={empty || undefined} className={cn("relative grid min-w-0 content-start gap-1", className)}>
      <div className={cn("min-w-0 rounded-xl", empty && "outline-dashed outline-[1.5px] outline-offset-2 outline-warning")}>{children}</div>
      {empty && <p className="flex items-center gap-1.5 text-xs leading-normal text-warning-text"><Clock aria-hidden className="size-3.5 shrink-0" />{text}</p>}
    </div>
  )
}

/** 0.9: one field for GapJump: id of its control, required or optional, and whether it is empty. */
export type GapItem = { id: string; empty: boolean; required?: boolean; label?: string }
/** 0.9: the jump order (required empties first, then optional ones) and the counts for GapJump. */
export function gapOrder(items: GapItem[]) {
  const req = items.filter((x) => x.empty && x.required), opt = items.filter((x) => x.empty && !x.required)
  return { list: [...req, ...opt], missing: req.length, empty: opt.length }
}

/**
 * Use as the one footer button of a long form with optional fields: "ຂາດ N · ຍັງວ່າງ N · ກົດເພື່ອໄປຫາຊ່ອງທີ່ຍັງຂາດ ↓";
 * each press scrolls to, focuses and flashes the next empty field (required first) and cycles. Mark the fields with
 * EmptyGap. For a footer with only required fields use FormProgressFooter instead.
 */
export function GapJump({ items, onGo, className }: { items: GapItem[]; /** Own jump (default focusField). */ onGo?: (id: string) => void; className?: string }) {
  const { list, missing, empty } = gapOrder(items)
  const idx = React.useRef(-1)
  const pane = React.useContext(SidePaneCtx)
  const c = (tone: "r" | "a" | "g", t: React.ReactNode) => <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-bold leading-relaxed",
    tone === "r" ? "bg-destructive/12 text-destructive-text" : tone === "a" ? "bg-warning/16 text-warning-text" : "bg-success/13 text-success-text")}>{t}</span>
  const body = missing ? <>{c("r", "ຂາດ " + missing)}{empty ? c("a", "ຍັງວ່າງ " + empty) : null}<span className="min-w-0 truncate font-medium text-muted-foreground">ກົດເພື່ອໄປຫາຊ່ອງທີ່ຍັງຂາດ ↓</span></>
    : empty ? <>{c("g", <><Check className="size-3.5" />ຄົບຊ່ອງບັງຄັບ</>)}{c("a", "ຍັງວ່າງ " + empty)}<span className="min-w-0 truncate font-medium text-muted-foreground">ຕື່ມພາຍຫຼັງໄດ້ · ກົດ = ໄປຫາ</span></>
    : c("g", <><Check className="size-3.5" />ຄົບ · ພ້ອມບັນທຶກ</>)
  return (
    <button type="button" data-slot="gap-jump" disabled={!list.length}
      onClick={() => { if (!list.length) return; idx.current = (idx.current + 1) % list.length; const id = list[idx.current].id; pane?.showForm(); requestAnimationFrame(() => (onGo ? onGo(id) : focusField(id))) }}
      className={cn("vks-press inline-flex min-h-11 min-w-0 max-w-full items-center gap-2 rounded-xl px-2.5 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:hover:bg-transparent", className)}>
      {body}
    </button>
  )
}

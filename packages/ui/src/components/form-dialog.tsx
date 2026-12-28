import * as React from "react"
import { cn } from "../lib/cn"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./overlay"
import { Label } from "./input"
import { ChevronDown, MoreHorizontal } from "lucide-react"
import { Button } from "./button"
import { ActionSheet, type SheetAction } from "./ios"
import { useIsMobile } from "../lib/use-media"
import { shownError } from "../lib/kit093"

/* Width AND left are set together at md+: the kit DialogContent is positioned by left, so a wider form must move its
   left edge too (never centre .vks-modal with translate: the open/close animation owns transform). 0.6: every size is
   centred top to bottom (inset-y-0 + my-auto + h-fit) instead of sitting at a fixed top. A custom width uses --fd-w. */
const FORM_SIZE = {
  sm: "md:max-w-xl md:left-[calc(50%-min(18rem,50%-1rem))] md:max-h-[76dvh]",
  md: "md:max-w-3xl md:left-[calc(50%-min(24rem,50%-1rem))] md:max-h-[84dvh]",
  lg: "md:max-w-5xl md:left-[calc(50%-min(32rem,50%-1rem))] md:max-h-[90dvh]",
  custom: "md:max-w-[var(--fd-w)] md:left-[calc(50%-min(var(--fd-w)/2,50%-1rem))] md:max-h-[90dvh]",
} as const
const CENTRE_Y = "md:inset-y-0 md:my-auto md:h-fit"
/* belowTitle slot: one line, scrolls sideways instead of wrapping a label like ຮັບກັບຄືນ onto two lines */
const BELOW_TITLE = "mt-2.5 min-w-0 max-w-full overflow-x-auto [scrollbar-width:none] [&_button]:whitespace-nowrap"
export type FormDialogSize = Exclude<keyof typeof FORM_SIZE, "custom">

/** Use for any form inside a Dialog: sticky header + footer, only the body scrolls (never sideways), sm/md/lg widths on desktop, sheet on phone; for a yes/no question use ConfirmDialog instead. */
export function FormDialogContent({ title, description, footer, children, size = "md", width, className, bodyClassName, icon, belowTitle }: {
  title: React.ReactNode; description?: React.ReactNode; footer?: React.ReactNode; children: React.ReactNode
  /**
   * 0.9: a slot in the sticky header, under the title (and description): the dialog's own start choice, e.g. a segmented
   * ToggleGroup (ຮັບຄືນ · ຮັບເຂົ້າວຽກ). Scrolls sideways if it is too wide; give a segmented control className="w-full sm:w-auto".
   */
  belowTitle?: React.ReactNode
  /** Optional icon tile left of the title (desktop only; hidden on phone to save height). */
  icon?: React.ReactNode
  /** sm 1–3 fields, md default, lg long forms (use a 2-column grid in the body). */
  size?: FormDialogSize; className?: string; bodyClassName?: string
  /**
   * 0.6: any desktop width as a CSS length ("46rem", "min(38rem, 60vh)"); position follows, so no left formula in the app.
   * Wins over size. A phone always gets the full-width sheet.
   */
  width?: string
}) {
  return (
    <DialogContent style={width ? ({ ["--fd-w" as string]: width } as React.CSSProperties) : undefined}
      className={cn("flex flex-col gap-0 overflow-hidden p-0 md:p-0 [&>.vks-grabber]:mt-2 [&>.vks-grabber]:shrink-0", FORM_SIZE[width ? "custom" : size], CENTRE_Y, className)}>
      <DialogHeader className={cn("shrink-0 border-b px-5 pt-4 pb-3 pr-14 md:px-6 md:pt-5 md:pb-4", icon && "flex-row items-center gap-3")}>
        {icon && <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground md:grid [&>svg]:size-5">{icon}</span>}
        {icon ? (
          <div className="min-w-0 flex-1">
            <DialogTitle className="leading-normal">{title}</DialogTitle>
            {description && <DialogDescription className="leading-relaxed">{description}</DialogDescription>}
            {belowTitle && <div data-slot="below-title" className={BELOW_TITLE}>{belowTitle}</div>}
          </div>
        ) : (
          <>
            <DialogTitle className="leading-normal">{title}</DialogTitle>
            {description && <DialogDescription className="leading-relaxed">{description}</DialogDescription>}
            {belowTitle && <div data-slot="below-title" className={BELOW_TITLE}>{belowTitle}</div>}
          </>
        )}
      </DialogHeader>
      <div className={cn("min-h-0 flex-auto overflow-y-auto overflow-x-hidden overscroll-contain px-5 py-4 leading-normal md:px-6 md:py-5", bodyClassName)}>{children}</div>
      {footer && <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t bg-popover px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6 md:py-4">{footer}</div>}
    </DialogContent>
  )
}

/**
 * The control inside a Field gets aria-describedby (error / hint id); only one plain element child can take it. The red
 * border + one shake stay on the control's own invalid prop (unchanged since 0.5, so existing screens look the same).
 */
/** The single control inside Field (not a Fragment or a list), or null. */
function soleControl(children: React.ReactNode) {
  return React.isValidElement(children) && children.type !== React.Fragment ? (children as React.ReactElement<Record<string, unknown>>) : null
}
function linkControl(children: React.ReactNode, describedBy: string | undefined, id: string | undefined): React.ReactNode {
  const el = soleControl(children)
  if (!el || (!describedBy && (!id || el.props.id))) return children
  const own = typeof el.props["aria-describedby"] === "string" ? (el.props["aria-describedby"] as string) : ""
  const extra: Record<string, unknown> = {}
  if (describedBy) extra["aria-describedby"] = [own, describedBy].filter(Boolean).join(" ")
  if (id && !el.props.id) extra.id = id // 0.9.3: link the label to the control even without htmlFor
  return React.cloneElement(el, extra)
}

/** Use for one labelled control in a form (label, the control, then an error or a muted hint); for a read-only value use Facts instead. */
export function Field({ label, htmlFor, error, hint, optional, errorId, className, children }: {
  label: React.ReactNode; htmlFor?: string; error?: React.ReactNode; hint?: React.ReactNode; className?: string; children: React.ReactNode
  /**
   * 0.9: a grey tag after the label on fields that may stay empty: true = "ບໍ່ບັງຄັບ", or your own words. Required fields get
   * no mark at all (never a red *): in a form most fields are required, so only the exceptions are marked.
   */
  optional?: boolean | string
  /**
   * 0.9: id of the error line (default: htmlFor + "-error", else a generated one). The error has role="alert", the control
   * gets aria-describedby. Pass invalid to the control too for the red border + one shake. See scrollToFirstError().
   */
  errorId?: string
}) {
  const auto = React.useId()
  const base = htmlFor ?? "f" + auto.replace(/[^\w-]/g, "")
  const eid = errorId ?? base + "-error", hid = base + "-hint"
  const describedBy = error ? eid : hint ? hid : undefined
  // 0.9.3: without htmlFor, give the single control an id (or use its own) so the label names it for screen readers
  const sole = soleControl(children)
  const ctrlId = htmlFor ?? (sole ? (typeof sole.props.id === "string" ? sole.props.id : base) : undefined)
  return (
    <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-1.5", className)} data-field-error={error ? "" : undefined}>
      <Label htmlFor={ctrlId} className="leading-normal">{label}{optional ? <span className="ml-1.5 text-xs font-normal text-muted-foreground">{optional === true ? "ບໍ່ບັງຄັບ" : optional}</span> : null}</Label>
      {linkControl(children, describedBy, htmlFor ? undefined : ctrlId)}
      {error ? <p id={eid} role="alert" className="text-sm leading-normal text-destructive">{error}</p> : hint ? <p id={hid} className="text-xs leading-normal text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/**
 * 0.9: after a save that failed validation, bring the first field with an error into view and put the cursor in it
 * (a folded FoldSection must be open first). Looks for Field errors ([data-field-error]) and then any aria-invalid control
 * inside root (default: the whole page). Returns the element it focused, or null when there is no error.
 */
export function scrollToFirstError(root: ParentNode = document): HTMLElement | null {
  const box = root.querySelector<HTMLElement>("[data-field-error], [aria-invalid=true]")
  if (!box) return null
  try { box.scrollIntoView({ block: "nearest", behavior: "smooth" }) } catch { box.scrollIntoView?.() }
  const target = box.matches("input, textarea, select, button, [tabindex]") ? box
    : box.querySelector<HTMLElement>("[aria-invalid=true], input:not([type=hidden]), textarea, select, button, [tabindex]:not([tabindex='-1'])")
  try { target?.focus({ preventScroll: true }) } catch { /* not focusable */ }
  return target ?? box
}

/**
 * Use for the buttons of a FormDialogContent footer: one main action, up to two secondary ones, and any rarer ones
 * (edit, delete, block). Desktop: everything in one row. Phone: the main action full width + a "⋯" button that opens
 * an ActionSheet with the rest, so a footer never wraps into two rows of five buttons. For a yes/no use ConfirmDialog.
 */
export function FormActions({ primary, secondary = [], more = [], info, moreLabel = "ເພີ່ມເຕີມ", lead, phone = "sheet", phoneSecondary }: {
  /** The one thing this popup is for (Save, Call, Came). */
  primary: React.ReactNode
  /** Shown beside the primary on desktop (Cancel, No-show); on a phone they also move into the ⋯ sheet when there are more than one. */
  secondary?: React.ReactNode[]
  /** Rare actions: desktop shows them as ghost buttons on the left, a phone lists them in the ⋯ sheet. */
  more?: (SheetAction & { button?: React.ReactNode })[]
  /** One muted line at the left on desktop ("Added by … · date"); the ⋯ sheet shows it on a phone. */
  info?: React.ReactNode; moreLabel?: string
  /**
   * 0.6: the "read" action at the far left on desktop (ຂໍ້ມູນຜູ້ສະໝັກ, Open record), before the rare ones. Order is
   * always: lead · rare (more) · secondary · primary, the daily answer right-most. Never wraps to a second row on desktop.
   * 0.9.3: a destructive rare action (destructive: true) goes to the far left, before lead, so Delete is never next to Save.
   */
  lead?: React.ReactNode
  /**
   * 0.6, phone layout. "sheet" (default): main action + ⋯ sheet. "row": the primary and the first secondary as two big
   * buttons, then lead + more as one quiet row of small labelled buttons (no hidden menu), for popups with 3–5 daily actions.
   */
  phone?: "sheet" | "row"
  /** 0.6, phone="row": a shorter label set for the small row (defaults to the more actions' icon + label). */
  phoneSecondary?: React.ReactNode[]
}) {
  const mobile = useIsMobile(), [open, setOpen] = React.useState(false)
  // 0.9.3: destructive rare actions (Delete, Block) sit at the far left on desktop, away from Save
  const danger = more.filter((a) => a.destructive), rare = more.filter((a) => !a.destructive)
  const moreBtn = (a: (typeof more)[number], i: number) => a.button ? <React.Fragment key={"b" + i}>{a.button}</React.Fragment> : <Button key={a.label + i} variant="ghost" disabled={a.disabled} onClick={a.onPress} className={a.destructive ? "text-destructive" : undefined}>{a.icon}{a.label}</Button>
  if (!mobile) return (
    <div className="flex w-full flex-nowrap items-center justify-end gap-2 [&>button]:shrink-0">
      {(lead || danger.length > 0) && <div data-slot="actions-left" className="mr-auto flex shrink-0 items-center gap-2 [&>button]:shrink-0">{danger.map(moreBtn)}{lead}</div>}
      {info && <span className={cn("min-w-0 truncate text-xs leading-normal text-muted-foreground", !lead && !danger.length && "mr-auto")}>{info}</span>}
      {rare.map(moreBtn)}
      {secondary}{primary}
    </div>
  )
  if (phone === "row") {
    const small = phoneSecondary ?? more.map((a, i) => <Button key={i} variant="ghost" disabled={a.disabled} onClick={a.onPress} className={a.destructive ? "text-destructive" : undefined}>{a.icon}{a.label}</Button>)
    const smallAll = lead ? [lead, ...small] : small
    return (
      <div className="grid w-full gap-2">
        <div className="flex gap-2 [&>*]:flex-1 [&_button]:h-12 [&_button]:w-full">{secondary[0] && <div>{secondary[0]}</div>}<div className="[&>button]:text-base">{primary}</div></div>
        {smallAll.length > 0 && <div className="grid gap-1 [&_button]:min-h-11 [&_button]:w-full [&_button]:px-1 [&_button]:text-xs" style={{ gridTemplateColumns: "repeat(" + smallAll.length + ", minmax(0,1fr))" }}>{smallAll.map((n, i) => <div key={i} className="min-w-0">{n}</div>)}</div>}
      </div>
    )
  }
  const sheetOnly = more.length > 0
  return (
    <div className="flex w-full gap-2 [&>*]:h-12">
      {sheetOnly && <Button variant="outline" size="icon" className="size-12 shrink-0" aria-label={moreLabel} onClick={() => setOpen(true)}><MoreHorizontal /></Button>}
      {secondary.length === 1 && <div className="flex-1 [&>button]:h-12 [&>button]:w-full">{secondary[0]}</div>}
      <div className="flex-[2] [&>button]:h-12 [&>button]:w-full [&>button]:text-base">{primary}</div>
      {sheetOnly && <ActionSheet open={open} onOpenChange={setOpen} message={typeof info === "string" ? info : undefined} actions={more} />}
    </div>
  )
}

/**
 * Use for a part of a long form that can fold on a phone (details that are not needed every time). The header shows
 * what is still missing, so nobody has to open it to know; desktop shows the section open with a plain title.
 * For a fixed section title use FormSection instead.
 */
export function FoldSection({ title, hint, done, open, onOpenChange, children, className }: {
  title: React.ReactNode; /** e.g. "ຍັງຂາດ ເພດ, ວັນເກີດ" */ hint?: React.ReactNode; /** hint turns green when everything is filled */ done?: boolean
  open?: boolean; onOpenChange?: (o: boolean) => void; children: React.ReactNode; className?: string
}) {
  const mobile = useIsMobile(), [own, setOwn] = React.useState(false), isOpen = open ?? own
  const set = (o: boolean) => { if (open === undefined) setOwn(o); onOpenChange?.(o) }
  if (!mobile) return <><FormSection className={cn("col-span-full", className)}>{title}</FormSection>{children}</>
  return (
    <>
      <button type="button" aria-expanded={isOpen} onClick={() => set(!isOpen)}
        className={cn("vks-press col-span-full flex min-h-12 items-center gap-2 rounded-xl border bg-muted/40 pl-3 pr-2.5 text-left leading-normal", className)}>
        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{title}</span>{hint && <span className={cn("block truncate text-xs", done ? "text-success" : "text-muted-foreground")}>{hint}</span>}</span>
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform", isOpen && "rotate-180")} />
      </button>
      {isOpen && children}
    </>
  )
}

const SEC_TILE = { primary: "bg-primary/8 text-primary", danger: "bg-destructive/10 text-destructive", warning: "bg-warning/12 text-warning-text", success: "bg-success/12 text-success-text" } as const
export type FormSectionTone = keyof typeof SEC_TILE

/**
 * Use for a muted section title between groups of fields in a form body; with variant="card" (0.9) it is the whole
 * section card: icon tile + title + sub line, the fields as its body (grid = 2 columns from md). For a page title use PageHeader instead.
 */
export function FormSection({ children, className, variant = "title", icon, title, sub, tone = "primary", right, grid, id }: {
  /** title variant: the title text. card variant: the section body (the fields). */
  children: React.ReactNode; className?: string
  /** 0.9: "card" = bordered card with an icon tile, title and sub line (HR uiSection). Default "title" = the muted label. */
  variant?: "title" | "card"
  /** card: icon in the 36 px tile. */ icon?: React.ReactNode
  /** card: heading (16 px bold). */ title?: React.ReactNode
  /** card: one muted line under the title. */ sub?: React.ReactNode
  /** card: tints the tile only. */ tone?: FormSectionTone
  /** card: something on the right of the header (a chip, a small button). */ right?: React.ReactNode
  /** card: body as a 2-column field grid from md (1 column on a phone). Default: one column. */ grid?: boolean
  id?: string
}) {
  if (variant !== "card") return <div id={id} className={cn("text-xs font-semibold uppercase leading-normal tracking-wide text-muted-foreground", className)}>{children}</div>
  const hid = id ? id + "-title" : undefined
  return (
    <section id={id} aria-labelledby={hid} data-slot="form-section" className={cn("flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-[10px] [&_svg]:size-[18px]", SEC_TILE[tone])}>{icon}</span>}
        <div className="min-w-0 flex-1 leading-snug">
          <h3 id={hid} className="text-base font-bold leading-snug text-primary">{title}</h3>
          {sub && <p className="text-xs leading-normal text-muted-foreground">{sub}</p>}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
      <div className={grid ? "grid grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-4 md:grid-cols-2 [&>*]:min-w-0" : "flex min-w-0 flex-col gap-4"}>{children}</div>
    </section>
  )
}

/** Use for a non-selectable group header inside SelectContent (e.g. 12 ຊົ່ວໂມງ · 4); for a searchable grouped list use Combobox instead. */
export function SelectHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div role="presentation" className={cn("sticky top-0 z-10 -mx-1 border-b bg-popover px-3 pb-1.5 pt-2.5 text-xs font-semibold leading-normal text-muted-foreground first:pt-1.5", className)}>{children}</div>
}

/**
 * Use to decide when a field shows its error: nothing while the person is still typing, the message after they leave the
 * field (onBlur) or press Save (check()), and from then on it follows the value live so it disappears the moment it is
 * fixed. Spread onBlur on the input and pass error to Field. For many fields at once use checkFields(…) on submit.
 * validate returns the message, or nothing when the value is fine.
 */
export function useFieldCheck<T>(value: T, validate: (v: T) => string | undefined | null | false) {
  const [shown, setShown] = React.useState(false)
  const message = validate(value) || undefined
  return {
    /** The message to show now (pass to Field error and Input invalid). */
    error: shownError(shown, message),
    /** Put on the input: the first blur turns checking on. */
    onBlur: React.useCallback(() => setShown(true), []),
    /** Call on submit: shows the message if there is one; true when the value is fine. */
    check: React.useCallback(() => { setShown(true); return !message }, [message]),
    /** Back to quiet (after a successful save, or when the form is reset). */
    reset: React.useCallback(() => setShown(false), []),
  }
}

/** Submit helper for useFieldCheck: shows every field's message at once and returns true only if all are fine. */
export function checkFields(...fields: { check: () => boolean }[]) {
  return fields.map((f) => f.check()).every(Boolean)
}

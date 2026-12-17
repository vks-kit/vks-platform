import * as React from "react"
import { Toggle as TG, ToggleGroup as TGG } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { Plus } from "lucide-react"
import { cn } from "../lib/cn"
import { rafOnce } from "../lib/use-indicator"

/**
 * Toggle = a button that stays pressed (Bold, "only mine", flashlight on).
 * For on/off settings use Switch; for one choice out of a few use ToggleGroup variant="segmented".
 */
export const toggleVariants = cva(
  "vks-btn touch-manipulation select-none inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 data-[state=on]:text-foreground",
  {
    variants: {
      variant: {
        default: "hover:bg-muted data-[state=on]:bg-accent data-[state=on]:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--gold)_55%,transparent)]",
        outline: "vks-btn-soft border border-input bg-card data-[state=on]:border-gold data-[state=on]:bg-accent",
      },
      size: { default: "h-11 min-w-11 px-3", sm: "h-11 min-w-11 px-2.5 md:h-9 md:min-w-9", lg: "h-12 min-w-12 px-4" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

/** Use for a single button that stays pressed (Bold, "only mine", flashlight). For an on/off setting use Switch instead; for one choice of several use ToggleGroup instead. */
export function Toggle({ className, variant, size, ...p }: React.ComponentProps<typeof TG.Root> & VariantProps<typeof toggleVariants>) {
  return <TG.Root className={cn(toggleVariants({ variant, size }), className)} {...p} />
}

type GroupVariant = "default" | "outline" | "segmented"
const Ctx = React.createContext<{ variant: GroupVariant; size: VariantProps<typeof toggleVariants>["size"] }>({ variant: "default", size: "default" })

/** Values of the ToggleGroupItem children (so a free-text "other" answer can be told apart from a listed one). */
function itemValues(children: React.ReactNode, out: string[] = []): string[] {
  React.Children.forEach(children, (c) => {
    if (!React.isValidElement(c)) return
    const pr = c.props as { value?: unknown; children?: React.ReactNode }
    if (typeof pr.value === "string") out.push(pr.value)
    else if (c.type === React.Fragment) itemValues(pr.children, out)
  })
  return out
}
/** 0.9: "other" answer of a single ToggleGroup: the value when it is not one of the listed items, else "". */
export const otherAnswer = (value: string | undefined, listed: string[]) => (value && !listed.includes(value) ? value : "")

export type ToggleGroupOther = {
  /** Text of the chip that opens the field. Default "ອື່ນໆ". */
  label?: React.ReactNode
  /** Placeholder of the free-text field. Default "ພິມ…". */
  placeholder?: string
  /** Accessible name of the free-text field. Default "ອື່ນໆ". */
  inputLabel?: string
  maxLength?: number
}

/**
 * ToggleGroup. type="single" for one choice, type="multiple" for filters.
 * variant="segmented" = iOS segmented control: a white pill springs under the chosen item.
 * 0.9: other (type="single", controlled value) adds a last "+ ອື່ນໆ" chip that turns into a free-text field; the typed
 * text becomes the value (run cleanText() before saving).
 */
export function ToggleGroup({ className, variant = "default", size = "default", children, other, ...p }: React.ComponentProps<typeof TGG.Root> & { variant?: GroupVariant; size?: VariantProps<typeof toggleVariants>["size"]; other?: ToggleGroupOther }) {
  if (other && p.type === "single") return <ToggleGroupWithOther className={className} variant={variant} size={size} other={other} {...(p as SingleProps)}>{children}</ToggleGroupWithOther>
  return <ToggleGroupBase className={className} variant={variant} size={size} {...p}>{children}</ToggleGroupBase>
}

type SingleProps = { type: "single"; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; disabled?: boolean; "aria-label"?: string; id?: string }
function ToggleGroupWithOther({ className, variant, size, children, other, value: v0, defaultValue, onValueChange, type: _single, ...rest }: SingleProps & { className?: string; variant: GroupVariant; size: VariantProps<typeof toggleVariants>["size"]; other: ToggleGroupOther; children: React.ReactNode }) {
  const [own, setOwn] = React.useState(defaultValue ?? ""), value = v0 ?? own
  const set = (v: string) => { if (v0 === undefined) setOwn(v); onValueChange?.(v) }
  const listed = itemValues(children), text = otherAnswer(value, listed)
  const [open, setOpen] = React.useState(!!text), inp = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => { if (text) setOpen(true) }, [text])
  const showField = open || !!text
  return (
    <ToggleGroupBase type="single" className={cn("flex-wrap", className)} variant={variant} size={size} {...rest}
      value={listed.includes(value) ? value : ""} onValueChange={(v: string) => { setOpen(false); set(v) }}>
      {children}
      {showField
        ? <input ref={inp} value={text} maxLength={other.maxLength} aria-label={other.inputLabel ?? "ອື່ນໆ"} placeholder={other.placeholder ?? "ພິມ…"} disabled={rest.disabled}
            onChange={(e) => set(e.target.value)} onBlur={() => { if (!text) setOpen(false) }}
            className="vks-field h-11 w-44 min-w-0 rounded-xl border border-gold bg-card px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring" />
        : <button type="button" disabled={rest.disabled} onClick={() => { setOpen(true); if (listed.includes(value)) set(""); requestAnimationFrame(() => inp.current?.focus()) }}
            className={cn(toggleVariants({ variant: "outline", size }), "border-dashed")}><Plus aria-hidden />{other.label ?? "ອື່ນໆ"}</button>}
    </ToggleGroupBase>
  )
}

function ToggleGroupBase({ className, variant = "default", size = "default", children, ...p }: React.ComponentProps<typeof TGG.Root> & { variant?: GroupVariant; size?: VariantProps<typeof toggleVariants>["size"] }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [pill, setPill] = React.useState<{ x: number; w: number } | null>(null)
  const seg = variant === "segmented"
  const measure = React.useCallback(() => {
    const root = ref.current; if (!seg || !root) return
    const on = root.querySelector<HTMLElement>("[data-state=on]")
    setPill(on ? { x: on.offsetLeft, w: on.offsetWidth } : null)
  }, [seg])
  React.useLayoutEffect(() => {
    measure()
    const root = ref.current; if (!seg || !root) return
    /* 0.9.3 perf: a switch re-measures in the next frame, not inside React's commit. Reading offsetLeft right after the
       commit forced a full-page layout on top of the one the frame does anyway (~32 ms desktop, ~130 ms phone on a big page). */
    const later = rafOnce(measure)
    const mo = new MutationObserver(later.run); mo.observe(root, { subtree: true, attributes: true, attributeFilter: ["data-state"] })
    const ro = new ResizeObserver(later.run); ro.observe(root)
    return () => { mo.disconnect(); ro.disconnect(); later.cancel() }
  }, [measure, seg])
  return (
    <Ctx.Provider value={{ variant, size }}>
      <TGG.Root ref={ref} className={cn("relative inline-flex items-center", seg ? "gap-0 rounded-[0.9rem] bg-muted p-1 shadow-[inset_0_1px_2px_rgb(20_23_61/.08)]" : "gap-1", className)} {...(p as React.ComponentProps<typeof TGG.Root>)}>
        {seg && pill && <span aria-hidden className="vks-thumb absolute left-0 top-1 bottom-1 rounded-[0.65rem] bg-card shadow-[0_3px_8px_rgb(20_23_61/.12),0_1px_1px_rgb(20_23_61/.08)]" style={{ width: pill.w, transform: `translate3d(${pill.x}px,0,0)` }} />}
        {children}
      </TGG.Root>
    </Ctx.Provider>
  )
}

/** Use for one option inside a ToggleGroup (value required). For a standalone pressed button use Toggle instead. */
export function ToggleGroupItem({ className, ...p }: React.ComponentProps<typeof TGG.Item>) {
  const { variant, size } = React.useContext(Ctx)
  if (variant === "segmented")
    // 44 px on a phone (touch rule); 40 px from md
    return <TGG.Item className={cn("vks-press relative z-10 inline-flex h-11 min-w-11 flex-1 md:h-10 items-center justify-center gap-1.5 rounded-[0.65rem] px-3 text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 data-[state=on]:text-foreground [&_svg]:size-4", className)} {...p} />
  return <TGG.Item className={cn(toggleVariants({ variant, size }), className)} {...p} />
}

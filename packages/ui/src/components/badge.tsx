import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check, Clock, Info, Minus, Star, X } from "lucide-react"
import { cn } from "../lib/cn"
/** 0.9.3: Badge icon={true}: one shape per status, so colour is never the only signal. */
const BADGE_ICON = { neutral: Minus, info: Info, success: Check, warning: Clock, danger: X, gold: Star } as const
const badgeVariants = cva("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: { variant: {
    neutral: "bg-muted text-muted-foreground",
    info: "bg-primary/12 text-primary",
    success: "bg-success/15 text-success-text",
    warning: "bg-warning/15 text-warning-text",
    danger: "bg-destructive/15 text-destructive-text",
    gold: "bg-gold-tint text-foreground ring-1 ring-inset ring-gold/35",
  } },
  defaultVariants: { variant: "neutral" },
})
/** Status pill: neutral / info / success / warning / danger / gold; dot adds a leading status dot, live makes it pulse; 0.9.3 icon adds a per-status icon. Use for a short read-only state next to text; for a selectable filter use Chip instead; for a count on an icon use a Badge inside the icon wrapper. */
export function Badge({ className, variant, dot = false, live = false, icon, children, ...p }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { dot?: boolean; live?: boolean
  /**
   * 0.9.3: a small leading icon so the status reads without colour (colour-blind staff, bright sun). true = the icon for
   * the variant (success ✓, danger ✕, warning clock, info i, gold star, neutral –); or pass your own icon. Word the label
   * as a state ("ອະນຸມັດແລ້ວ", not "ອະນຸມັດ").
   */
  icon?: React.ReactNode | true }) {
  const showDot = (dot || live) && !icon
  const Auto = BADGE_ICON[variant ?? "neutral"]
  return (
    <span className={cn(badgeVariants({ variant }), (showDot || icon) && "gap-1.5 pl-2", className)} {...p}>
      {showDot && <span aria-hidden className={cn("vks-bdot relative inline-block size-1.5 shrink-0 rounded-full bg-current", variant === "gold" && "bg-gold", live && "vks-bdot-live")} />}
      {icon && <span aria-hidden className="inline-flex shrink-0 [&_svg]:size-3 [&_svg]:stroke-[2.75]">{icon === true ? <Auto /> : icon}</span>}
      {children}
    </span>
  )
}

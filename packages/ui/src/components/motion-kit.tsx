import * as React from "react"
import { cn } from "../lib/cn"

/* 0.9.2 · high-craft transitions. CSS lives in styles/animations.css ("0.9.2 · high-craft transitions"). */

/**
 * Use for a label that changes state in place (ບັນທຶກ → ກຳລັງບັນທຶກ… → ບັນທຶກແລ້ວ): each new value slides up out of a
 * soft blur. The width of the parent does not change by itself, so put it in a Button (which keeps its width) or give it a
 * min-width. For a number that changes use NumberTicker instead; for an icon that changes use IconSwap instead.
 */
export function SwapText({ children, className }: { children: React.ReactNode; className?: string }) {
  const key = typeof children === "string" || typeof children === "number" ? String(children) : undefined
  return <span key={key} className={cn("vks-swap-in", className)}>{children}</span>
}

/**
 * Use for an icon that changes meaning (copy → tick, eye → eye-off, sun → moon): the new icon pops in from a slight blur.
 * Give `state` a value that changes with the icon. For text that changes use SwapText instead.
 */
export function IconSwap({ state, children, className }: { state: string | number | boolean; children: React.ReactNode; className?: string }) {
  return <span key={String(state)} aria-hidden className={cn("vks-icon-swap", className)}>{children}</span>
}

/**
 * Use around the rows that replace a skeleton: when data lands the rows come into focus one after another (40 ms apart,
 * first 8 only) instead of one hard cut. Remount it (key) for a fresh reveal. For the placeholder itself use SkeletonList /
 * Skeleton instead; for rows that only fade up use the vks-stagger class instead.
 */
export function Reveal({ as: Tag = "div", className, children, ...p }: React.HTMLAttributes<HTMLElement> & { as?: "div" | "ul" | "ol" | "tbody" | "section" }) {
  return React.createElement(Tag, { className: cn("vks-reveal", className), ...p }, children)
}

/**
 * Use for status words that mean "working right now" (ກຳລັງ sync…, ກຳລັງສົ່ງ…): a light band sweeps across the text, so the
 * line reads as busy without a spinner. Off in lite mode and for reduced motion. For a blocking wait use ProgressHUD instead;
 * for a button that is saving use Button loading instead.
 */
export function ShimmerText({ children, active = true, className }: { children: React.ReactNode; active?: boolean; className?: string }) {
  return <span className={cn(active && "vks-shimmer-text", className)}>{children}</span>
}

/**
 * Use for a few alerts or cards that should take little space until looked at (incident alerts on a dashboard): they sit
 * as one compact pile and fan out into a list on hover or keyboard focus (desktop); on touch a tap toggles the list.
 * Shows up to 3 in the pile. For a full notification centre use NotificationList instead; for one expandable card use
 * ExpandCard instead.
 */
export function CardStack({ children, step = 76, label, className }: {
  children: React.ReactNode
  /** Distance between cards when fanned out, in px (card height + gap). Default 76. */
  step?: number
  /** Accessible name, e.g. "3 ແຈ້ງເຕືອນ". */
  label?: string
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const items = React.Children.toArray(children)
  const n = items.length
  return (
    <div role="group" aria-label={label} tabIndex={0} data-open={open || undefined}
      onClick={(e) => { if ((e.target as HTMLElement).closest("a,button,[role=button]")) return; setOpen((o) => !o) }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { if (e.target !== e.currentTarget) return; e.preventDefault(); setOpen((o) => !o) } else if (e.key === "Escape") setOpen(false) }}
      className={cn("vks-stack rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      style={{ ["--stack-step" as string]: step + "px", minHeight: open ? Math.max(1, n) * step : step + 12 } as React.CSSProperties}>
      {items.map((c, i) => <div key={i} style={{ ["--i" as string]: i } as React.CSSProperties}>{c}</div>)}
    </div>
  )
}

import * as React from "react"
import { cn } from "../lib/cn"

const empty = (v: React.ReactNode) => v === null || v === undefined || v === ""

/** 0.9 receipt section: a small bold heading, then label/value rows, amount lines with dotted leaders, or any body. */
export type ReceiptSection = {
  title: React.ReactNode
  /** label / value rows (labels shrink to fit, values wrap). */
  rows?: [string, React.ReactNode][]
  /** amount lines: [label, amount, off?] with a dotted leader; off = struck through and muted (not charged). */
  lines?: [React.ReactNode, React.ReactNode, boolean?][]
  /** a bold total line under the amount lines. */
  total?: [React.ReactNode, React.ReactNode]
  /** anything else (one chip, a short text). */
  body?: React.ReactNode
}

/**
 * Use for the read-only "view" half of view-first: a label/value list, "—" for empty values; for a record popup with a 2-column layout use FactGrid instead.
 * 0.9: variant="receipt" + sections = the "ຈະບັນທຶກ" receipt (what a save will write): headed sections split by dividers,
 * amount lines with dotted leaders and a total. Live: pass the form's current values.
 */
export function Facts({ rows = [], cols = "8rem", className, variant = "list", sections = [], label }: {
  rows?: [string, React.ReactNode][]; cols?: "6rem" | "8rem"; className?: string
  /** 0.9: "receipt" = sections with dividers (uses sections, not rows). Default "list". */ variant?: "list" | "receipt"
  /** receipt: the sections, top to bottom. */ sections?: ReceiptSection[]
  /** receipt: accessible name of the receipt ("ຈະບັນທຶກ"). */ label?: string
}) {
  if (variant === "receipt") return (
    <div role="group" aria-label={label} data-slot="receipt" className={cn("flex min-w-0 flex-col text-sm leading-normal tabular-nums", className)}>
      {sections.map((s, i) => (
        <section key={i} className={cn("min-w-0 py-2.5", i > 0 && "border-t", i === 0 && "pt-0", i === sections.length - 1 && "pb-0")}>
          <h4 className="mb-1 text-xs font-bold leading-normal text-muted-foreground">{s.title}</h4>
          {s.rows && s.rows.length > 0 && <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
            {s.rows.map(([k, v]) => <div key={k} className="contents"><dt className="whitespace-nowrap text-xs font-semibold leading-relaxed text-muted-foreground">{k}</dt><dd className="m-0 min-w-0 break-words">{empty(v) ? "—" : v}</dd></div>)}
          </dl>}
          {s.lines && s.lines.length > 0 && <ul className="m-0 flex list-none flex-col gap-[3px] p-0">
            {s.lines.map(([k, v, off], j) => <li key={j} className={cn("flex min-w-0 items-baseline gap-1.5", off && "text-muted-foreground")}>
              <span className="min-w-0 break-words">{off ? <s>{k}</s> : k}</span>
              <i aria-hidden className="min-w-3 flex-[1_1_12px] -translate-y-1 border-b-[1.5px] border-dotted border-muted-foreground/45" />
              <b className={cn("shrink-0 font-bold", off && "font-normal")}>{off ? <s>{v}</s> : v}</b>
            </li>)}
          </ul>}
          {s.total && <div className="mt-1.5 flex items-baseline justify-between gap-3 border-t border-dashed pt-1.5 font-bold"><span>{s.total[0]}</span><span>{s.total[1]}</span></div>}
          {s.body !== undefined && <div className="min-w-0 break-words">{empty(s.body) ? "—" : s.body}</div>}
        </section>
      ))}
    </div>
  )
  return (
    <dl className={cn("grid gap-x-3 gap-y-2 text-sm leading-relaxed", cols === "6rem" ? "grid-cols-[6rem_minmax(0,1fr)]" : "grid-cols-[8rem_minmax(0,1fr)]", className)}>
      {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="min-w-0 break-words">{empty(v) ? "—" : v}</dd></div>)}
    </dl>
  )
}

/** Use for read-only facts in a record popup or card: label-over-value cells in 2 columns (third tuple item = full width), "—" for empty; for a narrow side list use Facts instead. */
export function FactGrid({ rows, className }: { rows: [string, React.ReactNode, boolean?][]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border border-border p-3 text-sm leading-relaxed sm:grid-cols-2 md:p-4", className)}>
      {rows.map(([k, v, wide]) => (
        <div key={k} className={cn("min-w-0", wide && "sm:col-span-2")}>
          <dt className="text-xs text-muted-foreground">{k}</dt>
          <dd className="break-words font-medium">{empty(v) ? <span className="font-normal text-muted-foreground">—</span> : v}</dd>
        </div>
      ))}
    </dl>
  )
}

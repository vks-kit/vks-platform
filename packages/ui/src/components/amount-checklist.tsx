import * as React from "react"
import { Check, Minus, Plus, TriangleAlert, Wallet, X } from "lucide-react"
import { cn } from "../lib/cn"
import { MoneyInput } from "./fields"

/* 0.9 C8: the leave penalty checklist of the HR mockup (hr_v56_u41.js u9PenCard / u9CkPaint / u9Sug / u9Diff / u9XAdd):
   header (icon · title · total chip · ໃຊ້ຕາມແນະນຳ) · one row per item with ✓ ຫັກ / ✗ ບໍ່ຫັກ, a ແນະນຳ chip on suggested rows,
   an inline amount and a per-day stepper while ✓ · rows added by hand · footer ລວມ + n ✓ / n ✗ · "ຕ່າງຈາກແນະນຳ" → a
   required reason. Untouched rows follow the suggestion, so a changed rule re-suggests them at once. */

/** 0.9: one suggested row. amount = the unit (per day when perDay); on = suggested ✓. hint = one muted line (ບໍ່ຄົບ 3 ເດືອນ). */
export type AmountItem = { id: string; label: React.ReactNode; amount: number; on: boolean; perDay?: boolean; days?: number; hint?: React.ReactNode }
/** 0.9: what the person changed: rows they touched (others follow the suggestion) and rows added by hand. */
export type AmountValue = { rows: Record<string, { on: boolean; amount: number; days: number }>; extra: { label: string; amount: number }[] }
export const emptyAmountValue = (): AmountValue => ({ rows: {}, extra: [] })

const sugAmt = (i: AmountItem) => (i.perDay ? i.amount * (i.days ?? 1) : i.amount)
/** 0.9: the row as shown: the touched state, else the suggestion. */
export function amountRow(i: AmountItem, v: AmountValue) { return v.rows[i.id] ?? { on: i.on, amount: sugAmt(i), days: i.days ?? 1 } }
/** 0.9: ✓ rows + extra rows. */
export function amountTotal(items: AmountItem[], v: AmountValue): number {
  return items.reduce((s, i) => { const r = amountRow(i, v); return s + (r.on ? r.amount : 0) }, 0) + v.extra.reduce((s, x) => s + x.amount, 0)
}
/** 0.9: the suggested total (✓ rows at their suggested amounts). */
export const amountSuggested = (items: AmountItem[]) => items.reduce((s, i) => s + (i.on ? sugAmt(i) : 0), 0)
/** 0.9: true when the result differs from the suggestion (a row flipped, an amount changed, or a row added): a reason is then required. */
export function amountDiffers(items: AmountItem[], v: AmountValue): boolean {
  return v.extra.length > 0 || items.some((i) => { const r = amountRow(i, v); return r.on !== i.on || (r.on && r.amount !== sugAmt(i)) })
}
/** 0.9: one-line note to save ("ຄ່າເອກະສານ 200,000 + … · ເຫດຜົນ: …"), ≤ max characters. */
export function amountNote(items: AmountItem[], v: AmountValue, reason = "", label: (i: AmountItem) => string = (i) => String(i.label), max = 200): string {
  const f = (n: number) => n.toLocaleString("en")
  const P = items.filter((i) => amountRow(i, v).on).map((i) => label(i) + " " + f(amountRow(i, v).amount)).concat(v.extra.map((x) => x.label + " " + f(x.amount)))
  let t = P.join(" + "); if (amountDiffers(items, v) && reason.trim()) t += (t ? " · " : "") + "ເຫດຜົນ: " + reason.trim()
  return t.length > max ? t.slice(0, max - 1) + "…" : t
}

const fmt = (n: number) => n.toLocaleString("en")
const chip = (tone: "g" | "a" | "r" | "i", t: React.ReactNode, cls?: string) => <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
  tone === "g" ? "bg-success/15 text-success-text" : tone === "a" ? "bg-warning/15 text-warning-text" : tone === "r" ? "bg-destructive/15 text-destructive-text" : "bg-primary/12 text-primary", cls)}>{t}</span>
const sbtn = "vks-press inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-input bg-card hover:bg-muted/60 disabled:opacity-35 [&_svg]:size-4"

/**
 * Use for amounts that a rule suggests and a person confirms row by row (leave penalties, deductions): ✓ ຫັກ / ✗ ບໍ່ຫັກ
 * per row with an inline amount, a day stepper for per-day rows, rows added by hand, the total, and a required reason
 * once the result differs from the suggestion. Controlled (value + reason). For a read-only breakdown use Facts
 * variant="receipt" instead; for plain yes/no options use a Checkbox list instead.
 */
export function AmountChecklist({ items, value, onChange, reason = "", onReasonChange, reasonError, title = "ຄ່າປັບເມື່ອອອກ", icon, unit = "ກີບ", maxDays = 10,
  disabled, notice, allowExtra = true, headerExtra, className }: {
  items: AmountItem[]; value: AmountValue; onChange: (v: AmountValue) => void
  /** The reason text (shown and required only while the result differs). */ reason?: string; onReasonChange?: (s: string) => void
  /** Error under the reason (e.g. "ໃສ່ເຫດຜົນທີ່ຕ່າງຈາກແນະນຳ" after a save try). */ reasonError?: React.ReactNode
  title?: React.ReactNode; icon?: React.ReactNode; unit?: string; maxDays?: number
  /** Nothing to suggest yet (no type chosen / bad dates): rows dimmed and locked, no total. */ disabled?: boolean
  /** One note above the rows (e.g. "ເລືອກປະເພດເພື່ອເບິ່ງຄ່າປັບທີ່ແນະນຳ"). */ notice?: React.ReactNode
  /** The ຂຽນເອງ… add row. Default true. */ allowExtra?: boolean
  /** Extra link in the header (e.g. the rules ⚙ ກົດ). */ headerExtra?: React.ReactNode
  className?: string
}) {
  const uid = React.useId().replace(/[^\w-]/g, "")
  const tot = amountTotal(items, value), sug = amountSuggested(items), df = !disabled && amountDiffers(items, value)
  const nOn = items.filter((i) => amountRow(i, value).on).length + value.extra.length, nOff = items.length - items.filter((i) => amountRow(i, value).on).length
  const setRow = (i: AmountItem, p: Partial<{ on: boolean; amount: number; days: number }>) => onChange({ ...value, rows: { ...value.rows, [i.id]: { ...amountRow(i, value), ...p } } })
  const [xt, setXt] = React.useState(""), [xa, setXa] = React.useState<number | null>(null), [xm, setXm] = React.useState<{ t: string; red?: boolean } | null>(null)
  const xtRef = React.useRef<HTMLInputElement>(null)
  const addX = () => {
    const t = xt.trim(), a = xa ?? 0
    if (!t && !(a > 0)) { setXm(null); xtRef.current?.focus(); return }
    if (!(a > 0)) { setXm({ t: "ໃສ່ຈຳນວນ (" + unit + ") ຂອງ “" + t.slice(0, 30) + "” ກ່ອນກົດເພີ່ມ", red: true }); document.getElementById(uid + "-xa")?.focus(); return }
    if (!t) { setXm({ t: "ໃສ່ຊື່ລາຍການກ່ອນກົດເພີ່ມ" }); xtRef.current?.focus(); return }
    setXm(null); onChange({ ...value, extra: [...value.extra, { label: t.slice(0, 60), amount: a }] }); setXt(""); setXa(null)
  }
  return (
    <section data-slot="amount-checklist" aria-labelledby={uid + "-t"} className={cn("min-w-0 overflow-hidden rounded-2xl border bg-card", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b bg-muted/45 py-1.5 pr-2 pl-3.5">
        <span aria-hidden className="inline-flex text-muted-foreground [&_svg]:size-[18px]">{icon ?? <Wallet />}</span>
        <b id={uid + "-t"} className="min-w-0 flex-1 text-base font-bold leading-normal">{title}</b>
        {!disabled && (tot > 0 ? chip("a", fmt(tot) + " " + unit) : chip("g", "ບໍ່ຫັກ"))}
        {headerExtra}
        <button type="button" disabled={disabled || (!df && !Object.keys(value.rows).length)} onClick={() => { onChange(emptyAmountValue()); onReasonChange?.("") }}
          className="h-11 rounded-lg px-2 text-sm font-semibold text-primary underline-offset-2 hover:underline disabled:cursor-default disabled:no-underline disabled:opacity-45">ໃຊ້ຕາມແນະນຳ</button>
      </div>
      {notice && <div className="px-3.5 pt-2.5">{notice}</div>}
      <div className={cn(notice && "mt-2.5 border-t")}>
        {items.map((i) => {
          const r = amountRow(i, value), on = !disabled && r.on, name = typeof i.label === "string" ? i.label : i.id
          const sub = i.perDay ? r.days + " ມື້ × " + fmt(i.amount) + " = " + fmt(r.days * i.amount) : fmt(sugAmt(i))
          return <div key={i.id} data-row={i.id} data-state={disabled ? "off" : on ? "on" : "off-picked"}
            className={cn("flex flex-wrap items-center gap-x-3 border-t px-3.5 py-2.5 tabular-nums first:border-t-0", disabled ? "bg-muted/40" : on ? "bg-success/6" : "bg-destructive/5")}>
            <div className="flex min-w-0 flex-[1_1_20rem] flex-wrap items-center gap-x-2.5 gap-y-2">
              <span className="min-w-0 flex-[1_1_13rem] text-sm leading-normal [overflow-wrap:anywhere]">
                <b className="font-bold">{i.label}</b> <span className="font-semibold text-foreground/80">· {sub}</span>
                {!disabled && i.on && <> {chip("i", "ແນະນຳ", "ml-0.5 align-[1px]")}</>}
                {i.hint && <small className="block text-xs leading-normal text-foreground/70">{i.hint}</small>}
              </span>
              <div role="group" aria-label={name} className="flex flex-none gap-2 max-sm:basis-full [&>button]:max-sm:flex-1">
                <button type="button" aria-pressed={on} disabled={disabled} onClick={() => setRow(i, { on: true, amount: r.amount > 0 ? r.amount : i.perDay ? r.days * i.amount : sugAmt(i) })}
                  className={cn("vks-press inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold [&_svg]:size-4", on ? "bg-primary text-primary-foreground" : "border border-input bg-card hover:bg-muted/60")}><Check aria-hidden />ຫັກ</button>
                <button type="button" aria-pressed={!disabled && !r.on} disabled={disabled} onClick={() => setRow(i, { on: false })}
                  className={cn("vks-press inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold [&_svg]:size-4", !disabled && !r.on ? "bg-destructive text-destructive-foreground" : "border border-input bg-card hover:bg-muted/60")}><X aria-hidden />ບໍ່ຫັກ</button>
              </div>
            </div>
            {on && <div className="mt-2 flex flex-[1_1_100%] flex-wrap items-center justify-end gap-2">
              {i.perDay && <div role="group" aria-label={"ຈຳນວນມື້ · " + name} className="mr-auto inline-flex items-center gap-1.5">
                <button type="button" className={sbtn} aria-label="ຫຼຸດມື້" disabled={r.days <= 1} onClick={() => setRow(i, { days: r.days - 1, amount: (r.days - 1) * i.amount })}><Minus /></button>
                <b aria-live="polite" className="min-w-11 text-center text-sm">{r.days} ມື້</b>
                <button type="button" className={sbtn} aria-label="ເພີ່ມມື້" disabled={r.days >= maxDays} onClick={() => setRow(i, { days: r.days + 1, amount: (r.days + 1) * i.amount })}><Plus /></button>
              </div>}
              <MoneyInput value={r.amount} aria-label={name + " (" + unit + ")"} className="w-40 font-semibold" onChange={(n) => setRow(i, { amount: n ?? 0 })} />
            </div>}
          </div>
        })}
        {value.extra.map((x, k) => <div key={"x" + k} data-row={"x" + k} data-state="on" className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t bg-success/6 px-3.5 py-2.5 tabular-nums">
          <span className="min-w-0 flex-[1_1_12rem] text-sm leading-normal"><b>{x.label}</b> <small className="text-xs text-foreground/70">ເພີ່ມເອງ</small></span>
          <div className="ml-auto flex items-center gap-2">
            <MoneyInput value={x.amount} aria-label={x.label + " (" + unit + ")"} className="w-40 font-semibold" onChange={(n) => onChange({ ...value, extra: value.extra.map((y, j) => (j === k ? { ...y, amount: n ?? 0 } : y)) })} />
            <button type="button" aria-label={"ລຶບ" + x.label} className="vks-press inline-flex size-11 items-center justify-center rounded-xl hover:bg-muted [&_svg]:size-4" onClick={() => onChange({ ...value, extra: value.extra.filter((_, j) => j !== k) })}><X /></button>
          </div></div>)}
      </div>
      {allowExtra && !disabled && <div className="flex flex-wrap gap-2 border-t px-3.5 py-2.5">
        <input ref={xtRef} value={xt} maxLength={60} placeholder="ຂຽນເອງ…" aria-label="ລາຍການອື່ນ" autoComplete="off" onChange={(e) => { setXt(e.target.value); setXm(null) }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addX() } }}
          className="vks-field h-11 min-w-0 flex-[1_1_11rem] rounded-lg border border-input bg-card px-3 text-base focus-visible:border-ring focus-visible:outline-none" />
        <div className="ml-auto flex flex-none gap-2 max-sm:flex-[1_1_100%]" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addX() } }}>
          <MoneyInput id={uid + "-xa"} value={xa} invalid={!!xm?.red} aria-label={"ຈຳນວນ (" + unit + ")"} className="w-32 max-sm:flex-1" onChange={(n) => { setXa(n); setXm(null) }} />
          <button type="button" onClick={addX} className="vks-press inline-flex h-11 items-center gap-1.5 rounded-xl border border-input bg-card px-4 text-sm font-semibold hover:bg-muted/60 [&_svg]:size-4"><Plus />ເພີ່ມ</button>
        </div>
        {xm && <p role="alert" className="basis-full text-xs font-semibold leading-normal text-destructive">{xm.t}</p>}
      </div>}
      {!disabled && <div className="grid gap-1.5 border-t bg-muted/30 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 text-sm tabular-nums">
          <span>ລວມ <b className="text-base">{fmt(tot)} {unit}</b></span>
          <span className="inline-flex gap-1.5">{chip("g", nOn + " ✓")}{chip("r", nOff + " ✗")}</span>
        </div>
        {df && <div className="flex items-center gap-1.5 text-sm font-semibold leading-normal text-warning-text"><TriangleAlert aria-hidden className="size-4 shrink-0" />ຕ່າງຈາກແນະນຳ ({fmt(sug)} {unit})</div>}
      </div>}
      {df && onReasonChange && <div className="grid gap-1.5 px-3.5 pt-2.5 pb-3">
        <label htmlFor={uid + "-why"} className="text-sm font-semibold leading-normal">ເຫດຜົນທີ່ຕ່າງຈາກແນະນຳ</label>
        <input id={uid + "-why"} value={reason} maxLength={150} autoComplete="off" placeholder="ເຊັ່ນ ຫົວໜ້າຍົກເວັ້ນ · ເສຍຫາຍອຸປະກອນ" aria-invalid={!!reasonError || undefined}
          aria-describedby={uid + (reasonError ? "-whye" : "-whyh")} onChange={(e) => onReasonChange(e.target.value)}
          className="vks-field h-11 w-full rounded-lg border border-input bg-card px-3 text-base focus-visible:border-ring focus-visible:outline-none aria-[invalid=true]:border-destructive aria-[invalid=true]:vks-shake" />
        {reasonError ? <p id={uid + "-whye"} role="alert" className="text-sm leading-normal text-destructive">{reasonError}</p> : <p id={uid + "-whyh"} className="text-xs leading-normal text-muted-foreground">ຈະບັນທຶກຕໍ່ທ້າຍລາຍການໃນໝາຍເຫດ</p>}
      </div>}
    </section>
  )
}

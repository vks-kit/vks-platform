import * as React from "react"
import { Popover as PO } from "radix-ui"
import { Check, ChevronDown, ChevronLeft, Search, SlidersHorizontal, X } from "lucide-react"
import { normalizeLao } from "@vks-kit/types"
import { cn } from "../lib/cn"
import { useIsMobile } from "../lib/use-media"
import { Sheet, SheetContent, SheetTitle, useInSheet } from "./overlay"

/* 0.9 C4 · C5: the list page controls of the HR mockup.
   C4 ControlRow    = hr_ui.js uiCtl: lead · search · quick chips · ກັ່ນຕອງ · count · ⋯ in ONE row from 1024 px; below it the
                      search (+ filter button) on one row and the rest as one sideways strip.
   C5 FilterPopover = hr_ui.js uiFBtn / uiFilterPop / uiFPick / uiFcbOpen: the ກັ່ນຕອງ button with a count, a popover of
                      groups (≤ 6 options = chips, 7+ = a closed field that pushes a searchable list in the same panel),
                      a bottom sheet under 768 px. */

/**
 * Use for the one control row under a PageHeader on a list page: lead (view switch) · search · quick chips · filter
 * button · "N ຄົນ" count · ⋯, one row from 1024 px; narrower the search row stays and the rest scrolls sideways in one
 * strip (never wraps into a block). Put rare filters in FilterPopover. For a toolbar above a table only use DataTable toolbar.
 */
export function ControlRow({ lead, search, quick, filter, count, end, className }: {
  /** A view switch (ToggleGroup segmented) at the far left on desktop. */ lead?: React.ReactNode
  /** SearchBox. */ search?: React.ReactNode
  /** 1–3 everyday filter chips. */ quick?: React.ReactNode
  /** The FilterPopover button. */ filter?: React.ReactNode
  /** "<b>24</b> ຄົນ": muted, numbers bold, right-aligned. */ count?: React.ReactNode
  /** ⋯ menu / export button at the far right. */ end?: React.ReactNode
  className?: string
}) {
  const item = "flex-none"
  return (
    <div data-slot="control-row" className={cn("flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 lg:flex-nowrap", className)}>
      {search && <div className="order-1 min-w-0 flex-[1_1_12rem] lg:order-2 lg:max-w-[17rem] lg:min-w-[11rem] lg:flex-[0_1_17rem]">{search}</div>}
      {filter && <div className={cn(item, "order-2 lg:order-4")}>{filter}</div>}
      <div className="order-4 flex min-w-0 basis-full items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] lg:contents">
        {lead && <div className={cn(item, "lg:order-1")}>{lead}</div>}
        {quick && <div className="flex flex-none items-center gap-2 lg:order-3 lg:min-w-0 lg:flex-[0_1_auto] lg:overflow-x-auto lg:[scrollbar-width:none]">{quick}</div>}
        {count != null && <span className="ml-auto flex-none whitespace-nowrap text-sm leading-normal tabular-nums text-muted-foreground lg:order-5 [&_b]:text-foreground">{count}</span>}
        {end && <div className={cn(item, "lg:order-6 lg:-ml-1")}>{end}</div>}
      </div>
    </div>
  )
}

/** 0.9: one option of a FilterPopover group: value, label, the count of rows it would show, an optional status dot class. */
export type FilterOption = { value: string; label: React.ReactNode; count?: number; dot?: string; search?: string }
/** 0.9: one filter group. Single choice ("" = ທັງໝົດ) unless multiple. ≤ 6 options = chips; 7+ (or combo) = a field that opens a searchable list. */
export type FilterGroup = { key: string; title: React.ReactNode; options: FilterOption[]; multiple?: boolean; combo?: boolean; placeholder?: string }
/** 0.9: the chosen values per group key. */
export type FilterValue = Record<string, string[]>
/** 0.9: how many groups have something chosen (the number on the ກັ່ນຕອງ button). */
export const activeFilterCount = (v: FilterValue) => Object.values(v).filter((x) => x && x.length).length
/** 0.9: true when a group shows chips (≤ 6 options and not combo), false when it shows the searchable field. */
export const filterUsesChips = (g: FilterGroup) => !g.combo && g.options.length < 7
const txt = (o: FilterOption) => o.search ?? (typeof o.label === "string" ? o.label : String(o.value))

function Chips({ g, val, set }: { g: FilterGroup; val: string[]; set: (v: string[]) => void }) {
  return <div className="flex flex-wrap gap-1.5">{g.options.map((o) => {
    const on = val.includes(o.value)
    return <button key={o.value} type="button" aria-pressed={on} onClick={() => set(g.multiple ? (on ? val.filter((x) => x !== o.value) : [...val, o.value]) : on ? [] : [o.value])}
      className={cn("vks-press inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-muted")}>
      {o.dot && <span aria-hidden className={cn("size-2 rounded-full", o.dot)} />}{o.label}
      {o.count != null && <span className={cn("text-xs tabular-nums", on ? "opacity-80" : "text-muted-foreground")}>{o.count}</span>}</button>
  })}</div>
}

function ComboList({ g, val, set, back }: { g: FilterGroup; val: string[]; set: (v: string[]) => void; back: () => void }) {
  const [q, setQ] = React.useState(""), [act, setAct] = React.useState(-1)
  const n = normalizeLao(q).toLowerCase().trim()
  const rows: (FilterOption | null)[] = [...(val.length && !g.multiple ? [null] : []), ...g.options.filter((o) => !n || normalizeLao(txt(o)).toLowerCase().includes(n))]
  const id = React.useId().replace(/[^\w-]/g, "")
  const pick = (o: FilterOption | null) => { if (!o) set([]); else set(g.multiple ? (val.includes(o.value) ? val.filter((x) => x !== o.value) : [...val, o.value]) : [o.value]); if (!g.multiple) back() }
  return (
    <div className="flex min-h-0 flex-col">
      <div className="mb-2 flex min-h-11 items-center gap-1">
        <button type="button" aria-label="ກັບຄືນໄປກັ່ນຕອງ" onClick={back} className="vks-press -ml-2 flex size-11 items-center justify-center rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft className="size-5" /></button>
        <b className="min-w-0 flex-1 truncate text-base leading-normal">{g.title}</b>
      </div>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input autoFocus type="search" role="combobox" aria-expanded aria-controls={id} aria-autocomplete="list" aria-activedescendant={act >= 0 ? id + "-" + act : undefined}
          placeholder={g.placeholder ?? "ຄົ້ນຫາ"} aria-label={g.placeholder ?? "ຄົ້ນຫາ"} value={q} onChange={(e) => { setQ(e.target.value); setAct(-1) }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const d = e.key === "ArrowDown" ? 1 : -1; setAct((a) => rows.length ? (a < 0 ? (d > 0 ? 0 : rows.length - 1) : (a + d + rows.length) % rows.length) : -1) }
            else if (e.key === "Enter" && rows.length) { e.preventDefault(); pick(rows[act < 0 ? 0 : act]) }
            else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); back() }
          }}
          className="vks-field h-11 w-full rounded-xl border border-input bg-card pl-9 pr-3 text-base focus-visible:border-ring focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden" />
      </div>
      <ul role="listbox" id={id} aria-label={typeof g.title === "string" ? g.title : undefined} className="vks-rows-in mt-2 max-h-72 min-h-0 overflow-y-auto overscroll-contain">
        {rows.map((o, i) => {
          const on = o ? val.includes(o.value) : false
          return <li key={o ? o.value : "__all"} id={id + "-" + i} role="option" aria-selected={on} onClick={() => pick(o)} onMouseDown={(e) => e.preventDefault()} style={{ "--i": i } as React.CSSProperties}
            className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm hover:bg-muted", act === i && "bg-accent shadow-[inset_3px_0_0_var(--ring)]")}>
            {o?.dot && <span aria-hidden className={cn("size-2 rounded-full", o.dot)} />}
            <span className={cn("min-w-0 flex-1 truncate", on && "font-semibold")}>{o ? o.label : "ທັງໝົດ"}</span>
            {o?.count != null && <span className="text-xs tabular-nums text-muted-foreground">{o.count}</span>}
            {on && <Check aria-hidden className="size-4 text-primary" />}</li>
        })}
        {!rows.length && <li role="presentation" className="px-3 py-3 text-sm text-muted-foreground">ບໍ່ພົບ · ລອງຄຳຄົ້ນອື່ນ</li>}
      </ul>
    </div>
  )
}

/**
 * Use for the ກັ່ນຕອງ button of a list page: a count badge of the groups in use; opens a popover (a bottom sheet under
 * 768 px) with one block per group — ≤ 6 options as chips with counts, 7+ as a closed field that pushes a searchable list
 * (↓ ↑ Enter Esc) inside the same panel (never a popover on a popover). Show the chosen ones as removable Chips under the
 * ControlRow. For 1–3 everyday filters use FilterChips in ControlRow quick instead.
 */
export function FilterPopover({ groups, value, onChange, label = "ກັ່ນຕອງ", title = "ກັ່ນຕອງ", note = "ຕົວເລກ = ຈຳນວນທີ່ຈະເຫັນ", onClear, className }: {
  groups: FilterGroup[]; value: FilterValue; onChange: (v: FilterValue) => void
  /** Button text. */ label?: React.ReactNode; title?: React.ReactNode
  /** One muted line beside the title. */ note?: React.ReactNode
  /** Shows ລ້າງ in the panel when something is chosen (default: clears every group). */ onClear?: () => void
  className?: string
}) {
  const phone = useIsMobile("(max-width: 767px)"), nested = useInSheet()
  const [open, setOpen] = React.useState(false), [view, setView] = React.useState<string | null>(null)
  const n = activeFilterCount(value)
  const set = (k: string, v: string[]) => onChange({ ...value, [k]: v })
  const back = () => { const k = view; setView(null); requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-fcb='" + k + "']")?.focus()) }
  const openChange = (o: boolean) => { setOpen(o); if (!o) setView(null) }
  const clear = () => (onClear ? onClear() : onChange(Object.fromEntries(groups.map((g) => [g.key, []]))))
  const cur = groups.find((g) => g.key === view)
  const body = cur ? <ComboList g={cur} val={value[cur.key] ?? []} set={(v) => set(cur.key, v)} back={back} /> : (
    <div className="grid gap-4">
      {groups.map((g) => {
        const val = value[g.key] ?? []
        if (filterUsesChips(g)) return <div key={g.key} className="grid gap-2"><h4 className="text-sm font-semibold leading-normal">{g.title}</h4><Chips g={g} val={val} set={(v) => set(g.key, v)} /></div>
        const chosen = g.options.filter((o) => val.includes(o.value))
        return <div key={g.key} className="grid gap-2"><h4 className="text-sm font-semibold leading-normal">{g.title}</h4>
          <button type="button" data-fcb={g.key} aria-haspopup="listbox" onClick={() => setView(g.key)}
            className="flex h-11 w-full items-center gap-2 rounded-xl border border-input bg-card pl-3 pr-2.5 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className={cn("min-w-0 flex-1 truncate", chosen.length ? "font-semibold" : "text-muted-foreground")}>{chosen.length ? chosen.map((o, i) => <React.Fragment key={o.value}>{i ? ", " : ""}{o.label}</React.Fragment>) : "ທັງໝົດ"}</span>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{chosen.length === 1 && chosen[0].count != null ? chosen[0].count : g.options.length + " ລາຍການ"}</span>
            <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" /></button></div>
      })}
    </div>
  )
  const head = !cur && <div className="mb-3 flex min-h-8 items-center gap-2 pr-8 md:pr-0">
    {phone ? <SheetTitle className="text-base">{title}</SheetTitle> : <b className="text-base">{title}</b>}
    <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{note}</span>
    {n > 0 && <button type="button" onClick={clear} className="h-9 shrink-0 rounded-lg px-2 text-sm font-semibold text-primary hover:bg-muted">ລ້າງ</button>}</div>
  const trigger = (
    <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={typeof label === "string" ? label + (n ? " · ເປີດຢູ່ " + n : "") : undefined} onClick={phone ? () => setOpen(true) : undefined}
      className={cn("vks-press inline-flex h-11 items-center gap-2 rounded-xl border border-input bg-card px-4 text-sm font-semibold hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4", className)}>
      <SlidersHorizontal aria-hidden /><span>{label}</span>
      {n > 0 && <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs font-bold tabular-nums text-primary-foreground">{n}</span>}
    </button>
  )
  if (phone) return <>{trigger}<Sheet open={open} onOpenChange={openChange}><SheetContent side="bottom" aria-describedby={undefined}>{cur && <SheetTitle className="sr-only">{title}</SheetTitle>}{head}{body}</SheetContent></Sheet></>
  return (
    <PO.Root open={open} onOpenChange={openChange} modal={nested}>
      <PO.Trigger asChild>{trigger}</PO.Trigger>
      <PO.Portal><PO.Content role="dialog" aria-label={typeof title === "string" ? title : "ກັ່ນຕອງ"} sideOffset={6} align="start" collisionPadding={8}
        onEscapeKeyDown={(e) => { if (view) { e.preventDefault(); back() } }}
        className="vks-float z-50 max-h-[var(--radix-popover-content-available-height)] w-[min(22.5rem,calc(100vw-1rem))] overflow-y-auto rounded-2xl border bg-popover px-4 pt-3 pb-4 text-popover-foreground shadow-[0_24px_60px_-20px_rgb(20_23_61/.45)] focus:outline-none">
        {head}{body}
        <PO.Close aria-label="ປິດ" className="sr-only"><X /></PO.Close>
      </PO.Content></PO.Portal>
    </PO.Root>
  )
}

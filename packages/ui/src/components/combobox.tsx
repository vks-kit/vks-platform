import * as React from "react"
import { Popover } from "radix-ui"
import { Check, ChevronDown, Loader2, Plus, Search, X } from "lucide-react"
import { cn } from "../lib/cn"
import { normalizeLao } from "@vks-kit/types"
import { useIsMobile } from "../lib/use-media"
import { Sheet, SheetContent, SheetTitle, InSheetView, useInSheet } from "./overlay"
import { Empty } from "./feedback"

export type Option = { value: string; label: string; hint?: string }
export const filterOptions = (opts: Option[], q: string) => {
  const n = normalizeLao(q).toLowerCase().trim()
  return n ? opts.filter((o) => normalizeLao(o.label + " " + (o.hint ?? "")).toLowerCase().includes(n)) : opts
}

/** 0.9: the action row under a Combobox list ("+ ເພີ່ມບ້ານໃໝ່"). onSelect gets what is typed in the search box. */
export type ComboboxFooterAction = { label: React.ReactNode | ((query: string) => React.ReactNode); onSelect: (query: string) => void; icon?: React.ReactNode }

function List({ options, selected, onPick, multi, searchable, fill, footer, onFooter }: { options: Option[]; selected: string[]; onPick: (v: string) => void; multi: boolean; searchable: boolean; fill?: boolean; footer?: ComboboxFooterAction; onFooter?: () => void }) {
  const [q, setQ] = React.useState(""), shown = filterOptions(options, q)
  return (
    <div className={cn("flex flex-col", fill ? "min-h-0 flex-1" : "max-h-[60dvh] min-h-0")}>
      {searchable && <div className="relative mb-2"><Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="ຄົ້ນຫາ..." aria-label="ຄົ້ນຫາໃນລາຍການ" className="h-11 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div>}
      <ul role="listbox" aria-multiselectable={multi} className="vks-rows-in overflow-y-auto overscroll-contain">
        {shown.length === 0 && <li><Empty size="sm" icon={<Search />} title="ບໍ່ພົບຂໍ້ມູນ" hint={q ? "ລອງຄຳຄົ້ນອື່ນ" : undefined} /></li>}
        {shown.map((o, i) => {
          const on = selected.includes(o.value)
          return <li key={o.value} role="option" aria-selected={on} style={{ "--i": i } as React.CSSProperties}>
            <button type="button" onClick={() => onPick(o.value)} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none">
              <span className={cn("flex size-5 shrink-0 items-center justify-center rounded border", on ? "border-primary bg-primary text-primary-foreground" : "border-input", !multi && "rounded-full")}>{on && <Check className="size-3.5" />}</span>
              <span className="flex-1">{o.label}{o.hint && <span className="ml-2 text-xs text-muted-foreground">{o.hint}</span>}</span></button></li>
        })}
      </ul>
      {footer && <div className="mt-1 shrink-0 border-t pt-1">
        <button type="button" data-slot="combobox-footer" onClick={() => { footer.onSelect(q.trim()); onFooter?.() }}
          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-primary hover:bg-muted focus-visible:bg-muted focus-visible:outline-none [&_svg]:size-4">
          {footer.icon ?? <Plus aria-hidden />}<span className="min-w-0 flex-1 truncate">{typeof footer.label === "function" ? footer.label(q.trim()) : footer.label}</span></button>
      </div>}
    </div>
  )
}

/** Use for picking from a long list (8+ options, searchable). Popover on desktop; bottom sheet on phone; inside a Dialog/Sheet on phone it pushes a view in the same sheet (never a sheet on a sheet). For up to ~7 options use RadioGroup or FilterChips instead. Replaces the old jt-select. */
export function Combobox({ options, value, onChange, multiple = false, placeholder = "ເລືອກ...", searchable = true, className, footerAction }: {
  options: Option[]; value: string[]; onChange: (v: string[]) => void; multiple?: boolean; placeholder?: string; searchable?: boolean; className?: string
  /**
   * 0.9: one action row pinned under the list ("+ ເພີ່ມບ້ານໃໝ່"), for when the right item is missing. onSelect gets the
   * search text (so "ເພີ່ມ …" can start pre-filled) and the list closes. label may be a function of the search text.
   */
  footerAction?: ComboboxFooterAction
}) {
  const mobile = useIsMobile(), nested = useInSheet(), [open, setOpen] = React.useState(false)
  const close = () => setOpen(false)
  const pick = (v: string) => { if (multiple) onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]); else { onChange([v]); setOpen(false) } }
  const labels = value.map((v) => options.find((o) => o.value === v)?.label ?? v)
  const trigger = (
    <button type="button" data-open={open || undefined} onClick={mobile ? () => setOpen(true) : undefined} className={cn("flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card py-2 pl-3 pr-2.5 text-left text-sm transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[open]:border-primary data-[open]:ring-2 data-[open]:ring-ring/30", className)}>
      <span className={cn("flex flex-wrap gap-1", !labels.length && "text-muted-foreground")}>
        {labels.length === 0 ? placeholder : multiple ? labels.map((l, i) => <span key={i} className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-xs font-semibold">{l}</span>) : labels[0]}</span>
      <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-[var(--ease-spring)]", open && "rotate-180")} /></button>
  )
  const list = <List options={options} selected={value} onPick={pick} multi={multiple} searchable={searchable} footer={footerAction} onFooter={close} />
  if (mobile && nested) return <>{trigger}<InSheetView open={open} onBack={() => setOpen(false)} title={placeholder}>
    <List fill options={options} selected={value} onPick={pick} multi={multiple} searchable={searchable} footer={footerAction} onFooter={close} />
    {multiple && <button type="button" onClick={() => setOpen(false)} className="vks-press mt-3 h-12 w-full shrink-0 rounded-xl bg-primary text-base font-semibold text-primary-foreground">ຕົກລົງ{value.length ? " (" + value.length + ")" : ""}</button>}
  </InSheetView></>
  if (mobile) return <>{trigger}<Sheet open={open} onOpenChange={setOpen}><SheetContent side="bottom"><SheetTitle>{placeholder}</SheetTitle><div className="mt-3">{list}</div></SheetContent></Sheet></>
  return (
    <Popover.Root open={open} onOpenChange={setOpen} modal={nested}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal><Popover.Content sideOffset={6} align="start" collisionPadding={12} className="vks-float z-50 flex max-h-[var(--radix-popover-content-available-height)] flex-col w-[var(--radix-popover-trigger-width)] min-w-56 origin-[var(--radix-popover-content-transform-origin)] rounded-xl border bg-card p-2 shadow-[0_18px_40px_-16px_rgb(20_23_61/.35),0_2px_6px_-2px_rgb(20_23_61/.12)]">{list}</Popover.Content></Popover.Portal>
    </Popover.Root>
  )
}

/** Toggle chips. Single or multi. Use for up to ~8 filters; more than 3 filters on phone should go in a filter sheet. */
export function FilterChips({ options, value, onChange, multiple = false, className }: { options: Option[]; value: string[]; onChange: (v: string[]) => void; multiple?: boolean; className?: string }) {
  return (
    <div className={cn("flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible [scrollbar-width:none]", className)} role="group">
      {options.map((o) => {
        const on = value.includes(o.value)
        return <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(multiple ? (on ? value.filter((x) => x !== o.value) : [...value, o.value]) : on ? [] : [o.value])}
          className={cn("vks-press h-11 shrink-0 rounded-full md:pointer-fine:h-9 border px-4 text-sm font-semibold transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-muted")}>{o.label}</button>
      })}
    </div>
  )
}

/** Use for a plain inline search field that filters a list on the page. For picking one value from a long list use Combobox instead; for an iOS search bar with Cancel use SearchBar instead; for app-wide jump-to use CommandPalette instead. 0.9.2: the × clears at once and the old words dissolve upward. 0.9.3: busy + busyLabel while a server search runs. */
export function SearchBox({ value, onChange, placeholder = "ຄົ້ນຫາ...", label, className, busy, busyLabel, collapsed, onOpenChange }: { value: string; onChange: (v: string) => void; placeholder?: string
  /** 0.9.2: accessible name; the placeholder vanishes once typed in, so it is not a label. Default "ຄົ້ນຫາ". */
  label?: string; className?: string
  /** 0.9.3: a server search is running: the icon turns into a spinner and a thin line sweeps under the field. */
  busy?: boolean
  /** 0.9.3: one short line under the field while busy, e.g. "ກຳລັງຄົ້ນຫາໃນ 412 ລາຍການ…" (read out by screen readers). */
  busyLabel?: React.ReactNode
  /** 0.9.3: start as a 44 px magnifier button (small phone headers); tap it and the field grows out of it and takes focus.
   *  Esc, or leaving it empty, shrinks it back. Put it last in a flex header; hide the title while open via onOpenChange. */
  collapsed?: boolean
  /** 0.9.3: collapsed only: told when the field opens or shrinks back. */
  onOpenChange?: (open: boolean) => void }) {
  const [ghost, setGhost] = React.useState<{ text: string; n: number } | null>(null)
  const [opened, setOpened] = React.useState(false)
  const open = !collapsed || opened || !!value
  const setOpen = (v: boolean) => { setOpened(v); onOpenChange?.(v) }
  const clear = () => { setGhost((g) => ({ text: value, n: (g?.n ?? 0) + 1 })); onChange("") }
  if (!open) return (
    <button type="button" aria-label={label ?? "ຄົ້ນຫາ"} aria-expanded={false} onClick={() => setOpen(true)}
      className={cn("vks-press ml-auto grid size-11 shrink-0 place-items-center rounded-full text-current hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <Search className="size-5" />
    </button>
  )
  return (
    <div className={cn("relative", collapsed && "vks-sb-open min-w-0 flex-1", className)}
      onKeyDown={collapsed ? (e) => { if (e.key === "Escape") { onChange(""); setOpen(false) } } : undefined}
      onBlur={collapsed ? (e) => { if (!value && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false) } : undefined}>
      {collapsed && <span aria-hidden className="vks-sb-bg pointer-events-none absolute inset-x-0 top-0 h-11 rounded-lg border border-input bg-card" />}
      {busy ? <Loader2 aria-hidden className="absolute left-3 top-3.5 size-4 animate-spin text-gold" /> : <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />}
      {busy && <span aria-hidden className="pointer-events-none absolute inset-x-px top-[2.6rem] h-0.5 overflow-hidden rounded-b-lg"><span className="vks-sweep block h-full w-2/5 bg-gold" /></span>}
      <input type="search" autoFocus={collapsed && opened} aria-label={label ?? "ຄົ້ນຫາ"} aria-busy={busy || undefined} value={value} onChange={(e) => { setGhost(null); onChange(e.target.value) }} placeholder={ghost && !value ? "" : placeholder} className={cn("h-11 w-full rounded-lg border pl-9 pr-10 text-base", collapsed ? "relative border-transparent bg-transparent" : "border-input bg-card", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden")} />
      {ghost && !value && <span key={ghost.n} aria-hidden onAnimationEnd={() => setGhost(null)} className="vks-dissolve absolute inset-y-0 left-9 right-10 flex items-center overflow-hidden whitespace-nowrap text-base">{ghost.text}</span>}
      {value && <button type="button" aria-label="clear" onClick={clear} className="absolute right-0 top-0 flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"><X className="size-4" /></button>}
      {busyLabel !== undefined && <p role="status" className="mt-1.5 min-h-5 text-xs leading-normal text-muted-foreground">{busy ? busyLabel : null}</p>}
    </div>
  )
}

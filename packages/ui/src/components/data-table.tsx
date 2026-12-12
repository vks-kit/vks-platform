import * as React from "react"
import { cn } from "../lib/cn"
import { useIsMobile } from "../lib/use-media"
import { Skeleton, Empty } from "./feedback"
import { ArrowUp } from "lucide-react"
import { TH, sortRows, nextSort, type SortState } from "./table"
import { SwipeRow } from "./touch"

/* 0.9 pinned columns: an opaque fill that matches the row (card / zebra); only the LAST pinned column draws the soft edge.
   left = sum of the measured widths of the pinned columns before it (pinLefts, ResizeObserver). */
const PIN_TH = "sticky z-[2] bg-bar"
const PIN_TD = "sticky z-[1] bg-card group-odd/tr:bg-[color-mix(in_oklab,var(--muted)_30%,var(--card))]"
const PIN_EDGE = "shadow-[1px_0_0_var(--border)]"

/** Delay of row i when rows fill in after a load: 40 ms apart, only the first 8 rows wait, so the whole list is in under 400 ms. */
export function revealDelay(i: number): number { return Math.min(Math.max(0, i), 7) * 40 }

export type Column<T> = { key: string; header: string; cell: (row: T) => React.ReactNode; /** important columns stay in the top of a mobile card, others drop to the footer */ primary?: boolean; className?: string
  /** phone rows (mode="rows"): "title" = line 1, "sub" = line 2 (joined with ·), "action" = the button on the right; other columns are hidden.
   *  0.9: "lead" = left of both lines (an Avatar), "chip" = after the title on line 1 (a status Badge) */
  row?: "title" | "sub" | "action" | "lead" | "chip"
  /** value used for sorting; give it to make the header clickable */ sortValue?: (row: T) => string | number | Date | null | undefined
  /** 0.9.2: table view alignment. "right" for numbers (money, counts, %): header and cells line up on the right with tabular figures. */
  align?: "left" | "right" | "center" }

/** 0.9: the second action behind a left swipe in mode="rows". */
export type DataTableSwipe<T> = { label: string; icon?: React.ReactNode; onAction: (row: T) => void }

/**
 * Rule from the old kit: a table with more than 4 columns becomes a card list on phones.
 * Primary columns show at the top of the card, the rest as label / value rows. For a long list a person works through on a
 * phone (calls, tasks), prefer mode="rows": 2-line rows, ~8 per screen, instead of ~2 tall cards.
 * States: loading = skeleton rows, empty = Empty, error = inline retry. Always ship all three.
 */
export function DataTable<T>({ columns, rows, rowKey, onRowClick, loading, error, onRetry, emptyTitle = "ຍັງບໍ່ມີຂໍ້ມູນ", emptyHint, emptyAction, forceCards, mode = "auto", sort: sortProp, onSortChange, defaultSort = null, reveal = "stagger", skeletonRows = 4, stickyFirst, rowsLook = "cards", rowsAt = "phone", swipe, rowLabel }: {
  columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; onRowClick?: (r: T) => void; loading?: boolean
  error?: string | null; onRetry?: () => void; emptyTitle?: string
  /** 0.9.2: one muted line under the empty title, and the next step (a Button such as "+ ເພີ່ມຍາມ") so the empty table is not a dead end. */
  emptyHint?: React.ReactNode; emptyAction?: React.ReactNode; /** @deprecated use mode="cards" */ forceCards?: boolean
  /** auto = cards on a phone when there are more than 4 columns (default) · table = always a table · cards = always cards
   *  · rows = phone: compact 2-line rows (columns marked row: title / sub / action), ~72 px each instead of a tall label/value card */
  mode?: "auto" | "table" | "cards" | "rows"
  /** controlled sort (e.g. server-side); omit to let the table sort rows itself */ sort?: SortState; onSortChange?: (s: SortState) => void; defaultSort?: SortState
  /** When rows arrive after the skeleton: "stagger" = they fill in top to bottom (≤ 8 rows staggered, under 400 ms in total), "none" = all at once. */
  reveal?: "stagger" | "none"
  /** How many skeleton rows to show while loading (match the page size so nothing jumps). Default 4. */
  skeletonRows?: number
  /** 0.9: table view: the first column(s) stay put while the table scrolls sideways. true = 1 column; a number = that many (e.g. 2 = ID + name). */
  stickyFirst?: boolean | number
  /** 0.9: mode="rows": "cards" (default) = each row its own card; "list" = one card, rows split by lines, 56 px each (HR phone list). */
  rowsLook?: "cards" | "list"
  /** 0.9: mode="rows": "phone" (default) = 2-line rows only on a phone; "always" = at every width (a narrow side panel). */
  rowsAt?: "phone" | "always"
  /** 0.9: mode="rows": swipe a row left to show this second action (SwipeRow). Keep it in the row's ⋯ menu too. */
  swipe?: DataTableSwipe<T>
  /** 0.9: mode="rows": accessible name of a tappable row (default: none). */
  rowLabel?: (r: T) => string
}) {
  const mobile = useIsMobile()
  const [own, setOwn] = React.useState<SortState>(defaultSort)
  const sort = sortProp !== undefined ? sortProp : own
  const setSort = (s: SortState) => { if (sortProp === undefined) setOwn(s); onSortChange?.(s) }
  const sorted = React.useMemo(() => (onSortChange && sortProp !== undefined ? rows : sortRows(rows, sort, (r, k) => columns.find((c) => c.key === k)?.sortValue?.(r))), [rows, sort, columns, sortProp, onSortChange])
  const sortable = columns.filter((c) => c.sortValue)
  // mode="cards" (or legacy forceCards) always cards; "table" never; "auto" = phone + more than 4 columns
  const cards = mode === "cards" || !!forceCards || (mode === "auto" && mobile && columns.length > 4)
  const compact = mode === "rows" && (mobile || rowsAt === "always")
  // after a load finishes, the first rows fade in one after another; re-sorting keeps the existing quick fade
  const wasLoading = React.useRef(!!loading), [arrived, setArrived] = React.useState(0)
  React.useEffect(() => { if (wasLoading.current && !loading) setArrived((n) => n + 1); wasLoading.current = !!loading }, [loading])
  /* 0.9 pinned columns: measure the header cells so pinned column N sits after the widths of columns 0..N-1 (hooks stay above the early returns) */
  const pinN = stickyFirst === true ? 1 : typeof stickyFirst === "number" ? Math.max(0, Math.floor(stickyFirst)) : 0
  const tableRef = React.useRef<HTMLTableElement>(null)
  const [pinLefts, setPinLefts] = React.useState<number[]>([])
  React.useLayoutEffect(() => {
    const tb = tableRef.current
    if (!tb || pinN < 2) { setPinLefts((p) => (p.length ? [] : p)); return }
    const measure = () => {
      const ths = Array.from(tb.querySelectorAll<HTMLTableCellElement>("thead th")).slice(0, pinN)
      let x = 0; const next = ths.map((th) => { const l = x; x += th.getBoundingClientRect().width; return Math.round(l * 100) / 100 })
      setPinLefts((p) => (p.length === next.length && p.every((v, i) => v === next[i]) ? p : next))
    }
    measure()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null
    tb.querySelectorAll("thead th").forEach((th, i) => { if (i < pinN) ro?.observe(th) })
    return () => ro?.disconnect()
  }, [pinN, rows, columns])
  const stagger = reveal === "stagger" && arrived > 0
  const delay = (i: number): React.CSSProperties | undefined => (stagger ? { animationDelay: revealDelay(i) + "ms" } : undefined)
  if (error) return <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm"><b className="text-destructive">{error}</b>{onRetry && <button onClick={onRetry} className="-my-3 ml-3 inline-flex min-h-11 items-center px-1 font-semibold underline">ລອງໃໝ່</button>}</div>
  if (loading) return <div className="space-y-2" aria-busy="true">{Array.from({ length: Math.max(1, skeletonRows) }, (_, i) => <Skeleton key={i} className={cn("w-full", compact ? "h-[4.5rem] rounded-xl" : "h-12")} />)}</div>
  if (rows.length === 0) return <Empty title={emptyTitle} hint={emptyHint} action={emptyAction} />
  if (compact) {
    // 2 short lines + one action: about 8 per phone screen. grid minmax(0,1fr): a row never gets wider than the screen.
    const pick = (k: NonNullable<Column<T>["row"]>) => columns.filter((c) => c.row === k)
    const title = pick("title").length ? pick("title") : columns.slice(0, 1), sub = pick("sub"), act = pick("action"), lead = pick("lead"), chip = pick("chip")
    if (rowsLook === "list" || swipe || lead.length || chip.length) {
      // 0.9 HR phone list: avatar · name + chip / sub line · action; optional swipe-left second action
      const list = rowsLook === "list"
      return (
        <ul key={"a" + arrived} className={cn("grid grid-cols-[minmax(0,1fr)]", list ? "overflow-hidden rounded-xl border bg-card" : "gap-2")}>
          {sorted.map((r, i) => {
            const body = (
              <div className={cn("flex w-full min-w-0 items-center gap-2 bg-card py-[3px] pl-3 pr-2", list ? "min-h-14" : "min-h-[4.5rem] rounded-xl border")}>
                <div role={onRowClick ? "button" : undefined} tabIndex={onRowClick ? 0 : undefined} aria-label={onRowClick && rowLabel ? rowLabel(r) : undefined}
                  onClick={() => onRowClick?.(r)} onKeyDown={(e) => e.key === "Enter" && onRowClick?.(r)}
                  className={cn("flex min-h-[50px] min-w-0 flex-1 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", onRowClick && "cursor-pointer")}>
                  {lead.map((c) => <span key={c.key} className="shrink-0">{c.cell(r)}</span>)}
                  <span className="flex min-w-0 flex-1 flex-col leading-normal">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <b className="min-w-0 truncate text-base font-semibold">{title.map((c) => <React.Fragment key={c.key}>{c.cell(r)}</React.Fragment>)}</b>
                      {chip.map((c) => <span key={c.key} className="shrink-0">{c.cell(r)}</span>)}
                    </span>
                    {sub.length > 0 && <span className="min-w-0 truncate text-xs text-muted-foreground">{sub.map((c, j) => <React.Fragment key={c.key}>{j > 0 && " · "}{c.cell(r)}</React.Fragment>)}</span>}
                  </span>
                </div>
                {act.length > 0 && <div className="flex shrink-0 items-center gap-1.5" onClick={(e) => e.stopPropagation()}>{act.map((c) => <React.Fragment key={c.key}>{c.cell(r)}</React.Fragment>)}</div>}
              </div>
            )
            return (
              <li key={rowKey(r)} className={cn("min-w-0", list && i > 0 && "border-t", stagger && "vks-fade-up")} style={delay(i)}>
                {swipe ? <SwipeRow className={list ? "rounded-none" : undefined} actionLabel={swipe.label} icon={swipe.icon} onAction={() => swipe.onAction(r)}>{body}</SwipeRow> : body}
              </li>
            )
          })}
        </ul>
      )
    }
    return (
      <ul key={"a" + arrived} className="grid grid-cols-[minmax(0,1fr)] gap-2">
        {sorted.map((r, i) => (
          <li key={rowKey(r)} className={cn("min-w-0", stagger && "vks-fade-up")} style={delay(i)}>
            <div role={onRowClick ? "button" : undefined} tabIndex={onRowClick ? 0 : undefined} onClick={() => onRowClick?.(r)} onKeyDown={(e) => e.key === "Enter" && onRowClick?.(r)}
              className={cn("flex min-h-[4.5rem] w-full min-w-0 items-center gap-3 rounded-xl border bg-card px-3 py-2", onRowClick && "vks-press cursor-pointer")}>
              <div className="min-w-0 flex-1 leading-normal">
                <div className="flex min-w-0 items-center gap-2 font-semibold [&>*]:min-w-0 [&>*]:truncate">{title.map((c) => <React.Fragment key={c.key}>{c.cell(r)}</React.Fragment>)}</div>
                {sub.length > 0 && <div className="flex min-w-0 items-center gap-1 truncate text-xs text-muted-foreground">{sub.map((c, i) => <React.Fragment key={c.key}>{i > 0 && <span aria-hidden>·</span>}<span className="min-w-0 truncate">{c.cell(r)}</span></React.Fragment>)}</div>}
              </div>
              {act.length > 0 && <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>{act.map((c) => <React.Fragment key={c.key}>{c.cell(r)}</React.Fragment>)}</div>}
            </div>
          </li>
        ))}
      </ul>
    )
  }
  if (cards) {
    const prim = columns.filter((c) => c.primary), rest = columns.filter((c) => !c.primary), top = prim.length ? prim : columns.slice(0, 2), bottom = prim.length ? rest : columns.slice(2)
    return (
      <div className="space-y-2">
      {sortable.length > 0 && <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {sortable.map((c) => { const on = sort?.key === c.key; return (
          <button key={c.key} type="button" onClick={() => setSort(nextSort(sort, c.key))} className={cn("vks-press inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>
            {c.header}{on ? <ArrowUp data-dir={sort!.dir} className="vks-sort size-3.5" /> : null}</button>) })}
      </div>}
      <ul key={(sort ? sort.key + sort.dir : "none") + arrived} className="space-y-2">
        {sorted.map((r, i) => (
          <li key={rowKey(r)} className="vks-fade-up" style={{ animationDelay: (stagger ? revealDelay(i) : Math.min(i, 7) * 40) + "ms" }}>
            <div role={onRowClick ? "button" : undefined} tabIndex={onRowClick ? 0 : undefined} onClick={() => onRowClick?.(r)} onKeyDown={(e) => e.key === "Enter" && onRowClick?.(r)}
              className={cn("rounded-xl border bg-card p-3", onRowClick && "vks-press cursor-pointer")}>
              <div className="space-y-0.5 font-semibold">{top.map((c) => <div key={c.key}>{c.cell(r)}</div>)}</div>
              {bottom.length > 0 && <dl className="mt-2 grid gap-1 border-t pt-2 text-sm">{bottom.map((c) => <div key={c.key} className="flex justify-between gap-3"><dt className="text-muted-foreground">{c.header}</dt><dd className="text-right">{c.cell(r)}</dd></div>)}</dl>}
            </div>
          </li>
        ))}
      </ul>
      </div>
    )
  }
  const pinCls = (ci: number, base: string) => ci < pinN ? cn(base, ci === pinN - 1 && PIN_EDGE) : undefined
  const pinStyle = (ci: number): React.CSSProperties | undefined => ci < pinN ? { left: pinLefts[ci] ?? 0 } : undefined
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table ref={tableRef} className="w-full text-sm">
        <thead className="bg-bar text-bar-foreground"><tr>{columns.map((c, ci) => <TH key={c.key} align={c.align} style={pinStyle(ci)} className={cn(pinCls(ci, PIN_TH), c.className)} sortKey={c.sortValue ? c.key : undefined} sort={sort} onSort={setSort}>{c.header}</TH>)}</tr></thead>
        <tbody key={(sort ? sort.key + sort.dir : "none") + arrived} className="vks-rows">{sorted.map((r, i) => (
          <tr key={rowKey(r)} onClick={() => onRowClick?.(r)} style={delay(i)} className={cn("group/tr border-t odd:bg-muted/30", onRowClick && "cursor-pointer hover:bg-accent")}>{columns.map((c, ci) => <td key={c.key} data-pin={ci < pinN ? "" : undefined} style={pinStyle(ci)} className={cn(c.align === "right" ? "text-right tabular-nums" : c.align === "center" ? "text-center" : undefined, "px-3 py-2.5", pinCls(ci, PIN_TD), ci < pinN && onRowClick && "group-hover/tr:bg-accent", c.className)}>{c.cell(r)}</td>)}</tr>))}
        </tbody>
      </table>
    </div>
  )
}
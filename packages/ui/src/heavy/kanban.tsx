import * as React from "react"
import { createPortal } from "react-dom"
import {
  DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, pointerWithin, rectIntersection, useSensor, useSensors, useDroppable,
  closestCenter, type CollisionDetection, type DragEndEvent, type DragOverEvent, type DragStartEvent, type Modifier,
} from "@dnd-kit/core"
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { ArrowDown, ArrowUp, Check, ChevronRight, GripVertical, Plus } from "lucide-react"
import { haptics } from "@vks-kit/core"
import { cn } from "../lib/cn"
import { useIsMobile } from "../lib/use-media"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../components/overlay"

export type KanbanTone = "muted" | "primary" | "warning" | "success" | "destructive"
export type KanbanChipTone = "neutral" | "info" | "success" | "warning" | "danger" | "gold"
export type KanbanChip = { label: string; tone?: KanbanChipTone; icon?: React.ReactNode }
export type KanbanCard = { id: string; column: string; title: string; meta?: string; tone?: KanbanTone | "gold"
  /** 0.9: one row of status chips under the meta; only maxChips show, the rest become "+N" (full text in its title). */
  chips?: KanbanChip[]
  /** 0.9: buttons at the bottom of the card, over a divider (stage actions). Clicks / keys there never drag or open the card. */
  actions?: React.ReactNode
  /** 0.9: id of a group inside the column (day buckets: today / tomorrow / later), see Kanban groups. */
  group?: string }
export type KanbanMove = { id: string; from: string; to: string; card: KanbanCard }
export type KanbanGroup = { id: string; /** "" = a bucket with no head (cards pinned above the first head) */ title: string; /** marks the head (gold dot), e.g. today */ accent?: boolean }
export type KanbanColumn = { id: string; title: string; tone?: KanbanTone
  /** 0.9.3: a panel at the top of the column, above its cards (not a card: no drag, not counted), e.g. a summary with a button. */
  top?: React.ReactNode }

const DOT: Record<KanbanTone, string> = { muted: "bg-muted-foreground/50", primary: "bg-primary", warning: "bg-warning", success: "bg-success", destructive: "bg-destructive" }
const EDGE: Record<KanbanTone | "gold", string> = { muted: "before:bg-muted-foreground/40", primary: "before:bg-primary", warning: "before:bg-warning", success: "before:bg-success", destructive: "before:bg-destructive", gold: "before:bg-gold" }
const CHIP: Record<KanbanChipTone, string> = { neutral: "bg-muted text-muted-foreground", info: "bg-primary/12 text-primary", success: "bg-success/15 text-success-text", warning: "bg-warning/15 text-warning-text", danger: "bg-destructive/15 text-destructive-text", gold: "bg-gold-tint text-foreground ring-1 ring-inset ring-gold/35" }

/** Chips that fit + how many are left for the "+N" chip. Pure, so it is unit tested. */
export function chipOverflow<T>(chips: T[] | undefined, max = 2): { shown: T[]; more: number; hidden: T[] } {
  const all = chips ?? [], n = Math.max(0, max)
  return { shown: all.slice(0, n), more: Math.max(0, all.length - n), hidden: all.slice(n) }
}

/**
 * Split one column's cards into group buckets in the order of groups (cards without a known group go last, under no head);
 * empty buckets are dropped. Pure, so it is unit tested.
 */
export function groupCards(cards: KanbanCard[], groups: KanbanGroup[] | undefined): { group: KanbanGroup | null; cards: KanbanCard[] }[] {
  if (!groups || !groups.length) return [{ group: null, cards }]
  const ids = new Set(groups.map((g) => g.id))
  const out = groups.map((g) => ({ group: g as KanbanGroup | null, cards: cards.filter((c) => c.group === g.id) }))
  out.push({ group: null, cards: cards.filter((c) => !c.group || !ids.has(c.group)) })
  return out.filter((b) => b.cards.length)
}

type CardCtx = { lines?: 1; maxChips: number; render?: (card: KanbanCard, ctx: { phone: boolean; lifted: boolean }) => React.ReactNode }

/** Move a card to another column (and position). Pure, so it is unit tested. */
export function moveCard(cards: KanbanCard[], id: string, toColumn: string, overId?: string): KanbanCard[] {
  const from = cards.findIndex((c) => c.id === id); if (from < 0) return cards
  const moved = { ...cards[from], column: toColumn }, rest = cards.filter((c) => c.id !== id)
  const at = overId ? rest.findIndex((c) => c.id === overId) : -1
  if (at >= 0) { rest.splice(at, 0, moved); return rest }
  const lastInCol = rest.map((c) => c.column).lastIndexOf(toColumn)
  rest.splice(lastInCol >= 0 ? lastInCol + 1 : rest.length, 0, moved); return rest
}

/**
 * Resolve a drop: `overId` is a card id or a column id.
 * Same column → reorder; other column → move (before the card, or to the end of the column).
 * Returns null when the target is unknown. Pure, so it is unit tested.
 */
export function dropCard(cards: KanbanCard[], id: string, overId: string, columnIds: string[]): { cards: KanbanCard[]; to: string } | null {
  const a = cards.find((c) => c.id === id); if (!a) return null
  const overCard = cards.find((c) => c.id === overId)
  const to = overCard ? overCard.column : columnIds.includes(overId) ? overId : null
  if (!to) return null
  if (overCard && overCard.column === a.column) {
    if (overId === id) return { cards, to }
    return { cards: arrayMove(cards, cards.indexOf(a), cards.indexOf(overCard)), to }
  }
  if (!overCard && to === a.column) return { cards, to }
  return { cards: moveCard(cards, id, to, overCard?.id), to }
}

/** cardLines / maxChips / renderCard from Kanban props, read by every card body (desktop, drag overlay, phone). */
const LinesCtx = React.createContext<CardCtx>({ maxChips: 2 })

/** Stops a press inside the action row from starting a drag, opening the card or the keyboard drag. */
const stop = { onPointerDown: (e: React.SyntheticEvent) => e.stopPropagation(), onKeyDown: (e: React.SyntheticEvent) => e.stopPropagation(), onClick: (e: React.SyntheticEvent) => e.stopPropagation() }

function CardBody({ card, lifted, phone }: { card: KanbanCard; lifted?: boolean; phone?: boolean }) {
  const { lines, maxChips, render } = React.useContext(LinesCtx)
  const rich = !!render || !!card.chips?.length || !!card.actions
  if (rich) {
    const { shown, more, hidden } = chipOverflow(card.chips, maxChips)
    return (
      <div data-slot="kanban-card" className={cn("relative overflow-hidden rounded-2xl border bg-card p-3 pl-3.5 text-card-foreground",
        "before:absolute before:inset-y-0 before:left-0 before:w-1", EDGE[card.tone ?? "muted"],
        lifted ? "rotate-2 scale-[1.04] shadow-[0_18px_40px_-12px_rgb(0_0_0/.35)] ring-2 ring-primary/30" : "shadow-sm transition-shadow hover:shadow-md")}>
        {render ? render(card, { phone: !!phone, lifted: !!lifted }) : <>
          <div className="flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold leading-normal" title={card.title}>{card.title}</div>
              {card.meta && <div className="truncate text-xs leading-normal text-muted-foreground" title={card.meta}>{card.meta}</div>}
            </div>
            {phone ? <ChevronRight aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" /> : <GripVertical aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />}
          </div>
          {shown.length > 0 && <div className="mt-1.5 flex h-[26px] min-w-0 flex-nowrap items-center gap-1">
            {shown.map((c, i) => <span key={i} title={c.label} className={cn("inline-flex min-w-0 max-w-full shrink items-center gap-1 truncate rounded-full px-2.5 py-0.5 text-xs font-semibold leading-normal [&_svg]:size-3 [&_svg]:shrink-0", CHIP[c.tone ?? "neutral"])}>{c.icon}<span className="truncate">{c.label}</span></span>)}
            {more > 0 && <span title={hidden.map((c) => c.label).join(" · ")} className="inline-flex shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold leading-normal text-muted-foreground">+{more}</span>}
          </div>}
        </>}
        {card.actions && <div {...stop} className="mt-2 grid auto-cols-[minmax(0,1fr)] grid-flow-col gap-1.5 border-t pt-2 [&>*]:min-w-0">{card.actions}</div>}
      </div>
    )
  }
  return (
    <div className={cn("vks-squircle relative flex items-start gap-2 overflow-hidden rounded-[8px] border bg-card p-3 pl-3.5 text-card-foreground",
      "before:absolute before:inset-y-0 before:left-0 before:w-1", EDGE[card.tone ?? "muted"],
      lifted ? "rotate-2 scale-[1.04] shadow-[0_18px_40px_-12px_rgb(0_0_0/.35)] ring-2 ring-primary/30" : "shadow-sm transition-shadow hover:shadow-md")}>
      <div className={cn("min-w-0 flex-1", phone && "py-0.5")}>
        <div className={cn("font-semibold leading-normal", lines === 1 && "truncate")} title={lines === 1 ? card.title : undefined}>{card.title}</div>
        {card.meta && <div className={cn("mt-0.5 text-xs leading-normal text-muted-foreground", lines === 1 && "truncate")} title={lines === 1 ? card.meta : undefined}>{card.meta}</div>}
      </div>
      {phone ? <ChevronRight aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" /> : <GripVertical aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />}
    </div>
  )
}

function Card({ card, onOpen }: { card: KanbanCard; onOpen?: (c: KanbanCard) => void }) {
  const s = useSortable({ id: card.id, data: { type: "card" } })
  return (
    <div ref={s.setNodeRef} {...s.attributes} {...s.listeners} onClick={onOpen ? () => onOpen(card) : undefined}
      style={{ transform: CSS.Translate.toString(s.transform), transition: s.transition, touchAction: "manipulation" }}
      className={cn("cursor-grab select-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
        s.isDragging && "opacity-35 [&>div]:border-dashed [&>div]:shadow-none")}>
      <CardBody card={card} />
    </div>
  )
}

/** Group head inside a column (day bucket): title + count, gold dot when accent. */
function GroupHead({ g, n }: { g: KanbanGroup; n: number }) {
  return <div data-slot="kanban-group" className={cn("flex items-center justify-between gap-1.5 border-b px-1 pb-1 pt-1.5 text-xs font-bold leading-normal", g.accent ? "text-foreground" : "text-muted-foreground")}>
    <span className="inline-flex items-center gap-1.5">{g.accent && <span aria-hidden className="size-2 rounded-full bg-gold" />}{g.title}</span><span className="tabular-nums">{n}</span></div>
}

function Column({ col, cards, onAdd, onOpen, emptyLabel, addLabel, groups }: { col: KanbanColumn; cards: KanbanCard[]; onAdd?: (col: string) => void; onOpen?: (c: KanbanCard) => void; emptyLabel: string; addLabel: string; groups?: KanbanGroup[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id, data: { type: "column" } })
  return (
    <section ref={setNodeRef} aria-label={col.title}
      className={cn("flex w-[82%] max-w-[20rem] shrink-0 snap-start flex-col rounded-2xl bg-muted/60 p-2 transition-[box-shadow,background-color] duration-200 md:w-auto md:max-w-none",
        col.tone === "destructive" && "bg-destructive/5 ring-1 ring-inset ring-destructive/25",   // 0.9.3: a "problem" column (overdue) is tinted
        isOver && "bg-muted ring-2 ring-primary/40")}>
      <header className="flex items-center gap-2 px-2 pb-2 pt-1">
        <span className={cn("size-2 rounded-full", DOT[col.tone ?? "muted"])} />
        <h3 className="min-w-0 flex-1 truncate text-sm font-bold leading-normal">{col.title}</h3>
        <span key={cards.length} className="vks-badge-pop min-w-6 rounded-full bg-background px-2 py-0.5 text-center text-xs font-semibold tabular-nums text-muted-foreground">{cards.length}</span>
      </header>
      {col.top && <div className="mb-2">{col.top}</div>}
      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-24 flex-1 flex-col gap-2">
          {groupCards(cards, groups).map((b, bi) => <React.Fragment key={b.group?.id ?? "_" + bi}>{b.group?.title && <GroupHead g={b.group} n={b.cards.length} />}{b.cards.map((c) => <Card key={c.id} card={c} onOpen={onOpen} />)}</React.Fragment>)}
          {cards.length === 0 && (
            <div className={cn("grid min-h-24 flex-1 place-items-center rounded-[8px] border-2 border-dashed px-3 text-center text-xs leading-normal text-muted-foreground transition-colors",
              isOver ? "border-primary/50 bg-primary/5" : "border-border")}>{emptyLabel}</div>
          )}
        </div>
      </SortableContext>
      {onAdd && (
        <button type="button" onClick={() => onAdd(col.id)}
          className="vks-press mt-2 flex min-h-11 items-center justify-center gap-1.5 rounded-[8px] text-sm font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground">
          <Plus className="size-4" />{addLabel}
        </button>
      )}
    </section>
  )
}

type KanbanProps = {
  columns: KanbanColumn[]; cards: KanbanCard[]; onChange: (cards: KanbanCard[], moved: { id: string; to: string }) => void
  onAdd?: (column: string) => void; onOpen?: (card: KanbanCard) => void; emptyLabel?: string; addLabel?: string; className?: string
  /**
   * 0.6: 1 = the title and the meta each stay on one line (longer text ends in …, full text on hover), so every card in
   * a column has the same height. Use it for boards people scan by row (appointments, tasks). Default: text wraps.
   */
  cardLines?: 1
  /** Phone only: heading of the move list in the card sheet. */
  moveLabel?: string; /** Phone only: text of the button that calls onOpen from the card sheet. */ openLabel?: string
  /**
   * Phone only. "move" (default, 0.5.x behaviour): a tap shows the "move to" sheet, with onOpen as its last button.
   * "open" (recommended when the card has its own actions): a tap opens the card (onOpen), the way every other list
   * works, and moving is done inside the record.
   */
  phoneTap?: "open" | "move"
  /**
   * 0.9: confirm hook before a card changes column (drag on desktop, move sheet on phone). Return false (or a promise of
   * false) to put the card back, e.g. after a stage dialog was cancelled; true = onChange runs. Reorders inside a column skip it.
   */
  onMove?: (move: KanbanMove) => boolean | Promise<boolean>
  /** 0.9: draw the inside of every card yourself (the frame, tone edge and action row stay). */
  renderCard?: (card: KanbanCard, ctx: { phone: boolean; lifted: boolean }) => React.ReactNode
  /** 0.9: how many chips before "+N". Default 2. */
  maxChips?: number
  /** 0.9: buckets inside every column (day groups: ມື້ນີ້ · ມື້ອື່ນ · ຕໍ່ໄປ) by card.group, each with a head and its count. */
  groups?: KanbanGroup[]
}
/** Run the onMove hook (if any) and then onChange; a refused move leaves the board as it was. */
async function confirmMove(p: KanbanProps, next: KanbanCard[], id: string, from: string, to: string) {
  if (from !== to && p.onMove) {
    const card = p.cards.find((c) => c.id === id); if (!card) return
    let ok = false
    try { ok = await p.onMove({ id, from, to, card }) } catch { ok = false }
    if (!ok) return
  }
  if (from !== to) haptics.success()
  p.onChange(next, { id, to })
}

function KanbanDesktop(props: KanbanProps) {
  const { columns, cards, onAdd, onOpen, emptyLabel = "ລາກບັດມາວາງບ່ອນນີ້", addLabel = "ເພີ່ມບັດ", className, groups } = props
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const colIds = React.useMemo(() => columns.map((c) => c.id), [columns])
  const [active, setActive] = React.useState<KanbanCard | null>(null)
  const [items, setItems] = React.useState(cards)
  // 0.9.2: the dropped order stays on screen while onMove runs (no snap back, then jump)
  const [held, setHeld] = React.useState<KanbanCard[] | null>(null)
  React.useEffect(() => { setHeld(null) }, [cards])
  const itemsRef = React.useRef(cards), startCol = React.useRef("")
  const set = (next: KanbanCard[]) => { itemsRef.current = next; setItems(next) }
  const view = active ? items : held ?? cards

  /* Pointer inside a card beats pointer inside its column; fall back to overlap (keyboard, or pointer in a gap). */
  const collide: CollisionDetection = React.useCallback((args) => {
    const hits = pointerWithin(args)
    if (hits.length) { const card = hits.find((h) => !colIds.includes(String(h.id))); return [card ?? hits[0]] }
    return rectIntersection(args)
  }, [colIds])

  const start = (e: DragStartEvent) => {
    const c = cards.find((x) => x.id === e.active.id) ?? null
    set(cards); setActive(c); startCol.current = c?.column ?? ""; haptics.tap()
  }
  const over = (e: DragOverEvent) => {
    if (!e.over) return
    const id = String(e.active.id), overId = String(e.over.id), cur = itemsRef.current
    const a = cur.find((c) => c.id === id), overCard = cur.find((c) => c.id === overId)
    const to = overCard ? overCard.column : colIds.includes(overId) ? overId : null
    if (!a || !to || to === a.column) return
    set(moveCard(cur, id, to, overCard?.id))
  }
  const end = (e: DragEndEvent) => {
    const id = String(e.active.id), cur = itemsRef.current
    setActive(null)
    if (!e.over) return
    const r = dropCard(cur, id, String(e.over.id), colIds)
    const next = r?.cards ?? cur, to = next.find((c) => c.id === id)?.column ?? startCol.current
    const changed = next.length !== cards.length || next.some((c, i) => c.id !== cards[i].id || c.column !== cards[i].column)
    if (!changed) return
    setHeld(next)
    void confirmMove(props, next, id, startCol.current, to).finally(() => setHeld(null))
  }

  return (
    <DndContext sensors={sensors} collisionDetection={collide} onDragStart={start} onDragOver={over} onDragEnd={end} onDragCancel={() => setActive(null)}>
      <div className={cn("-mx-1 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto scroll-px-1 px-1 pb-3 md:mx-0 md:grid md:snap-none md:px-0 md:grid-flow-col md:auto-cols-[minmax(8.5rem,1fr)] md:gap-2 md:overflow-x-auto", className)}>
        {columns.map((c) => <Column key={c.id} col={c} cards={view.filter((k) => k.column === c.id)} onAdd={onAdd} onOpen={onOpen} emptyLabel={emptyLabel} addLabel={addLabel} groups={groups} />)}
      </div>
      {/* Portal: a transformed ancestor (page enter animation) would otherwise offset the fixed overlay. */}
      {typeof document !== "undefined" && createPortal(
        <DragOverlay zIndex={60} dropAnimation={{ duration: 260, easing: "cubic-bezier(.32,.72,0,1)" }}>{active && <CardBody card={active} lifted />}</DragOverlay>, document.body)}
    </DndContext>
  )
}

/* Phone board: one column per screen (tabs + swipe). A tap opens the "move to" sheet, or the card (phoneTap="open"). No drag, so it never fights page scrolling. */
function KanbanPhone(props: KanbanProps) {
  const { columns, cards, onAdd, onOpen, addLabel = "ເພີ່ມບັດ", moveLabel = "ຍ້າຍໄປ", openLabel = "ເບິ່ງລາຍລະອຽດ", className, phoneTap, groups } = props
  const tapOpens = phoneTap === "open" && !!onOpen
  const [idx, setIdx] = React.useState(0), [picked, setPicked] = React.useState<string | null>(null)
  const track = React.useRef<HTMLDivElement>(null), tabs = React.useRef<(HTMLButtonElement | null)[]>([])
  const card = cards.find((c) => c.id === picked)
  const go = (i: number) => { const el = track.current; if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" }); setIdx(i) }
  const onScroll = () => { const el = track.current; if (!el) return; const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth)); if (i !== idx && i >= 0 && i < columns.length) { setIdx(i); haptics.tap() } }
  React.useEffect(() => { tabs.current[idx]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }) }, [idx])
  const move = (to: string) => {
    if (!card) return
    setPicked(null)
    if (to === card.column) return
    void confirmMove(props, moveCard(cards, card.id, to), card.id, card.column, to)
  }
  return (
    <div className={cn("space-y-3", className)}>
      <div role="tablist" aria-label="columns" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {columns.map((c, i) => { const n = cards.filter((k) => k.column === c.id).length, on = i === idx
          return <button key={c.id} ref={(el) => { tabs.current[i] = el }} role="tab" aria-selected={on} type="button" onClick={() => go(i)}
            className={cn("vks-press flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold leading-normal transition-colors",
              on ? "border-transparent bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>
            <span className={cn("size-2 rounded-full", on ? "bg-primary-foreground" : DOT[c.tone ?? "muted"])} />{c.title}
            <span key={n} className={cn("vks-badge-pop min-w-6 rounded-full px-1.5 text-center text-xs tabular-nums", on ? "bg-primary-foreground/20" : "bg-muted")}>{n}</span>
          </button> })}
      </div>
      <div ref={track} onScroll={onScroll} className="-mx-1 flex snap-x snap-mandatory items-start overflow-x-auto px-1 [scrollbar-width:none]">
        {columns.map((c) => { const list = cards.filter((k) => k.column === c.id)
          return <section key={c.id} aria-label={c.title} className="w-full shrink-0 snap-center space-y-2 px-0.5 pb-2">
            {c.top}
            {groupCards(list, groups).map((b, bi) => <React.Fragment key={b.group?.id ?? "_" + bi}>{b.group?.title && <GroupHead g={b.group} n={b.cards.length} />}
              {b.cards.map((k) => { const tap = () => (tapOpens ? onOpen!(k) : setPicked(k.id))
                // a card with its own buttons cannot be a <button> (no nested buttons): same look as a div role=button
                return k.actions
                  ? <div key={k.id} role="button" tabIndex={0} onClick={tap} onKeyDown={(e) => e.key === "Enter" && tap()} aria-haspopup="dialog"
                      className="vks-press block w-full cursor-pointer rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><CardBody card={k} phone /></div>
                  : <button key={k.id} type="button" onClick={tap} aria-haspopup="dialog"
                      className="vks-press block w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><CardBody card={k} phone /></button> })}
            </React.Fragment>)}
            {list.length === 0 && <div className="grid min-h-32 place-items-center rounded-xl border-2 border-dashed px-3 text-center text-sm leading-normal text-muted-foreground">ບໍ່ມີບັດໃນຄໍລຳນີ້</div>}
            {onAdd && <button type="button" onClick={() => onAdd(c.id)} className="vks-press flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed text-sm font-medium text-muted-foreground"><Plus className="size-4" />{addLabel}</button>}
          </section> })}
      </div>
      <Sheet open={!!card} onOpenChange={(o) => !o && setPicked(null)}>
        <SheetContent side="bottom">
          {card && <div className="space-y-3 leading-normal">
            <div className="pr-10"><SheetTitle>{card.title}</SheetTitle>{card.meta && <SheetDescription>{card.meta}</SheetDescription>}</div>
            <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{moveLabel}</div>
            <div className="space-y-1.5">
              {columns.map((c) => { const here = c.id === card.column
                return <button key={c.id} type="button" onClick={() => move(c.id)} aria-current={here || undefined}
                  className={cn("vks-press flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 text-left font-semibold", here ? "border-primary bg-primary/5" : "bg-card")}>
                  <span className={cn("size-2.5 rounded-full", DOT[c.tone ?? "muted"])} /><span className="min-w-0 flex-1 truncate">{c.title}</span>
                  {here && <Check className="size-4 text-primary" />}
                </button> })}
            </div>
            {onOpen && <button type="button" onClick={() => { setPicked(null); onOpen(card) }} className="vks-press flex min-h-12 w-full items-center justify-center gap-1 rounded-xl bg-muted text-sm font-semibold">{openLabel}<ChevronRight className="size-4" /></button>}
          </div>}
        </SheetContent>
      </Sheet>
    </div>
  )
}

/**
 * Task board. Desktop: drag cards between columns (mouse drags after 4 px; keyboard: Space + arrows; cards move live while dragging).
 * Desktop columns stay on one row and share the width (min 8.5rem); more than fit scroll sideways, never wrap to a second row.
 * Phone: no dragging — one column per screen with a tab strip (name + count) and swipe between columns; a tap opens the "move to" sheet, or with phoneTap="open" the card itself (onOpen).
 * 0.9: rich cards (chips row with +N, action row, gold edge) or renderCard, an onMove confirm hook (e.g. open the stage dialog;
 * false puts the card back) and groups = day buckets inside each column.
 * Use for status boards (todo / doing / done); for a plain list use ListGroup instead. Import from "@vks-kit/ui/kanban".
 */
export function Kanban(props: KanbanProps) {
  const mobile = useIsMobile()
  const ctx = React.useMemo<CardCtx>(() => ({ lines: props.cardLines, maxChips: props.maxChips ?? 2, render: props.renderCard }), [props.cardLines, props.maxChips, props.renderCard])
  return <LinesCtx.Provider value={ctx}>{mobile ? <KanbanPhone {...props} /> : <KanbanDesktop {...props} />}</LinesCtx.Provider>
}


/* ---------------- SortableList ---------------- */

/** Move the item at index from to index to. Pure, so it is unit tested. Out-of-range indexes return the same array. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list
  const next = list.slice(), [x] = next.splice(from, 1)
  next.splice(to, 0, x)
  return next
}

/** Keep a dragged row on its own column (vertical only) — like @dnd-kit/modifiers, without the extra package. */
const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 })

function SortRow<T>({ id, item, index, count, render, onStep, moveLabel, disabled }: {
  id: string; item: T; index: number; count: number; render: (item: T, index: number) => React.ReactNode
  onStep: (from: number, to: number) => void; moveLabel: (index: number) => string; disabled?: boolean
}) {
  const s = useSortable({ id, disabled })
  const btn = "vks-press flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted disabled:opacity-30 [&_svg]:size-4"
  return (
    <li ref={s.setNodeRef} style={{ transform: CSS.Translate.toString(s.transform), transition: s.transition }}
      className={cn("relative flex min-h-14 min-w-0 items-center gap-1 rounded-xl border bg-card pr-1 text-card-foreground",
        s.isDragging && "z-10 border-primary/40 shadow-[0_18px_36px_-16px_rgb(20_23_61/.45)]")}>
      <button type="button" {...s.attributes} {...s.listeners} aria-label={moveLabel(index)} disabled={disabled}
        className="flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing [&_svg]:size-5">
        <GripVertical aria-hidden />
      </button>
      <div className="min-w-0 flex-1 py-2 leading-normal">{render(item, index)}</div>
      {/* phones and screen readers: two plain buttons instead of a drag */}
      <span className="flex shrink-0 md:hidden">
        <button type="button" aria-label="ຂຶ້ນ" className={btn} disabled={disabled || index === 0} onClick={() => onStep(index, index - 1)}><ArrowUp /></button>
        <button type="button" aria-label="ລົງ" className={btn} disabled={disabled || index === count - 1} onClick={() => onStep(index, index + 1)}><ArrowDown /></button>
      </span>
    </li>
  )
}

/**
 * Use for putting a short list in order (patrol checkpoint order, checklist questions, menu order): drag a row by its grip
 * and the others move out of the way; keyboard = focus the grip, Space, arrows, Space; on a phone each row also has ↑ ↓
 * buttons so nobody has to drag. onChange gets the whole list in its new order. For cards moving between columns use
 * Kanban instead; for a list nobody reorders use DataTable or ListGroup.
 */
export function SortableList<T>({ items, getId, onChange, render, moveLabel = (i) => "ລາກເພື່ອຍ້າຍ ລຳດັບທີ " + (i + 1), disabled, className }: {
  items: T[]
  getId: (item: T) => string
  /** The whole list in its new order. */
  onChange: (items: T[]) => void
  /** The row's content (beside the grip). */
  render: (item: T, index: number) => React.ReactNode
  /** Spoken label of the grip. Default "ລາກເພື່ອຍ້າຍ ລຳດັບທີ N". */
  moveLabel?: (index: number) => string
  disabled?: boolean
  className?: string
}) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const ids = items.map(getId)
  const step = (from: number, to: number) => { const next = moveItem(items, from, to); if (next !== items) { haptics.tap(); onChange(next) } }
  const end = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return
    step(ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id)))
  }
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[verticalOnly]} onDragEnd={end}
      accessibility={{ screenReaderInstructions: { draggable: "ກົດ Space ເພື່ອຍົກ, ລູກສອນເພື່ອຍ້າຍ, Space ອີກຄັ້ງເພື່ອວາງ, Esc ເພື່ອຍົກເລີກ" } }}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol className={cn("grid grid-cols-[minmax(0,1fr)] gap-2", className)}>
          {items.map((it, i) => <SortRow key={ids[i]} id={ids[i]} item={it} index={i} count={items.length} render={render} onStep={step} moveLabel={moveLabel} disabled={disabled} />)}
        </ol>
      </SortableContext>
    </DndContext>
  )
}

import * as React from "react"
import { ArrowDown, ArrowUp, Check, Lock, Pencil, Plus, Trash2 } from "lucide-react"
import { normalizeLao } from "@vks-kit/types/text"
import { cn } from "../lib/cn"
import { Switch } from "./form"

/* 0.9 C7: the settings list manager of the HR mockup (hr_v28_settings.js stLBody / stLOpen / stLAct / stLSw): one list
   with ↑ ↓ order, rename in place, on / off switch, delete only when nothing uses the item (in use → switch it off
   instead), locked system items, and an add row. The app saves; the part only asks. */

/** 0.9: one row of a ListManager. uses = how many records point at it (> 0 = cannot delete). locked = system item (no rename / off / delete). */
export type ListItem = { id: string; name: string; active: boolean; uses?: number; locked?: boolean; code?: string; meta?: React.ReactNode }

/** 0.9: why a name cannot be saved ("ໃສ່ຊື່", "ຍາວເກີນ N ຕົວ", "ມີ “x” ແລ້ວ"), or null. Duplicates compare Lao-normalised, case-insensitive. */
export function listNameError(items: ListItem[], name: string, selfId?: string, maxLength = 60): string | null {
  const n = name.trim()
  if (!n) return "ໃສ່ຊື່"
  if (n.length > maxLength) return "ຍາວເກີນ " + maxLength + " ຕົວ"
  const k = normalizeLao(n).toLowerCase()
  return items.some((x) => x.id !== selfId && normalizeLao(x.name.trim()).toLowerCase() === k) ? "ມີ “" + n + "” ແລ້ວ" : null
}
/** 0.9: why an item cannot be deleted (locked / in use), or null when it can. */
export function listDeleteBlock(x: ListItem): string | null {
  if (x.locked) return "ລະບົບໃຊ້ · ລຶບບໍ່ໄດ້"
  if (x.uses && x.uses > 0) return "ໃຊ້ຢູ່ " + x.uses + " · ປິດໃຊ້ແທນການລຶບ"
  return null
}
/** 0.9: the list after moving one item up (-1) or down (+1); unchanged at the ends. */
export function moveItem<T extends { id: string }>(items: T[], id: string, dir: -1 | 1): T[] {
  const i = items.findIndex((x) => x.id === id), j = i + dir
  if (i < 0 || j < 0 || j >= items.length) return items
  const out = items.slice(); [out[i], out[j]] = [out[j], out[i]]; return out
}

const ib = "vks-press inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35 aria-disabled:opacity-40 [&_svg]:size-4"

/**
 * Use for a settings list the office edits itself (leave types, reasons, banks): ↑ ↓ order, rename in place, an on / off
 * switch, delete only for items nothing uses (in use = switch off instead, the reason shows), locked system items and one
 * add row. Every change goes through a callback; the app saves and toasts. For a plain sortable list use SortableList instead.
 */
export function ListManager({ items, onRename, onToggle, onMove, onDelete, onAdd, addPlaceholder = "ເພີ່ມລາຍການ…", label = "ລາຍການ", maxLength = 60, className }: {
  items: ListItem[]
  onRename?: (id: string, name: string) => void; onToggle?: (id: string, on: boolean) => void
  onMove?: (id: string, dir: -1 | 1) => void; onDelete?: (id: string) => void; onAdd?: (name: string) => void
  addPlaceholder?: string
  /** Accessible name of the list. */ label?: string
  maxLength?: number; className?: string
}) {
  const [ren, setRen] = React.useState<string | null>(null), [draft, setDraft] = React.useState(""), [renErr, setRenErr] = React.useState<string | null>(null)
  const [add, setAdd] = React.useState(""), [addErr, setAddErr] = React.useState<string | null>(null), [why, setWhy] = React.useState<{ id: string; t: string } | null>(null)
  const addRef = React.useRef<HTMLInputElement>(null)
  const startRen = (x: ListItem) => { setRen(x.id); setDraft(x.name); setRenErr(null) }
  const saveRen = () => { if (!ren) return; const e = listNameError(items, draft, ren, maxLength); if (e) { setRenErr(e); return } onRename?.(ren, draft.trim()); setRen(null) }
  const doAdd = () => { const e = listNameError(items, add, undefined, maxLength); if (e) { setAddErr(e); addRef.current?.focus(); return } onAdd?.(add.trim()); setAdd(""); setAddErr(null); addRef.current?.focus() }
  const on = items.filter((x) => x.active).length, lk = items.filter((x) => x.locked).length
  return (
    <div data-slot="list-manager" className={cn("grid min-w-0 gap-3", className)}>
      <p className="text-sm leading-normal text-muted-foreground">{items.length} ລາຍການ · ເປີດໃຊ້ {on}{lk ? " · ລັອກ " + lk : ""} · ລາຍການທີ່ໃຊ້ຢູ່ລຶບບໍ່ໄດ້, ປິດໃຊ້ແທນ</p>
      <ul aria-label={label} className="m-0 grid list-none overflow-hidden rounded-xl border p-0">
        {items.map((x, i) => {
          const blk = listDeleteBlock(x), editing = ren === x.id, eid = "lm-" + x.id + "-err"
          return <li key={x.id} data-id={x.id} className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 border-t px-2 py-1.5 first:border-t-0">
            {onMove && <span className="flex shrink-0">
              <button type="button" className={ib} aria-label={"ຂຶ້ນ " + x.name} disabled={i === 0} onClick={() => onMove(x.id, -1)}><ArrowUp /></button>
              <button type="button" className={ib} aria-label={"ລົງ " + x.name} disabled={i === items.length - 1} onClick={() => onMove(x.id, 1)}><ArrowDown /></button></span>}
            {editing ? <span className="flex min-w-0 flex-[1_1_14rem] flex-wrap items-center gap-2">
              <input autoFocus value={draft} maxLength={maxLength + 10} aria-label={"ຊື່ໃໝ່ຂອງ " + x.name} aria-invalid={!!renErr || undefined} aria-describedby={renErr ? eid : undefined}
                onChange={(e) => { setDraft(e.target.value); setRenErr(null) }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); saveRen() } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setRen(null) } }}
                className="vks-field h-11 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-base focus-visible:border-ring focus-visible:outline-none aria-[invalid=true]:border-destructive" />
              <button type="button" onClick={saveRen} className="vks-press inline-flex h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground [&_svg]:size-4"><Check />ບັນທຶກ</button>
              <button type="button" onClick={() => setRen(null)} className="h-11 rounded-xl px-3 text-sm font-semibold hover:bg-muted">ຍົກເລີກ</button>
              {renErr && <span id={eid} role="alert" className="basis-full text-sm text-destructive">{renErr}</span>}
            </span> : <span className={cn("min-w-0 flex-[1_1_8rem] text-sm font-semibold leading-normal [overflow-wrap:anywhere]", !x.active && "text-muted-foreground line-through")}>{x.name}</span>}
            {!editing && <span className="flex shrink-0 flex-wrap items-center gap-1">
              {x.code && <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-xs">{x.code}</span>}
              {x.meta}
              {!!x.uses && <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-semibold text-warning-text">ໃຊ້ຢູ່ {x.uses}</span>}
              {!x.active && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">ປິດໃຊ້</span>}
            </span>}
            {!editing && <span className="ml-auto flex shrink-0 items-center gap-1">
              {x.locked ? <span className="inline-flex items-center gap-1 px-2 text-xs text-muted-foreground" title="ລະບົບໃຊ້ · ປ່ຽນຊື່ ຫຼື ປິດບໍ່ໄດ້"><Lock className="size-4" />ລັອກ</span> : <>
                {onRename && <button type="button" className={ib} aria-label={"ປ່ຽນຊື່ " + x.name} onClick={() => startRen(x)}><Pencil /></button>}
                {onDelete && <button type="button" className={ib} aria-label={"ລຶບ " + x.name} aria-disabled={!!blk || undefined} title={blk ?? undefined}
                  onClick={() => { if (blk) setWhy({ id: x.id, t: blk }); else onDelete(x.id) }}><Trash2 /></button>}
                {onToggle && <span className="flex size-11 items-center justify-center"><Switch checked={x.active} aria-label={"ເປີດໃຊ້ " + x.name} onCheckedChange={(v) => onToggle(x.id, v)} /></span>}
              </>}
            </span>}
            {why?.id === x.id && <span role="status" className="basis-full pl-1 text-xs leading-normal text-warning-text">{why.t}</span>}
          </li>
        })}
      </ul>
      {onAdd && <div className="flex flex-wrap gap-2">
        <input ref={addRef} value={add} aria-label={addPlaceholder} placeholder={addPlaceholder} autoComplete="off" aria-invalid={!!addErr || undefined}
          onChange={(e) => { setAdd(e.target.value); setAddErr(null) }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); doAdd() } }}
          className="vks-field h-11 min-w-0 flex-[1_1_12rem] rounded-lg border border-input bg-card px-3 text-base focus-visible:border-ring focus-visible:outline-none aria-[invalid=true]:border-destructive" />
        <button type="button" onClick={doAdd} className="vks-press inline-flex h-11 items-center gap-1.5 rounded-xl border border-input bg-card px-4 text-sm font-semibold hover:bg-muted/60 [&_svg]:size-4"><Plus />ເພີ່ມ</button>
        {addErr && <p role="alert" className="basis-full text-sm text-destructive">{addErr}</p>}
      </div>}
    </div>
  )
}

import * as React from "react"
import { Check, ChevronRight, Search, X } from "lucide-react"
import { normalizeLao } from "@vks-kit/types/text"
import { cn } from "../lib/cn"
import { Avatar, UserChip } from "./data-display"

/* 0.9 C1: the search-first person picker of the HR mockup (hr_ui.js uiPkBox / uiPRow / uiPkShow, hr_v3_forms.js pkOpen).
   The list stays hidden until something is typed; rows = avatar · name · code · site · chip · chevron (role=option);
   the typed text is marked in the rows; ↓ ↑ move, Enter picks, Esc clears the highlight, a 2nd Esc clears the text.
   After a pick the field turns into the chosen-person card (UserChip variant="card") with ປ່ຽນຄົນ. */

export type PersonPickerItem = {
  id: string; name: string
  /** Staff code (VKS…), shown bold in the second line and searched. */ code?: string
  /** Second line after the code (site · shift, type). Plain text so it can be searched and marked. */ sub?: string
  /** Status chip on the right of the row and on the chosen card (a Badge). */ chip?: React.ReactNode
  src?: string
  /** Extra words to search (phone, old code). */ keywords?: string
  /** Shown but cannot be picked (e.g. already on leave); give the reason in sub or chip. */ disabled?: boolean
}

const norm = (s: string) => normalizeLao(s).toLowerCase()
/** 0.9: people whose name, code, sub or keywords contain the query (Lao-normalised, case-insensitive); [] for an empty query. */
export function matchPeople<T extends PersonPickerItem>(people: T[], query: string): T[] {
  const q = norm(query).trim()
  if (!q) return []
  return people.filter((p) => norm([p.name, p.code, p.sub, p.keywords].filter(Boolean).join(" ")).includes(q))
}
/** 0.9: split text into [plain, match, plain…] parts for the query (first hit per part, case-insensitive); odd indexes are matches. */
export function splitMatch(text: string, query: string): string[] {
  const q = query.trim().toLowerCase()
  if (!q) return [text]
  const out: string[] = []
  let rest = text
  for (;;) {
    const i = rest.toLowerCase().indexOf(q)
    if (i < 0) { out.push(rest); break }
    out.push(rest.slice(0, i), rest.slice(i, i + q.length)); rest = rest.slice(i + q.length)
  }
  return out
}
function Marked({ text, q }: { text: string; q: string }) {
  const parts = splitMatch(text, q)
  return <>{parts.map((s, i) => (i % 2 ? <mark key={i} className="rounded-[3px] bg-gold/35 text-inherit">{s}</mark> : s))}</>
}

/**
 * Use for picking WHO a form is about from a long staff list: a search field first (the list appears only while typing),
 * avatar · name · code · site rows with the match marked, ↓ ↑ Enter keys, then the chosen-person card with ປ່ຽນຄົນ.
 * For a short fixed list use Combobox instead; for showing an already known person use UserChip variant="card" instead.
 */
export function PersonPicker({ people, value, onChange, placeholder = "ພິມ VKS... ຊື່ ຫຼື ຈຸດ", hint = "ຊອກຊື່, ລະຫັດ VKS ຫຼື ຈຸດ", label = "ຄົ້ນຫາ",
  wait, max = 50, card, changeLabel = "ປ່ຽນຄົນ", autoFocus, id, invalid, className, filter = matchPeople }: {
  people: PersonPickerItem[]
  /** The picked id (null = nothing picked yet: the search field shows). */ value: string | null
  /** Called with the id on pick, and with null when ປ່ຽນຄົນ is pressed. */ onChange: (id: string | null) => void
  placeholder?: string
  /** One muted line under the field. */ hint?: React.ReactNode
  /** Accessible name of the search field. */ label?: string
  /** One dashed line shown while nothing is picked and nothing typed: what appears after the pick ("ເລືອກພະນັກງານກ່ອນ · ລາຍລະອຽດຈະສະແດງຢູ່ນີ້"). */ wait?: React.ReactNode
  /** Most rows rendered (the rest: type more). Default 50. */ max?: number
  /** Replace the chosen card (default: UserChip card with code · sub and the chip). */ card?: (p: PersonPickerItem, change: () => void) => React.ReactNode
  changeLabel?: React.ReactNode; autoFocus?: boolean
  /** id of the search field (a Field htmlFor / a FormProgressFooter item id). */ id?: string
  /** Red edge + aria-invalid (e.g. save pressed with nobody picked). */ invalid?: boolean
  className?: string
  /** Own matching (default matchPeople). */ filter?: (people: PersonPickerItem[], q: string) => PersonPickerItem[]
}) {
  const auto = React.useId().replace(/[^\w-]/g, "")
  const fid = id ?? "pk" + auto, lid = fid + "-list", hid = fid + "-hint"
  const [q, setQ] = React.useState(""), [act, setAct] = React.useState(-1)
  const inp = React.useRef<HTMLInputElement>(null), listRef = React.useRef<HTMLUListElement>(null), refocus = React.useRef(false)
  const chosen = value != null ? people.find((p) => p.id === value) ?? null : null
  const all = React.useMemo(() => filter(people, q), [filter, people, q])
  const shown = all.slice(0, max), open = q.trim().length > 0
  // 0.9.2: stagger the rows only for the first moment after the list opens, not on every keystroke
  const [fresh, setFresh] = React.useState(false)
  React.useEffect(() => { if (!open) return; setFresh(true); const t = setTimeout(() => setFresh(false), 420); return () => clearTimeout(t) }, [open])
  React.useEffect(() => { setAct(-1) }, [q])
  React.useEffect(() => { if (!chosen && refocus.current) { refocus.current = false; inp.current?.focus() } }, [chosen])
  React.useEffect(() => { if (act >= 0) listRef.current?.querySelector<HTMLElement>("[data-i='" + act + "']")?.scrollIntoView?.({ block: "nearest" }) }, [act])
  const pickable = shown.map((p, i) => (p.disabled ? -1 : i)).filter((i) => i >= 0)
  const move = (d: number) => {
    if (!pickable.length) return
    const k = pickable.indexOf(act)
    setAct(k < 0 ? (d > 0 ? pickable[0] : pickable[pickable.length - 1]) : pickable[(k + d + pickable.length) % pickable.length])
  }
  const pick = (p: PersonPickerItem) => { if (!p.disabled) onChange(p.id) }
  const change = () => { refocus.current = true; onChange(null) }

  if (chosen) return (
    <div className={cn("min-w-0", className)} data-slot="person-picker">
      {card ? card(chosen, change) : <UserChip variant="card" name={chosen.name} src={chosen.src} chip={chosen.chip} onChange={change} changeLabel={changeLabel}
        meta={chosen.code || chosen.sub ? <>{chosen.code && <b className="font-mono font-semibold text-foreground">{chosen.code}</b>}{chosen.code && chosen.sub ? " · " : ""}{chosen.sub}</> : undefined} />}
    </div>
  )
  return (
    <div className={cn("grid min-w-0 gap-1", className)} data-slot="person-picker">
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input ref={inp} id={fid} type="search" role="combobox" autoComplete="off" enterKeyHint="search" autoFocus={autoFocus}
          aria-label={label} aria-describedby={hint ? hid : undefined} aria-expanded={open} aria-controls={lid} aria-autocomplete="list"
          aria-activedescendant={act >= 0 ? lid + "-" + act : undefined} aria-invalid={invalid || undefined}
          value={q} placeholder={placeholder} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1) }
            else if (e.key === "Enter") { const p = shown[act >= 0 ? act : pickable.length === 1 ? pickable[0] : -1]; if (p) { e.preventDefault(); pick(p) } }
            else if (e.key === "Escape" && (act >= 0 || q)) { e.preventDefault(); e.stopPropagation(); if (act >= 0) setAct(-1); else setQ("") }
          }}
          className="vks-field h-11 w-full rounded-xl border border-input bg-card pl-9 pr-10 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none aria-[invalid=true]:border-destructive aria-[invalid=true]:vks-shake [&::-webkit-search-cancel-button]:hidden" />
        {q && <button type="button" aria-label="ລຶບ" onClick={() => { setQ(""); inp.current?.focus() }} className="absolute right-0 top-0 flex size-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground"><X className="size-4" /></button>}
      </div>
      {hint && <p id={hid} className="text-xs leading-normal text-muted-foreground">{hint}</p>}
      <ul ref={listRef} id={lid} role="listbox" aria-label={label} hidden={!open}
        className={cn("vks-float mt-1 max-h-[min(29rem,50dvh)] overflow-y-auto overscroll-contain rounded-xl border bg-card data-[open]:animate-[vks-pop-in_.16s_var(--ease-out-quint)_both]", fresh && "vks-rows-in")} data-open={open || undefined}>
        {open && shown.map((p, i) => (
          <li key={p.id} role="option" id={lid + "-" + i} data-i={i} aria-selected={act === i} aria-disabled={p.disabled || undefined} style={{ "--i": i } as React.CSSProperties}
            onMouseDown={(e) => e.preventDefault()} onClick={() => pick(p)} onMouseMove={() => { if (!p.disabled && act !== i) setAct(i) }}
            className={cn("flex min-h-14 cursor-pointer items-center gap-3 border-b px-3 py-2 last:border-0 aria-selected:bg-accent aria-selected:shadow-[inset_3px_0_0_var(--ring)]",
              p.disabled && "cursor-not-allowed opacity-55")}>
            <Avatar name={p.name} src={p.src} size={36} />
            <span className="min-w-0 flex-1 leading-normal">
              <b className="block truncate text-sm font-semibold" title={p.name}><Marked text={p.name} q={q} /></b>
              {(p.code || p.sub) && <small className="block truncate text-xs text-muted-foreground" title={[p.code, p.sub].filter(Boolean).join(" · ")}>
                {p.code && <span className="font-mono font-semibold text-foreground"><Marked text={p.code} q={q} /></span>}{p.code && p.sub ? " · " : ""}{p.sub && <Marked text={p.sub} q={q} />}</small>}
            </span>
            {p.chip && <span className="shrink-0">{p.chip}</span>}
            {act === i ? <Check aria-hidden className="size-4 shrink-0 text-primary" /> : <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
          </li>
        ))}
        {open && !shown.length && <li role="presentation" className="px-3 py-3 text-sm leading-normal text-muted-foreground">ບໍ່ພົບ “{q.trim()}” · ລອງຊື່ ຫຼື ລະຫັດ</li>}
        {open && all.length > shown.length && <li role="presentation" className="px-3 py-2 text-xs leading-normal text-muted-foreground">ອີກ {all.length - shown.length} ຄົນ · ພິມເພີ່ມເພື່ອຫຍໍ້</li>}
      </ul>
      {!open && wait && <p data-slot="picker-wait" className="mt-2 flex items-center gap-2 rounded-xl border border-dashed px-4 py-3 text-sm leading-normal text-muted-foreground">{wait}</p>}
    </div>
  )
}

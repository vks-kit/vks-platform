import * as React from "react"
import { flushSync } from "react-dom"
import { ChevronUp, MoreHorizontal, Plus, Search, X } from "lucide-react"
import { haptics } from "@vks-kit/core"
import { cn } from "../lib/cn"
import { FAB_LOOK } from "../lib/fab-look"
import { useIndicator, Indicator } from "../lib/use-indicator"
import { moreFace, nextFold, splitTabs, tabBarSize, type Fold } from "../lib/tab-bar"
import type { FabAction, NavItem } from "./shell"

/** TabBar action: the one thing people do again and again. */
export type TabBarAction = {
  /** Read out, and shown on the button when extended. */
  label: string
  icon?: React.ReactNode
  /** One action. Not used when actions is given. */
  onClick?: () => void
  /** 2-5 named actions that open above the button. The first is closest to the thumb: put the most used there. */
  actions?: FabAction[]
  /** Show the label on the button. It eases into a circle on the way down the page and back on the way up. */
  extended?: boolean
}
/** TabBar search: a round button beside the tabs; the field grows out of it. */
export type TabBarSearch = {
  /** Say what can be searched: "ຄົ້ນຫາ ເບີ, ຊື່". */
  placeholder: string
  value: string
  onChange: (value: string) => void
  onOpenChange?: (open: boolean) => void
  /** The keyboard's search key. */
  onSubmit?: (value: string) => void
  /** Covers the page while searching, rows closest to the thumb. Leave out when the words filter the page itself. */
  results?: React.ReactNode | ((close: () => void) => React.ReactNode)
}
/** TabBar live: something that keeps running while people look at other pages. Pass null when nothing runs. */
export type TabBarLive = {
  /** One line: the running time or the state. */
  title: React.ReactNode
  /** A smaller second line: what is running. */
  note?: React.ReactNode
  action?: { label: string; icon?: React.ReactNode; onClick: () => void }
  /** Tapping the text opens the full screen. */
  onOpen?: () => void
  /** Rare ones (stop, cancel) behind the small arrow. */
  actions?: FabAction[]
  tone?: "success" | "warning" | "destructive"
}
export type TabBarProps = {
  /** All pages, most used first. More than four (three beside search) and the rest open from More. [] = the live bar alone. */
  items: NavItem[]
  active: string
  onNavigate: (id: string) => void
  /** How many pages stay in the bar before More. Default: all up to four, else three. */
  keep?: number
  moreLabel?: string
  /** Fold into one circle while people scroll down a long page; back on the way up, or with a tap. */
  shrink?: boolean
  action?: TabBarAction | null
  search?: TabBarSearch
  live?: TabBarLive | null
  /** No see-through glass. Use it over maps and photos, where labels would sit on roads and faces. */
  solid?: boolean
  /** The element that scrolls, when it is not the page itself. */
  scrollRef?: React.RefObject<HTMLElement | null>
  className?: string
}

/**
 * Use for the phone navigation of a new app: one floating glass bar with five behaviours you turn on with props. search = people
 * arrive knowing what they want; action = one thing done again and again; live = something keeps running; shrink = long lists;
 * more pages than fit = More, by itself. Combine two at most. For a bar fixed to the bottom edge, as in older apps, use BottomNav
 * instead; for buttons that act on the current screen use BottomToolbar instead. In an app use AppShell tabBar, which places it.
 */
export function TabBar({ items, active, onNavigate, keep, moreLabel = "ເພີ່ມເຕີມ", shrink, action, search, live, solid, scrollRef, className }: TabBarProps) {
  const [open, setOpen] = React.useState<null | "more" | "action" | "live" | "search">(null)
  const finding = open === "search" && !!search
  const [scrolled, openUp] = useFold(!!shrink || !!action?.extended, active, scrollRef, open !== null)
  const folded = !!shrink && items.length > 0 && scrolled && !finding
  const kb = useKeyboardGap(finding)

  const { shown, rest } = splitTabs(items, keep, !!search)
  const more = moreFace(rest, active)
  const slots = items.length ? shown.length + (rest.length ? 1 : 0) : 0
  const current = items.find((i) => i.id === active)
  const act = useLinger(action, 260), run = useLinger(live, 320)
  const size = tabBarSize({ slots, search: !!search, live: !!live, action: !!action })
  useRoom(size.room)

  const id = React.useId()
  const input = React.useRef<HTMLInputElement>(null), findBtn = React.useRef<HTMLButtonElement>(null)
  const moreBtn = React.useRef<HTMLButtonElement>(null), actBtn = React.useRef<HTMLButtonElement>(null), liveBtn = React.useRef<HTMLButtonElement>(null)
  const { ref, box, anim } = useIndicator<HTMLDivElement>("[aria-current=page] .vks-fbar-slot", [active, slots, more.item?.id, size.bar])

  // closing the search hands the focus back to its button, once that button can take it again
  const back = React.useRef(false)
  React.useLayoutEffect(() => { if (!finding && back.current) { back.current = false; findBtn.current?.focus({ preventScroll: true }) } }, [finding])

  const find = (on: boolean) => {
    if (!search) return
    // the field must be on screen before focus(), and focus() must stay inside the tap, or the phone keeps its keyboard closed
    if (on) { flushSync(() => setOpen("search")); input.current?.focus({ preventScroll: true }) }
    else { back.current = true; setOpen(null); if (search.value) search.onChange("") }
    search.onOpenChange?.(on)
  }
  const toggle = (what: "more" | "action" | "live") => { haptics.tap(); setOpen((o) => (o === what ? null : what)) }
  const close = () => { if (finding) find(false); else setOpen(null) }
  const go = (to: string) => { haptics.tap(); if (open === "more") moreBtn.current?.focus({ preventScroll: true }); close(); onNavigate(to) }

  // a new page starts with everything closed
  const closeRef = React.useRef(close); closeRef.current = close
  const first = React.useRef(true)
  React.useEffect(() => { if (first.current) { first.current = false; return } closeRef.current() }, [active])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape" || !open) return
    e.stopPropagation()
    const from = open === "more" ? moreBtn : open === "action" ? actBtn : liveBtn
    close()
    if (!finding) from.current?.focus({ preventScroll: true })
  }

  const badge = (n?: number) => !!n && <span key={n} className="vks-fbar-badge vks-badge-pop">{n > 99 ? "99+" : n}</span>
  const menu = (what: "action" | "live", list: FabAction[]) => (
    <div id={id + what} className="vks-fbar-menu" data-on={open === what || undefined} inert={open !== what}>
      {list.map((a, k) => (
        <button key={a.label} type="button" style={{ ["--i" as string]: k } as React.CSSProperties} onClick={() => { haptics.tap(); setOpen(null); a.onClick() }}
          className="flex min-h-12 items-center gap-2.5 rounded-full border bg-card pl-3.5 pr-4 text-[15px] font-semibold leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5 [&_svg]:shrink-0">{a.icon}{a.label}</button>
      ))}
    </div>
  )

  return (
    <div className={cn("vks-fbar", className)} onKeyDown={onKeyDown} data-fold={folded || undefined} data-find={finding || undefined} data-small={scrolled || undefined}
      data-search={!!search || undefined} data-live={!!live || undefined} data-solo={!items.length || undefined} data-solid={solid || undefined} data-dense={size.bar === 62 || undefined}
      style={{ ["--kb" as string]: kb + "px", ["--room" as string]: size.room + "px" } as React.CSSProperties}>
      {search?.results !== undefined && (
        <div className="vks-fbar-results" data-on={finding || undefined} inert={!finding}>
          <div className="mx-auto mt-auto w-full max-w-lg">{finding && (typeof search.results === "function" ? search.results(() => find(false)) : search.results)}</div>
        </div>
      )}
      {items.length > 0 && <span aria-hidden className="vks-fbar-fade" />}
      {open && !finding && <button type="button" tabIndex={-1} aria-label="ປິດ" className="vks-fbar-shut" data-dim={open !== "more" || undefined} onClick={close} />}

      <div className="vks-fbar-dock">
        {run.value && (
          <div className="vks-fbar-live" data-on={run.on} inert={!run.on}>
            {!!run.value.actions?.length && menu("live", run.value.actions)}
            <div className="vks-fbar-glass vks-fbar-pill">
              <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", run.value.tone === "destructive" ? "bg-destructive" : run.value.tone === "warning" ? "bg-warning" : "bg-success")} />
              <LiveText live={run.value} />
              {!!run.value.actions?.length && <button ref={liveBtn} type="button" aria-label="ຕົວເລືອກ" aria-expanded={open === "live"} aria-controls={id + "live"} onClick={() => toggle("live")} className="vks-fbar-tray"><ChevronUp /></button>}
              {run.value.action && <button type="button" onClick={() => { haptics.tap(); run.value?.action?.onClick() }}
                className="vks-press flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold leading-relaxed text-primary-foreground ring-1 ring-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-gold dark:text-gold-foreground [&_svg]:size-[18px]">{run.value.action.icon}{run.value.action.label}</button>}
            </div>
          </div>
        )}

        {items.length > 0 && (
          <nav aria-label="ເມນູ">
            <div className="vks-fbar-glass vks-fbar-tabs">
              <div ref={ref} className="vks-fbar-row" inert={folded || finding}>
                <Indicator box={box} anim={anim} className="vks-fbar-hl" />
                {shown.map((i) => (
                  <button key={i.id} type="button" className="vks-fbar-tab" aria-current={i.id === active ? "page" : undefined} onClick={() => go(i.id)}>
                    <span className="vks-fbar-slot"><span className="vks-fbar-ico">{i.icon}</span>{badge(i.badge)}</span>
                    <span className="vks-fbar-label">{i.short ?? i.label}</span>
                  </button>
                ))}
                {rest.length > 0 && (
                  <button ref={moreBtn} type="button" className="vks-fbar-tab" aria-current={more.item ? "page" : undefined} aria-expanded={open === "more"} aria-controls={id + "more"}
                    aria-label={more.item ? more.item.label + ", " + moreLabel : undefined} onClick={() => toggle("more")}>
                    <span className="vks-fbar-slot"><span key={more.item?.id ?? "more"} className="vks-fbar-ico vks-fbar-fresh">{more.item?.icon ?? <MoreHorizontal />}</span>{badge(more.badge)}{more.dot && <span className="vks-fbar-badge vks-fbar-dot vks-badge-pop" />}</span>
                    {/* every name the place can show shares one grid cell, so the other tabs hold still when it changes */}
                    <span className="vks-fbar-label vks-fbar-names">
                      <span key={more.item?.id ?? "more"} className="vks-fbar-fresh truncate">{more.item ? more.item.short ?? more.item.label : moreLabel}</span>
                      {[moreLabel, ...rest.map((i) => i.short ?? i.label)].map((l) => <span key={l} aria-hidden className="truncate">{l}</span>)}
                    </span>
                  </button>
                )}
              </div>
            </div>
            <button type="button" className="vks-fbar-mini" inert={!folded && !finding} aria-label={"ເປີດເມນູ" + (current ? ", " + current.label : "")} onClick={() => { haptics.tap(); if (finding) find(false); openUp() }}>
              <span className="vks-fbar-slot"><span className="vks-fbar-ico">{current?.icon ?? <MoreHorizontal />}</span></span>
            </button>
            {rest.length > 0 && (
              <div id={id + "more"} className="vks-fbar-panel" data-on={open === "more" || undefined} inert={open !== "more"}>
                {rest.map((i) => (
                  <button key={i.id} type="button" aria-current={i.id === active ? "page" : undefined} onClick={() => go(i.id)}
                    className="flex min-h-[3.25rem] w-full items-center gap-3 rounded-[1.1rem] px-3.5 text-left text-[15px] font-semibold leading-relaxed text-foreground aria-[current=page]:bg-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&_svg]:size-[22px] [&_svg]:shrink-0">
                    {i.icon}<span className="min-w-0 flex-1 truncate">{i.label}</span>
                    {!!i.badge && <span className="min-w-6 rounded-full bg-destructive px-1.5 text-center text-xs font-bold leading-6 text-destructive-foreground">{i.badge > 99 ? "99+" : i.badge}</span>}
                  </button>
                ))}
              </div>
            )}
          </nav>
        )}

        {search && (
          <div role="search">
            <button ref={findBtn} type="button" aria-label={search.placeholder} inert={finding} className="vks-fbar-glass vks-fbar-find" onClick={() => { haptics.tap(); find(true) }}><Search /></button>
            <form className="vks-fbar-glass vks-fbar-field" inert={!finding} onSubmit={(e) => { e.preventDefault(); search.onSubmit?.(search.value); input.current?.blur() }}>
              <Search aria-hidden />
              <input ref={input} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" aria-label={search.placeholder} placeholder={search.placeholder} value={search.value} onChange={(e) => search.onChange(e.target.value)} />
              <button type="button" aria-label="ປິດ" onClick={() => { haptics.tap(); find(false) }}><X /></button>
            </form>
          </div>
        )}

        {act.value && (
          <div className="vks-fbar-act" data-on={act.on} inert={!act.on}>
            {!!act.value.actions?.length && menu("action", act.value.actions)}
            <button ref={actBtn} type="button" aria-label={act.value.label} aria-expanded={act.value.actions?.length ? open === "action" : undefined} aria-controls={act.value.actions?.length ? id + "action" : undefined}
              onClick={() => { if (act.value?.actions?.length) toggle("action"); else { haptics.tap(); act.value?.onClick?.() } }}
              className={cn("vks-press", FAB_LOOK, "vks-fbar-go")} data-extended={act.value.extended || undefined}>
              <span className="vks-fbar-plus" data-turn={(!act.value.icon && open === "action") || undefined}>{act.value.icon ?? <Plus />}</span>
              {act.value.extended && <span aria-hidden className="vks-fbar-name"><span>{act.value.label}</span></span>}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function LiveText({ live }: { live: TabBarLive }) {
  const text = <>
    <span className="block truncate text-sm font-bold leading-relaxed tabular-nums text-foreground">{live.title}</span>
    {live.note && <span className="block truncate text-[13px] leading-relaxed text-muted-foreground">{live.note}</span>}
  </>
  return live.onOpen
    ? <button type="button" onClick={() => { haptics.tap(); live.onOpen?.() }} className="min-h-11 min-w-0 flex-1 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{text}</button>
    : <div className="min-w-0 flex-1">{text}</div>
}

/** Folded or not, from the scroll direction. A new page (key) starts open; while something is open, scrolling changes nothing. */
function useFold(on: boolean, key: string, scroller: React.RefObject<HTMLElement | null> | undefined, paused: boolean) {
  const [folded, setFolded] = React.useState(false)
  const st = React.useRef<Fold>({ y: 0, run: 0, folded: false })
  const hold = React.useRef(paused); hold.current = paused
  const openUp = React.useCallback(() => { st.current = { ...st.current, run: 0, folded: false }; setFolded(false) }, [])
  React.useEffect(() => {
    setFolded(false)
    if (!on || typeof window === "undefined") return
    const el = scroller?.current, from: HTMLElement | Window = el ?? window
    const y = () => (el ? el.scrollTop : window.scrollY)
    const room = () => (el ? el.scrollHeight - el.clientHeight : document.documentElement.scrollHeight - window.innerHeight)
    st.current = { y: y(), run: 0, folded: false }
    let raf = 0
    const tick = () => {
      raf = 0
      // also never take the bar away from someone moving through it with a keyboard
      if (hold.current || document.body.hasAttribute("data-scroll-locked") || document.activeElement?.matches(".vks-fbar-row :focus-visible")) { st.current = { ...st.current, y: y(), run: 0 }; return }
      st.current = nextFold(st.current, y(), room())
      setFolded(st.current.folded)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    from.addEventListener("scroll", onScroll, { passive: true })
    return () => { from.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [on, key, scroller])
  return [folded, openUp] as const
}

/** How much of the page the on-screen keyboard covers, so the search field can sit right above it. */
function useKeyboardGap(on: boolean) {
  const [gap, setGap] = React.useState(0)
  React.useEffect(() => {
    const vv = typeof window === "undefined" ? null : window.visualViewport
    if (!on || !vv) { setGap(0); return }
    const f = () => setGap(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)))
    f(); vv.addEventListener("resize", f); vv.addEventListener("scroll", f)
    return () => { vv.removeEventListener("resize", f); vv.removeEventListener("scroll", f) }
  }, [on])
  return gap
}

/** Keeps the last value on screen for ms after it goes away, so a part can leave instead of vanishing. */
function useLinger<T>(value: T | null | undefined, ms: number) {
  const on = value != null
  const last = React.useRef(value); if (on) last.current = value
  const [show, setShow] = React.useState(on)
  if (on && !show) setShow(true)
  React.useEffect(() => { if (on) return; const t = setTimeout(() => setShow(false), ms); return () => clearTimeout(t) }, [on, ms])
  return { on, value: on || show ? last.current ?? null : null }
}

/** Tells the page how much room to keep under its last row: --tab-bar-room, which AppShell uses. */
function useRoom(px: number) {
  React.useLayoutEffect(() => {
    const s = document.documentElement.style
    s.setProperty("--tab-bar-room", px + "px")
    return () => { s.removeProperty("--tab-bar-room") }
  }, [px])
}

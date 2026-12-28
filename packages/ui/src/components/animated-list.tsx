import * as React from "react"
import { cn } from "../lib/cn"

/* Rows that sort, filter, leave and come back without jumping. Transform and opacity only; the row that leaves keeps
   its own DOM node (lifted out of the flow) until it has slid away, so undo can bring the same row straight back. */

const EASE = "cubic-bezier(.22,1,.36,1)"
/** Longer lists than this change at once: moving hundreds of rows costs more than it tells. */
const MAX = 60
const still = () => document.documentElement.dataset.perf === "lite" || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

type State<T> = { keys: string[]; items: T[]; gone: { key: string; item: T }[] }
/** Which rows are leaving after the list changed (pure, exported for tests). */
export function leavingRows<T>(s: State<T>, items: T[], getKey: (x: T) => string): State<T> {
  const keys = items.map(getKey), now = new Set(keys), old = new Set(s.keys)
  const gone = s.gone.filter((g) => !now.has(g.key))
  s.items.forEach((item, i) => { const key = s.keys[i]; if (old.has(key) && !now.has(key)) gone.push({ key, item }) })
  return { keys, items, gone }
}

export type AnimatedListProps<T> = {
  items: T[]
  getKey: (item: T) => string
  /** The content of one row. */
  render: (item: T, index: number) => React.ReactNode
  as?: "ul" | "ol" | "div"
  className?: string
  /** Classes of every row. Give it a background (bg-card) so a leaving row does not show through. */
  rowClassName?: string
  /** Accessible name of the list. */ label?: string
}
type Spot = { top: number; left: number; x: number; y: number; w: number }

/**
 * Use for a short list whose rows are sorted, filtered, removed or restored: rows glide to their new place, a removed row
 * slides away and an undone one comes back where it was. For dragging rows into order use SortableList; for rows arriving
 * after a skeleton use Reveal. Lists over 60 rows, lite mode and reduced motion change at once.
 */
export class AnimatedList<T> extends React.Component<AnimatedListProps<T>, State<T>> {
  state: State<T> = { keys: this.props.items.map(this.props.getKey), items: this.props.items, gone: [] }
  private box = React.createRef<HTMLElement>()

  static getDerivedStateFromProps<T>(p: AnimatedListProps<T>, s: State<T>) {
    return p.items === s.items ? null : leavingRows(s, p.items, p.getKey)
  }
  private rows() { return Array.from(this.box.current?.children ?? []) as HTMLElement[] }

  getSnapshotBeforeUpdate() {
    const at = new Map<string, Spot>(), base = this.box.current?.getBoundingClientRect()
    if (!base) return at
    for (const el of this.rows()) {
      if (el.dataset.leaving !== undefined) continue
      const r = el.getBoundingClientRect()   // where the row is seen now, even half way through a move
      at.set(el.dataset.key!, { top: el.offsetTop, left: el.offsetLeft, x: r.left - base.left, y: r.top - base.top, w: el.offsetWidth })
    }
    return at
  }

  componentDidUpdate(_: AnimatedListProps<T>, __: State<T>, at: Map<string, Spot>) {
    const base = this.box.current?.getBoundingClientRect()
    if (!base) return
    const calm = still() || this.state.keys.length > MAX
    const leaving = new Set(this.state.gone.map((g) => g.key)), drop: string[] = []
    for (const el of this.rows()) {
      const key = el.dataset.key!, was = at.get(key)
      if (leaving.has(key)) {
        if (el.dataset.leaving !== undefined) continue
        if (calm || !was || typeof el.animate !== "function") { drop.push(key); continue }
        el.dataset.leaving = ""; el.setAttribute("inert", ""); el.setAttribute("aria-hidden", "true")
        Object.assign(el.style, { position: "absolute", top: was.y + "px", left: was.x + "px", width: was.w + "px", pointerEvents: "none" })
        el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translate3d(-48px,0,0)" }], { duration: 220, easing: EASE, fill: "forwards" })
          .onfinish = () => this.setState((s) => ({ gone: s.gone.filter((g) => g.key !== key) }))
        continue
      }
      const back = el.dataset.leaving !== undefined
      if (back) {   // undone before it had gone
        delete el.dataset.leaving; el.removeAttribute("inert"); el.removeAttribute("aria-hidden")
        Object.assign(el.style, { position: "", top: "", left: "", width: "", pointerEvents: "" })
        el.getAnimations?.().forEach((a) => a.cancel())
      }
      if (calm || typeof el.animate !== "function") continue
      if (!was || back) { el.animate([{ opacity: 0, transform: "translate3d(-24px,0,0)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE }); continue }
      if (was.top === el.offsetTop && was.left === el.offsetLeft) continue   // did not move: leave a running glide alone
      el.getAnimations?.().forEach((a) => a.cancel())
      const r = el.getBoundingClientRect(), dx = was.x - (r.left - base.left), dy = was.y - (r.top - base.top)
      el.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: "translate3d(0,0,0)" }], { duration: 320, easing: EASE })
    }
    if (drop.length) this.setState((s) => ({ gone: s.gone.filter((g) => !drop.includes(g.key)) }))
  }

  render() {
    const { getKey, render, as = "ul", className, rowClassName, label } = this.props
    const Row = as === "div" ? "div" : "li"
    const row = (item: T, key: string, i: number) => <Row key={key} data-key={key} className={cn("min-w-0", rowClassName)}>{render(item, i)}</Row>
    return React.createElement(as, { ref: this.box, "data-slot": "animated-list", "aria-label": label, className: cn("relative m-0 list-none p-0", className) },
      [...this.state.items.map((x, i) => row(x, getKey(x), i)), ...this.state.gone.map((g) => row(g.item, g.key, -1))])
  }
}

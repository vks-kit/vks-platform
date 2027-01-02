/**
 * Interruptible open / close for everything in the kit that opens with a CSS keyframe and a data-state (Dialog, Sheet, Drawer,
 * Popover, Menu, Select, Tooltip, their scrims). A CSS exit keyframe always starts from the fully open position, so closing a
 * sheet that is only half up makes it jump to the top first. With this on, the exit starts from where the sheet is right now,
 * and a menu reopened while it closes turns round the same way.
 * It only rewrites the first frame and the length of the CSS animation that is already running, so animationend still fires
 * and Radix unmounts as before. A close that interrupts nothing is not touched.
 */

type Run = { name: string; start: number; duration: number; span: number; frames: Keyframe[] }

const META = new Set(["offset", "computedOffset", "easing", "composite"])
const NAMED: Record<string, string> = { ease: ".25,.1,.25,1", "ease-in": ".42,0,1,1", "ease-out": "0,0,.58,1", "ease-in-out": ".42,0,.58,1" }

/** How far along (0 to 1) a CSS easing is at time t (0 to 1). Unknown easings count as linear; a spring's overshoot is cut at 1. */
export function easeAt(easing: string | undefined, t: number): number {
  const x = Math.min(1, Math.max(0, t))
  const list = NAMED[easing ?? ""] ?? easing?.match(/^cubic-bezier\(([^)]+)\)$/)?.[1]
  const [x1, y1, x2, y2] = (list ?? "").split(",").map(Number)
  if (x === 0 || x === 1 || y2 === undefined) return x
  const at = (a: number, b: number, s: number) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s
  let lo = 0, hi = 1
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (at(x1, x2, mid) < x) lo = mid; else hi = mid }
  return Math.min(1, Math.max(0, at(y1, y2, (lo + hi) / 2)))
}

/** Share of the full way the turn-round has to travel, when a run that covered `span` of the way was stopped at `done` (0 to 1). */
export const spanBack = (span: number, done: number) => 1 - span * (1 - done)

/** A short way back is quicker, but never under 40 % of the normal time, so it still reads as a movement. */
export const timeBack = (duration: number, span: number) => Math.round(duration * Math.max(0.4, Math.min(1, span)))

/** The kit animation running on this element now. Two at once (none in the kit today) are left alone. */
function kitAnimation(el: Element) {
  const all = el.getAnimations().filter((a): a is CSSAnimation => "animationName" in a && (a as CSSAnimation).animationName.startsWith("vks-"))
  const a = all.length === 1 ? all[0] : undefined
  const effect = a?.effect as KeyframeEffect | null | undefined
  const duration = Number(effect?.getComputedTiming().duration)
  return a && effect && duration > 0 && Number.isFinite(duration) ? { name: a.animationName, effect, duration } : undefined
}

/** What the element looks like `elapsed` ms into `run`, for the properties that either animation moves. */
function look(el: Element, run: Run, elapsed: number, next: Keyframe[]): Keyframe {
  const props = new Set([...run.frames, ...next].flatMap((f) => Object.keys(f)).filter((k) => !META.has(k)))
  const probe = el.animate(run.frames, { duration: run.duration, fill: "both" })
  probe.pause()
  probe.currentTime = elapsed
  const cs = getComputedStyle(el) as unknown as Record<string, string>
  const out: Keyframe = {}
  for (const p of props) out[p] = cs[p]
  probe.cancel()
  return out
}

let stop: (() => void) | undefined

/**
 * Call once at start, next to initPerf(): sheets, dialogs and menus closed half-way through opening turn round from where they
 * are instead of jumping to fully open first. Returns a function that turns it off. Does nothing in browsers without the Web
 * Animations API (Chrome before 84, Safari before 14): they keep today's behaviour.
 */
export function initInterruptible(): () => void {
  if (stop) return stop
  if (typeof document === "undefined" || typeof MutationObserver === "undefined" || typeof Element.prototype.getAnimations !== "function") return () => {}
  const runs = new WeakMap<Element, Run>()
  const now = () => Number(document.timeline.currentTime ?? 0)

  const flip = (el: Element) => {
    const old = runs.get(el)
    if (!old) return
    const elapsed = now() - old.start
    runs.delete(el)
    const a = kitAnimation(el)
    if (!a || a.name === old.name || elapsed >= old.duration) return
    const span = spanBack(old.span, easeAt(old.frames[0]?.easing, elapsed / old.duration))
    const all = a.effect.getKeyframes() as Keyframe[]
    const rest = all.filter((f) => Number(f.computedOffset ?? f.offset ?? 0) > 0)   // everything but the old first frame
    const frames: Keyframe[] = [{ ...look(el, old, elapsed, all), offset: 0, easing: all[0]?.easing ?? "ease" }, ...(rest.length ? rest : [{ offset: 1 }])]
    const duration = timeBack(a.duration, span)
    a.effect.setKeyframes(frames)
    a.effect.updateTiming({ duration })
    runs.set(el, { name: a.name, start: now(), duration, span, frames })
  }

  // Runs after React changed data-state and before the next paint, so the jump is never drawn.
  const seen = new MutationObserver((list) => {
    const was = new Map<Element, string | null>()
    for (const m of list) if (!was.has(m.target as Element)) was.set(m.target as Element, m.oldValue)
    for (const [el, before] of was) if ((before === "closed") !== (el.getAttribute("data-state") === "closed")) flip(el)
  })
  const started = (e: AnimationEvent) => {
    const el = e.target
    if (!(el instanceof Element) || !el.hasAttribute("data-state") || !e.animationName.startsWith("vks-")) return
    const start = now() - e.elapsedTime * 1000, run = runs.get(el)
    if (run?.name === e.animationName) { run.start = start; return }
    const a = kitAnimation(el)
    if (a?.name === e.animationName) runs.set(el, { name: a.name, start, duration: a.duration, span: 1, frames: a.effect.getKeyframes() as Keyframe[] })
  }
  const ended = (e: AnimationEvent) => { const el = e.target as Element; if (runs.get(el)?.name === e.animationName) runs.delete(el) }

  seen.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["data-state"], attributeOldValue: true })
  document.addEventListener("animationstart", started, true)
  document.addEventListener("animationend", ended, true)
  document.addEventListener("animationcancel", ended, true)
  stop = () => {
    seen.disconnect()
    document.removeEventListener("animationstart", started, true)
    document.removeEventListener("animationend", ended, true)
    document.removeEventListener("animationcancel", ended, true)
    stop = undefined
  }
  return stop
}

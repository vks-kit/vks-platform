/**
 * Sheet recede (0.9.3): while a bottom sheet is open the page steps back (scale .92, rounded top), like iOS.
 * The page root is frozen at its scroll position first (fixed, viewport-sized, scrolled inside) so a fixed bottom nav and
 * sticky headers stay where they were while it is transformed. Nested sheets share one recede. No-op in lite mode,
 * reduced motion, or when no root is found. Root = [data-recede-root] (AppShell sets it) or #root.
 */
let depth = 0
let saved: { el: HTMLElement; css: string; y: number } | null = null
let outTimer: ReturnType<typeof setTimeout> | undefined

function still(): boolean {
  const html = document.documentElement
  return html.dataset.perf === "lite" || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
}

function restore() {
  if (!saved) return
  const { el, css, y } = saved
  saved = null
  el.style.cssText = css
  el.removeAttribute("data-recede")
  document.documentElement.removeAttribute("data-sheet-recede")
  window.scrollTo(0, y)
}

/** Call when a receding sheet opens; returns the function to call when it closes. */
export function recedeOpen(): () => void {
  if (typeof document === "undefined" || still()) return () => {}
  depth++
  if (depth === 1) {
    clearTimeout(outTimer)
    if (saved) restore()
    const el = document.querySelector<HTMLElement>("[data-recede-root]") ?? document.getElementById("root")
    if (el) {
      const y = window.scrollY
      saved = { el, css: el.style.cssText, y }
      document.documentElement.setAttribute("data-sheet-recede", "")
      Object.assign(el.style, { position: "fixed", inset: "0", height: "100dvh", overflow: "hidden", zIndex: "0" })
      el.scrollTop = y
      void el.offsetHeight // commit the frozen state first, so the step back animates from full size
      el.setAttribute("data-recede", "in")
    }
  }
  let done = false
  return () => {
    if (done) return
    done = true
    depth = Math.max(0, depth - 1)
    if (depth > 0 || !saved) return
    saved.el.setAttribute("data-recede", "out")
    outTimer = setTimeout(restore, 280)
  }
}

/**
 * 0.9.3: pure helpers behind FitText, BottomNav hideOnScroll, Tabs swipeable and useEarlyUpload.
 * No DOM, no React: unit-tested in test/kit-0-9-3.test.tsx.
 */

/** FitText: the font scale (min..1) that makes text of `natural` px fit `avail` px. 1 when it already fits. */
export function fitScale(natural: number, avail: number, min = 0.6): number {
  if (!(natural > 0) || !(avail > 0) || natural <= avail) return 1
  return Math.max(min, Math.floor((avail / natural) * 100) / 100)
}

/** BottomNav hideOnScroll: state carried between scroll events. */
export type ScrollHide = { y: number; hidden: boolean }

/**
 * Next state for a bar that steps aside while you scroll down a long page and comes back as soon as you scroll up.
 * room = how far the page can scroll (scrollHeight - innerHeight): short pages never hide the bar.
 */
export function nextScrollHide(prev: ScrollHide, y: number, room: number, { after = 48, upSlack = 8, minRoom = 160 } = {}): ScrollHide {
  if (room < minRoom || y <= after) return { y, hidden: false }
  if (y >= room - 2) return { y, hidden: prev.hidden } // iOS bounce at the bottom: keep as is
  const dy = y - prev.y
  if (dy > 0) return { y, hidden: true }
  if (dy < -upSlack) return { y, hidden: false }
  return { y: dy < 0 ? prev.y : y, hidden: prev.hidden } // small jitter up: keep the bar where it is, remember the low point
}

/** Tabs swipeable: 1 = next tab, -1 = previous, 0 = not a swipe. dx/dy in px (finger end - start), ms = gesture time. */
export function swipeStep(dx: number, dy: number, ms: number): -1 | 0 | 1 {
  const ax = Math.abs(dx), ay = Math.abs(dy)
  if (ax < 30 || ax < ay * 1.5) return 0
  if (ax >= 60 || ms < 250) return dx < 0 ? 1 : -1
  return 0
}

/** One file in useEarlyUpload. */
export type EarlyUpload<T = unknown> = { id: string; file: File; progress: number; status: "uploading" | "done" | "error"; result?: T; error?: unknown }

export type EarlyUploadAction<T> =
  | { type: "add"; id: string; file: File }
  | { type: "progress"; id: string; pct: number }
  | { type: "done"; id: string; result: T }
  | { type: "error"; id: string; error: unknown }
  | { type: "retry"; id: string }
  | { type: "remove"; id: string }
  | { type: "reset" }

/** Reducer for the early-upload list. Late events for a removed file are ignored. */
export function earlyUploadReducer<T>(list: EarlyUpload<T>[], a: EarlyUploadAction<T>): EarlyUpload<T>[] {
  switch (a.type) {
    case "add": return [...list, { id: a.id, file: a.file, progress: 0, status: "uploading" }]
    case "reset": return []
    case "remove": return list.filter((u) => u.id !== a.id)
  }
  return list.map((u) => {
    if (u.id !== a.id) return u
    if (a.type === "progress") return u.status === "uploading" ? { ...u, progress: Math.max(u.progress, Math.min(99, Math.round(a.pct))) } : u
    if (a.type === "done") return { ...u, status: "done", progress: 100, result: a.result, error: undefined }
    if (a.type === "error") return { ...u, status: "error", error: a.error }
    return { ...u, status: "uploading", progress: 0, error: undefined } // retry
  })
}


/** DataTable density (desktop table view only). */
export type Density = "comfortable" | "default" | "compact"
export const DENSITIES: Density[] = ["comfortable", "default", "compact"]
/** A stored or passed value back to a valid density ("default" for anything unknown). */
export function toDensity(v: unknown): Density {
  return v === "comfortable" || v === "compact" ? v : "default"
}

/**
 * useFieldCheck: which message to show. Nothing until the field was left (blur) or the form was submitted; after that the
 * message follows the value live, so it disappears the moment the input is fixed.
 */
export function shownError(shown: boolean, message: string | undefined | null | false): string | undefined {
  return shown && message ? message : undefined
}

/* ---- 0.9.3 part 3: ideas from YouTube ---- */

/** SlideConfirm: how far the knob is along the track, 0..1 (x = px dragged, max = px of free track). */
export function slideRatio(x: number, max: number): number {
  if (!(max > 0) || !Number.isFinite(x)) return 0
  return Math.min(1, Math.max(0, x / max))
}
/** SlideConfirm: released at this ratio = confirmed (default: within the last 8% of the track). */
export function slideConfirmed(ratio: number, at = 0.92): boolean {
  return ratio >= at
}

/**
 * useChanged: compare this load with the last one. First load (prev = null) marks nothing; after that every row whose
 * signature changed, or that is new, is reported. Rows that disappeared are simply dropped.
 */
export function diffChanged<T>(prev: ReadonlyMap<string, string> | null, rows: readonly T[], key: (r: T) => string, sig: (r: T) => string): { next: Map<string, string>; changed: string[] } {
  const next = new Map<string, string>(), changed: string[] = []
  for (const r of rows) {
    const k = key(r), v = sig(r)
    next.set(k, v)
    if (prev && prev.get(k) !== v) changed.push(k)
  }
  return { next, changed }
}

/** toast.progress: a safe 0..1 share and the "3 / 8" text (total 0 or missing = indeterminate, ratio null). */
export function progressShare(done: number, total?: number): { ratio: number | null; text: string | null } {
  if (!total || total <= 0 || !Number.isFinite(total)) return { ratio: null, text: null }
  const d = Math.min(total, Math.max(0, Math.floor(done || 0)))
  return { ratio: d / total, text: d + " / " + total }
}

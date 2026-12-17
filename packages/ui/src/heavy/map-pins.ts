/* Pure pin bookkeeping for MapView (no Leaflet here, so it is unit-tested in node).
   MapView keeps one marker per pin id and, on every update, touches only what changed:
   a focus change re-styles two pins (old + new), a filter adds/removes only the pins that came or went,
   a day change only re-tones the pins whose tone changed. Before 0.9.3 every change re-created all markers. */

export type PinTone = "success" | "warning" | "danger" | "primary"
type PinLike = { id: string; lat: number; lng: number; label?: string; tone?: PinTone; sub?: string; meta?: string }

export const toneVar: Record<PinTone, string> = { success: "var(--success)", warning: "var(--warning)", danger: "var(--destructive)", primary: "var(--primary)" }
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/** class list of the inner pin span (see .vks-pin in animations.css): danger pins pulse, the picked/focused pin is "on". */
export const pinClass = (tone: PinTone = "primary", on = false) => "vks-pin" + (tone === "danger" ? " vks-pin-live" : "") + (on ? " vks-pin-on" : "")
/** divIcon HTML for a pin. */
export const pinHtml = (tone: PinTone = "primary", on = false) => '<span class="' + pinClass(tone, on) + '" style="--pin:' + toneVar[tone] + '"><i></i></span>'
/** Hover tip HTML: tone dot + title, optional sub line and meta. Styled by .vks-map-tip. */
export const tipHtml = (p: PinLike) =>
  '<span class="vks-map-tip-row"><b style="--pin:' + toneVar[p.tone ?? "primary"] + '"></b><span>' + esc(p.label ?? "") + "</span>" + (p.meta ? "<em>" + esc(p.meta) + "</em>" : "") + "</span>"
  + (p.sub ? "<small>" + esc(p.sub) + "</small>" : "")

/** Everything a marker shows for one pin. Two looks with equal fields need no DOM work. */
export type PinLook = {
  lat: number; lng: number; title: string
  tone: PinTone; on: boolean; z: number
  /** tooltip HTML, or null = no tooltip */
  tip: string | null
  /** tooltip mode; a change re-binds the tooltip (options differ), a tip-only change updates its content in place */
  tipMode: "hover" | "always"
}

export type LookCtx = { sel?: string | null; focused?: string | null; tips: "hover" | "always" | "none"; showCard: boolean }
export function pinLook(p: PinLike, c: LookCtx): PinLook {
  const picked = c.sel === p.id, foc = c.focused === p.id
  return {
    lat: p.lat, lng: p.lng, title: p.label ?? "",
    tone: p.tone ?? "primary", on: picked || foc, z: foc ? 1000 : 0,
    // the picked pin's tip hides while its card is open (the card says the same)
    tip: p.label && c.tips !== "none" && !(c.showCard && picked) ? tipHtml(p) : null,
    tipMode: c.tips === "always" ? "always" : "hover",
  }
}

export type PinPatch = { id: string; pos: boolean; title: boolean; tone: boolean; on: boolean; z: boolean; tip: "none" | "bind" | "unbind" | "content" | "rebind" }
export type PinDiff = { add: string[]; remove: string[]; patch: PinPatch[] }

/** What to change to go from the markers we have (prev) to the pins we want (next). Order of `add` follows `next`. */
export function diffPins(prev: ReadonlyMap<string, PinLook>, next: ReadonlyMap<string, PinLook>): PinDiff {
  const add: string[] = [], remove: string[] = [], patch: PinPatch[] = []
  for (const id of prev.keys()) if (!next.has(id)) remove.push(id)
  for (const [id, b] of next) {
    const a = prev.get(id)
    if (!a) { add.push(id); continue }
    const tip: PinPatch["tip"] = a.tip === b.tip && (a.tip === null || a.tipMode === b.tipMode) ? "none"
      : a.tip === null ? "bind" : b.tip === null ? "unbind" : a.tipMode !== b.tipMode ? "rebind" : "content"
    const p: PinPatch = { id, pos: a.lat !== b.lat || a.lng !== b.lng, title: a.title !== b.title, tone: a.tone !== b.tone, on: a.on !== b.on, z: a.z !== b.z, tip }
    if (p.pos || p.title || p.tone || p.on || p.z || tip !== "none") patch.push(p)
  }
  return { add, remove, patch }
}

/** min/max lat/lng of the pins, rounded so a data refresh with the same places gives the same key ("0" = no pins). */
export function boundsKey(pins: readonly { lat: number; lng: number }[]): string {
  if (!pins.length) return "0"
  let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity
  for (const p of pins) { if (p.lat < a) a = p.lat; if (p.lat > b) b = p.lat; if (p.lng < c) c = p.lng; if (p.lng > d) d = p.lng }
  return [a, b, c, d].map((v) => v.toFixed(4)).join()
}

/**
 * When MapView moves the camera to fit the pins.
 * - With fitKey: "instant" the first time there are pins (no animation on open), then "fly" only when fitKey changes.
 *   Pins coming and going under the same key never move the map, so picking a zone, a mode or a site keeps the view.
 * - Without fitKey (older callers): "instant" on the first run or when the pins go away, "fly" when the pins' bounds change.
 * lastBounds starts as "" so the first run always counts as a change.
 */
export function fitAction(s: { fitted: boolean; count: number; fitKey?: string; lastFitKey?: string; bounds: string; lastBounds: string }): "none" | "instant" | "fly" {
  if (s.fitKey !== undefined || s.lastFitKey !== undefined) {
    if (!s.count) return "none"
    if (!s.fitted) return "instant"
    return s.fitKey !== s.lastFitKey ? "fly" : "none"
  }
  if (s.bounds === s.lastBounds) return "none"
  return !s.fitted || !s.count ? "instant" : "fly"
}

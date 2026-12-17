import * as React from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { ChevronUp, Crosshair, Minus, Plus, X } from "lucide-react"
import { useIsMobile } from "../lib/use-media"
import { cn } from "../lib/cn"
import { PANEL_SHELL } from "../lib/panel"

export type Pin = {
  id: string; lat: number; lng: number; label?: string; tone?: "success" | "warning" | "danger" | "primary"
  /** Second line in the hover tip and the pin card (e.g. guard name, status). */
  sub?: string
  /** Small right-aligned meta (e.g. "08:12"). */
  meta?: string
}
/** 0.9.3: a shaded coverage circle (e.g. the area a group of posts covers). Tone uses the same tokens as pins. */
export type MapArea = { id: string; lat: number; lng: number; radius: number; label?: string; tone?: Pin["tone"] | "gold" | "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5"; dashed?: boolean; dim?: boolean
  /** where the pill label sits on the circle edge, degrees clockwise from the top (0). Spread labels of nested circles apart. */ labelAngle?: number }

/** 0.9.3: a filled territory ("GTA map" zone): one or more rings of [lat,lng]; rings inside rings are holes (even-odd). */
/** 0.9.3: a curved arrow from one point to another (e.g. a guard moving to cover another post). Drawn in screen space so it
    leaves the source pin edge and its arrow tip lands on the target pin edge at every zoom. */
export type MapLine = { id: string; from: [number, number]; to: [number, number]; tone?: MapArea["tone"]; dashed?: boolean; /** raw colour (overrides tone) for data palettes */ color?: string }
export type MapZone = { id: string; rings: [number, number][][]; label?: string; labelAt?: [number, number]; tone?: MapArea["tone"]; dashed?: boolean; dim?: boolean; /** raw colour (overrides tone) for data palettes */ color?: string }

/* Leaflet divIcons are raw HTML, so pins read theme tokens through CSS vars (see .vks-pin in animations.css). */
const toneVar = { success: "var(--success)", warning: "var(--warning)", danger: "var(--destructive)", primary: "var(--primary)" }
const icon = (t: Pin["tone"] = "primary", on = false) => L.divIcon({
  className: "vks-pin-wrap", iconSize: [30, 30], iconAnchor: [15, 15],
  html: '<span class="vks-pin' + (t === "danger" ? " vks-pin-live" : "") + (on ? " vks-pin-on" : "") + '" style="--pin:' + toneVar[t] + '"><i></i></span>',
})
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
const pinKey = (ps: Pin[]) => ps.map((p) => p.id + ':' + p.tone + ':' + p.lat.toFixed(5) + ',' + p.lng.toFixed(5) + ':' + (p.label ?? '') + ':' + (p.sub ?? '')).join('|')
/** Hover tip HTML: tone dot + title, optional sub line and meta. Styled by .vks-map-tip. */
const tipHtml = (p: Pin) =>
  '<span class="vks-map-tip-row"><b style="--pin:' + toneVar[p.tone ?? "primary"] + '"></b><span>' + esc(p.label ?? "") + "</span>" + (p.meta ? "<em>" + esc(p.meta) + "</em>" : "") + "</span>"
  + (p.sub ? '<small>' + esc(p.sub) + "</small>" : "")

const ctl = "flex size-11 items-center justify-center text-foreground transition-colors hover:bg-muted active:bg-muted focus-visible:bg-muted focus-visible:outline-none [&_svg]:size-[18px]"
const toneText = { success: "text-success", warning: "text-warning", danger: "text-destructive", primary: "text-primary dark:text-gold" }

/**
 * OpenStreetMap tiles via Leaflet, VKS-styled: glass +/- and "fit pins" controls (44 px), pulsing token pins
 * (danger pins keep pulsing), Noto Sans Lao card tooltips, an optional pin card that springs up from the bottom
 * when a pin is tapped (phones have no hover), and a tiny OSM credit (required by the tile licence).
 * On phones, with 2+ pins, a bottom sheet lists every pin (tap a row to fly there and open its card), because small pins are hard to hit
 * with a thumb; pass list={false} to turn it off. Import from "@vks-kit/ui/map" only where a map is shown. Point-in-radius check is in @vks-kit/core/geo.
 */
export function MapView({ pins, height = 320, onPin, center = [17.9757, 102.6331], zoom = 12, tips = "hover", card, renderCard, list, flush, focus, inset, areas, onArea, zones, lines, fitKey, tiles = "osm" }: {
  pins: Pin[]; height?: number | string; onPin?: (id: string) => void; center?: [number, number]; zoom?: number
  /** "hover" (default): tip on hover / focus. "always": labels stay on the map. "none": no tips. */
  tips?: "hover" | "always" | "none"
  /** Tapping a pin opens a card at the bottom of the map. On by default when renderCard is given. */
  card?: boolean
  /** Custom body for the pin card (buttons, photo, etc.). Title, tone and close button are drawn for you. */
  renderCard?: (pin: Pin) => React.ReactNode
  /** Phone pin list sheet. Default: on for phones when there are 2+ pins. */
  /** Phone only: draw edge to edge (no rounded corners or border) so the map fills a full-width screen. Desktop is unchanged. */
  flush?: boolean
  list?: boolean
  /** 0.9.3: id of a pin to fly to and mark (e.g. picked from a list beside the map). null/undefined = nothing. */
  focus?: string | null
  /** 0.9.3: px covered by your own overlays (side panels). "Fit pins" and focus keep pins out from under them; the zoom controls move inside the right inset. */
  inset?: { top?: number; right?: number; bottom?: number; left?: number }
  /** 0.9.3: shaded circles under the pins (radius in metres), each with an optional pill label at its top edge. */
  areas?: MapArea[]
  /** 0.9.3: tap on an area (or its label). */
  onArea?: (id: string) => void
  /** 0.9.3: filled territories under the pins (GTA-style zones); tap = onArea. Use buildZones() to make them from points. */
  zones?: MapZone[]
  /** 0.9.3: curved arrows between points (drawn above zones, below pins). */
  lines?: MapLine[]
  /** 0.9.3: change this value to make the map fly to fit the current pins again (e.g. a new day or filter). */
  fitKey?: string
  /** 0.9.3: "osm" (default) or "clean" = Google road map (Lao labels) without shops/POIs, so zones and pins read clearly; falls back to OSM. */
  tiles?: "osm" | "clean"
}) {
  const mobile = useIsMobile()
  const [open, setOpen] = React.useState(false)
  const sheet = React.useRef<HTMLDivElement>(null), peek = React.useRef<HTMLDivElement>(null)
  const [drag, setDrag] = React.useState<number | null>(null), [hide, setHide] = React.useState(0)
  const y0 = React.useRef(0)
  React.useLayoutEffect(() => {
    const s = sheet.current, p = peek.current; if (!s || !p) return
    const f = () => setHide(Math.max(0, s.offsetHeight - p.offsetHeight))
    f(); const ro = new ResizeObserver(f); ro.observe(s); return () => ro.disconnect()
  })
  const el = React.useRef<HTMLDivElement>(null), map = React.useRef<L.Map | null>(null), layer = React.useRef<L.LayerGroup | null>(null), areaLayer = React.useRef<L.LayerGroup | null>(null), lineLayer = React.useRef<L.LayerGroup | null>(null)
  const [sel, setSel] = React.useState<Pin | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)
  // keep the last card mounted while it plays its exit animation
  const [shown, setShown] = React.useState<Pin | null>(null)
  React.useEffect(() => {
    if (sel) { setShown(sel); return }
    const t = setTimeout(() => setShown(null), 240)
    return () => clearTimeout(t)
  }, [sel])
  const view = sel ?? shown
  const showCard = card ?? !!renderCard
  const showList = (list ?? mobile) && pins.length > 1
  const pick = (p: Pin) => { map.current?.flyTo([p.lat, p.lng], Math.max(map.current.getZoom(), 15), { duration: 0.5 }); setOpen(false); if (showCard) setSel(p); onPin?.(p.id) }
  const fit = React.useCallback((animate = true) => {
    const m = map.current; if (!m) return
    if (pins.length) m.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])), { paddingTopLeft: [36 + (inset?.left ?? 0), 36 + (inset?.top ?? 0)], paddingBottomRight: [36 + (inset?.right ?? 0), 36 + (inset?.bottom ?? 0)], maxZoom: 16, animate })
    else m.setView(center, zoom, { animate })
  }, [pins, center, zoom])
  const fitRef = React.useRef(fit); fitRef.current = fit
  React.useEffect(() => {
    if (!el.current || map.current) return
    map.current = L.map(el.current, { zoomControl: false, attributionControl: false, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90, zoomAnimation: true, fadeAnimation: true, markerZoomAnimation: true }).setView(center, zoom)
    /* OSM tile policy: tile requests must carry a Referer. Send the origin even when the page itself uses Referrer-Policy: no-referrer
     (otherwise tile.openstreetmap.org answers every tile with its "Access blocked" image). */
  const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, referrerPolicy: "strict-origin-when-cross-origin" })
    if (tiles === "clean") { let err = 0; const cl = L.tileLayer("https://mt{s}.google.com/vt/lyrs=m&hl=lo&x={x}&y={y}&z={z}&apistyle=s.t%3A2%7Cp.v%3Aoff%2Cs.t%3A4%7Cp.v%3Aoff", { maxZoom: 20, subdomains: "0123" }).addTo(map.current)
      cl.on("tileerror", () => { if (++err === 6 && map.current) { map.current.removeLayer(cl); osm.addTo(map.current) } }) }
    else osm.addTo(map.current)
    areaLayer.current = L.layerGroup().addTo(map.current)
    lineLayer.current = L.layerGroup().addTo(map.current)
    layer.current = L.layerGroup().addTo(map.current)
    map.current.on("click", () => setSel(null))
    /* 0.9.3: a map mounted inside an opening dialog/sheet starts tiny; when its box settles, fix the size and refit once */
    let sized = false
    const ro = new ResizeObserver(() => { const mp = map.current, box = el.current; if (!mp || !box) return; mp.invalidateSize({ animate: false })
      if (!sized && box.clientWidth > 200 && box.clientHeight > 150) { sized = true; fitRef.current(false) } })
    ro.observe(el.current)
    return () => { ro.disconnect(); map.current?.remove(); map.current = null }
  }, [])
  React.useEffect(() => {
    const g = layer.current; if (!g || !map.current) return
    g.clearLayers()
    pins.forEach((p) => {
      const mk = L.marker([p.lat, p.lng], { icon: icon(p.tone, sel?.id === p.id || focused === p.id), keyboard: true, title: p.label ?? "", zIndexOffset: focused === p.id ? 1000 : 0 }).addTo(g)
      if (p.label && tips !== "none" && !(showCard && sel?.id === p.id))
        mk.bindTooltip(tipHtml(p), { direction: "top", offset: [0, -14], permanent: tips === "always", className: "vks-map-tip" + (tips === "always" ? " vks-map-tip-fixed" : "") })
      mk.on("click", (e) => { L.DomEvent.stopPropagation(e); if (showCard) setSel(p); onPin?.(p.id) })
    })
  }, [pinKey(pins), onPin, tips, showCard, sel, focused]) // eslint-disable-line react-hooks/exhaustive-deps
  const drawLines = React.useCallback(() => {
    const g = lineLayer.current, mp = map.current; if (!g || !mp) return
    g.clearLayers()
    const col = (t?: MapArea["tone"]) => t === "gold" ? "var(--gold)" : t?.startsWith("chart-") ? "var(--" + t + ")" : toneVar[(t ?? "primary") as NonNullable<Pin["tone"]>]
    ;(lines ?? []).forEach((o) => {
      const A = mp.latLngToLayerPoint(o.from), B = mp.latLngToLayerPoint(o.to), dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy); if (len < 30) return
      const bend = Math.min(0.28, 60 / len + 0.12), C = L.point((A.x + B.x) / 2 - dy * bend, (A.y + B.y) / 2 + dx * bend)
      let P: L.Point[] = []; for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; P.push(L.point(u * u * A.x + 2 * u * t * C.x + t * t * B.x, u * u * A.y + 2 * u * t * C.y + t * t * B.y)) }
      const trim = (arr: L.Point[], px: number) => { let acc = 0; for (let i = 1; i < arr.length; i++) { acc += arr[i].distanceTo(arr[i - 1]); if (acc >= px) return arr.slice(i) } return arr }
      P = trim(P, 12); P = trim(P.slice().reverse(), 14).reverse(); if (P.length < 3) return
      const e = P[P.length - 1], q = P[P.length - 3], ang = Math.atan2(e.y - q.y, e.x - q.x), hl = 13, hw = 7.5, base = L.point(e.x - Math.cos(ang) * hl, e.y - Math.sin(ang) * hl)
      const body = P.slice(0, -1).concat([base]).map((p) => mp.layerPointToLatLng(p))
      const tri = [e, L.point(base.x + Math.sin(ang) * hw, base.y - Math.cos(ang) * hw), L.point(base.x - Math.sin(ang) * hw, base.y + Math.cos(ang) * hw)].map((p) => mp.layerPointToLatLng(p))
      const c = o.color || col(o.tone)
      L.polyline(body, { className: "vks-line-case", weight: 8, lineCap: "round", lineJoin: "round", interactive: false }).addTo(g)
      const ln = L.polyline(body, { className: "vks-line" + (o.dashed === false ? "" : " vks-line-flow"), weight: 4, lineCap: "round", lineJoin: "round", interactive: false }).addTo(g)
      ;(ln.getElement() as SVGElement | undefined)?.style.setProperty("--area", c)
      const hd = L.polygon(tri, { className: "vks-line-head", weight: 2.5, lineJoin: "round", interactive: false }).addTo(g)
      ;(hd.getElement() as SVGElement | undefined)?.style.setProperty("--area", c)
    })
  }, [lines])
  React.useEffect(() => { drawLines(); const mp = map.current; if (!mp) return; mp.on("zoomend", drawLines); return () => { mp.off("zoomend", drawLines) } }, [drawLines])
  React.useEffect(() => {
    const g = areaLayer.current; if (!g) return
    g.clearLayers()
    const col = (t?: MapArea["tone"]) => t === "gold" ? "var(--gold)" : t?.startsWith("chart-") ? "var(--" + t + ")" : toneVar[(t ?? "primary") as NonNullable<Pin["tone"]>]
    ;(zones ?? []).forEach((z) => {
      const c = z.color || col(z.tone)
      const poly = L.polygon(z.rings as L.LatLngExpression[][], { className: "vks-zone" + (z.dashed ? " vks-zone-dashed" : "") + (z.dim ? " vks-zone-dim" : ""), interactive: !!onArea, smoothFactor: 1.2 }).addTo(g)
      ;(poly.getElement() as SVGElement | undefined)?.style.setProperty("--area", c)
      if (onArea) poly.on("click", (e) => { L.DomEvent.stopPropagation(e); onArea(z.id) })
      if (z.label && z.labelAt) {
        const lb = L.marker(z.labelAt, { interactive: !!onArea, keyboard: !!onArea, zIndexOffset: -500, icon: L.divIcon({ className: "vks-area-wrap", iconSize: [0, 0], html: '<span class="vks-zone-label' + (z.dim ? " vks-area-dim" : "") + '" style="--area:' + c + '">' + esc(z.label) + "</span>" }) }).addTo(g)
        if (onArea) lb.on("click", (e) => { L.DomEvent.stopPropagation(e); onArea(z.id) })
      }
    })
    ;(areas ?? []).forEach((a) => {
      const col = a.tone === "gold" ? "var(--gold)" : a.tone?.startsWith("chart-") ? "var(--" + a.tone + ")" : toneVar[(a.tone ?? "primary") as NonNullable<Pin["tone"]>]
      const c = L.circle([a.lat, a.lng], { radius: a.radius, className: "vks-area" + (a.dashed ? " vks-area-dashed" : "") + (a.dim ? " vks-area-dim" : ""), interactive: !!onArea })
      c.addTo(g); (c.getElement() as SVGElement | undefined)?.style.setProperty("--area", col)
      if (onArea) c.on("click", (e) => { L.DomEvent.stopPropagation(e); onArea(a.id) })
      if (a.label) {
        const ang = ((a.labelAngle ?? 0) * Math.PI) / 180, top = L.latLng(a.lat + (a.radius * Math.cos(ang)) / 111320, a.lng + (a.radius * Math.sin(ang)) / (111320 * Math.cos((a.lat * Math.PI) / 180)))
        const lb = L.marker(top, { interactive: !!onArea, keyboard: !!onArea, icon: L.divIcon({ className: "vks-area-wrap", iconSize: [0, 0], html: '<span class="vks-area-label' + (a.dim ? " vks-area-dim" : "") + '" style="--area:' + col + '">' + esc(a.label) + "</span>" }) }).addTo(g)
        if (onArea) lb.on("click", (e) => { L.DomEvent.stopPropagation(e); onArea(a.id) })
      }
    })
  }, [areas, zones, onArea])
  const fk = React.useRef<string | undefined>(fitKey === undefined ? undefined : "\u0000")
  React.useEffect(() => { if (fitKey === fk.current) return; fk.current = fitKey; const mp = map.current; if (!mp || !pins.length) return
    mp.flyToBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])).pad(0.08), { paddingTopLeft: [36 + (inset?.left ?? 0), 60 + (inset?.top ?? 0)], paddingBottomRight: [36 + (inset?.right ?? 0), 60 + (inset?.bottom ?? 0)], maxZoom: 16, duration: 0.8, easeLinearity: 0.2 }) }, [fitKey]) // eslint-disable-line react-hooks/exhaustive-deps
  /* 0.9.3: the first fit is instant; later pin changes (filters) fly smoothly to the new bounds, and only when the
     bounds really changed, so a data refresh never makes the map jump. */
  const lastKey = React.useRef("")
  React.useEffect(() => {
    const key = pins.length ? [Math.min(...pins.map((p) => p.lat)), Math.max(...pins.map((p) => p.lat)), Math.min(...pins.map((p) => p.lng)), Math.max(...pins.map((p) => p.lng))].map((v) => v.toFixed(4)).join() : "0"
    if (key === lastKey.current) return
    const first = !lastKey.current; lastKey.current = key
    const m = map.current; if (!m) return
    if (first || !pins.length) { fit(false); return }
    m.flyToBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])), { paddingTopLeft: [36 + (inset?.left ?? 0), 36 + (inset?.top ?? 0)], paddingBottomRight: [36 + (inset?.right ?? 0), 36 + (inset?.bottom ?? 0)], maxZoom: 16, duration: 0.7, easeLinearity: 0.2 })
  }, [pins]) // eslint-disable-line react-hooks/exhaustive-deps
  /* 0.9.3: focus = fly so the pin lands in the middle of the part of the map NOT covered by the inset panels */
  React.useEffect(() => {
    const mp = map.current, p = focus ? pins.find((x) => x.id === focus) : undefined
    setFocused(p ? p.id : null)
    if (!mp || !p) return
    const z = Math.max(mp.getZoom(), 15), dx = ((inset?.left ?? 0) - (inset?.right ?? 0)) / 2, dy = ((inset?.top ?? 0) - (inset?.bottom ?? 0)) / 2
    mp.flyTo(mp.unproject(mp.project([p.lat, p.lng], z).subtract([dx, dy]), z), z, { duration: 0.6 })
  }, [focus]) // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (sel && !pins.some((p) => p.id === sel.id)) setSel(null) }, [pins, sel])
  const rowOf = (p: Pin) => (
    <button type="button" tabIndex={open || p === pins[0] ? 0 : -1} onClick={() => pick(p)} className="flex min-h-16 w-full items-center gap-3 px-4 text-left active:bg-muted">
      <span className={"grid size-11 shrink-0 place-items-center rounded-full bg-current/10 " + toneText[p.tone ?? "primary"]}><span className="size-3 rounded-full bg-current" /></span>
      <span className="min-w-0 flex-1 border-b py-2.5"><span className="flex items-baseline gap-2"><span className="truncate text-[15px] font-semibold">{p.label}</span>{p.meta && <span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">{p.meta}</span>}</span>{p.sub && <span className="block truncate text-sm text-muted-foreground">{p.sub}</span>}</span>
    </button>
  )
  return (
    <div style={{ height }} className={cn("relative isolate z-0 overflow-hidden", flush ? "max-md:rounded-none max-md:border-0 md:rounded-2xl md:border md:shadow-[0_12px_32px_-20px_rgb(20_23_61/.35)]" : "rounded-2xl border shadow-[0_12px_32px_-20px_rgb(20_23_61/.35)]")}>
      <div ref={el} className="vks-map absolute inset-0" />
      <div className={cn("pointer-events-none absolute inset-0 z-[400] shadow-[inset_0_0_0_1px_rgb(255_255_255/.08),inset_0_-40px_40px_-40px_rgb(20_23_61/.25)]", flush ? "max-md:rounded-none md:rounded-2xl" : "rounded-2xl")} />
      <div style={{ right: 12 + (inset?.right ?? 0), top: 12 + (inset?.top ?? 0) }} inert={showList && !sel ? true : undefined} className={"absolute right-3 top-3 z-[500] flex flex-col gap-2 transition-opacity duration-200 " + (showList && !sel ? "pointer-events-none opacity-0" : "opacity-100")}>
        <div className="vks-glass flex flex-col overflow-hidden rounded-2xl border shadow-[0_8px_20px_-10px_rgb(20_23_61/.45)]">
          <button type="button" aria-label="ຊູມເຂົ້າ" onClick={() => map.current?.zoomIn(0.75, { animate: true })} className={ctl}><Plus /></button>
          <span className="mx-2.5 h-px bg-border" />
          <button type="button" aria-label="ຊູມອອກ" onClick={() => map.current?.zoomOut(0.75, { animate: true })} className={ctl}><Minus /></button>
        </div>
        <button type="button" aria-label="ເບິ່ງທຸກຈຸດ" onClick={() => fit()} className={ctl + " vks-glass rounded-2xl border shadow-[0_8px_20px_-10px_rgb(20_23_61/.45)] text-primary dark:text-gold"}><Crosshair /></button>
      </div>
      {showList && (
        <div ref={sheet} inert={sel ? true : undefined} className={"absolute inset-x-0 bottom-0 z-[550] leading-normal will-change-transform " + PANEL_SHELL}
          style={{ transform: sel ? "translate3d(0,calc(100% + 4rem),0)" : "translate3d(0," + Math.min(hide, Math.max(0, (open ? 0 : hide) + (drag ?? 0))) + "px,0)", transition: drag === null ? "transform .3s var(--ease-out-quint)" : "none" }}>
          <div className="absolute -top-14 right-3">
            <button type="button" aria-label="ເບິ່ງທຸກຈຸດ" onClick={() => fit()} className={ctl + " vks-glass rounded-full border shadow-[0_8px_20px_-10px_rgb(20_23_61/.45)] text-primary dark:text-gold"}><Crosshair /></button>
          </div>
          <div ref={peek}>
            <div role="button" tabIndex={0} aria-expanded={open} aria-label={open ? "ຫຍໍ້ລາຍການ" : "ຂະຫຍາຍລາຍການ"}
              className="flex h-8 w-full cursor-grab touch-none items-center justify-center"
              onPointerDown={(e) => { y0.current = e.clientY; setDrag(0); e.currentTarget.setPointerCapture(e.pointerId) }}
              onPointerMove={(e) => { if (drag !== null) setDrag(e.clientY - y0.current) }}
              onPointerUp={() => { const d = drag ?? 0; setDrag(null); if (Math.abs(d) < 8) setOpen(!open); else setOpen(d < 0) }}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(!open) } }}>
              <span aria-hidden className="h-1 w-10 rounded-full bg-foreground/25" />
            </div>
            <div className="flex items-baseline justify-between px-4 pb-1">
              <p className="text-base font-bold">{pins.length} ຈຸດ</p>
              <button type="button" onClick={() => setOpen(!open)} className="-mr-2 flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-semibold text-primary active:bg-muted dark:text-gold">{open ? "ຫຍໍ້" : "ເບິ່ງທັງໝົດ"}<ChevronUp className={"size-4 transition-transform duration-300 " + (open ? "rotate-180" : "")} /></button>
            </div>
            {rowOf(pins[0])}
          </div>
          <ul className="max-h-56 overflow-y-auto overscroll-contain pb-3" aria-hidden={!open}>
            {pins.slice(1).map((p) => <li key={p.id}>{rowOf(p)}</li>)}
          </ul>
        </div>
      )}
      {view && showCard && (
        <div key={view.id} role="dialog" aria-label={view.label} data-state={sel ? "open" : "closed"} className="vks-map-card vks-glass absolute inset-x-3 bottom-3 z-[600] rounded-2xl border p-3 pr-2 leading-normal shadow-[0_16px_36px_-16px_rgb(20_23_61/.55)] sm:left-auto sm:w-80">
          <div className="flex items-start gap-2.5">
            <span className={"mt-1.5 size-2.5 shrink-0 rounded-full bg-current " + toneText[view.tone ?? "primary"]} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2"><p className="truncate font-semibold">{view.label}</p>{view.meta && <span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">{view.meta}</span>}</div>
              {view.sub && <p className="text-sm text-muted-foreground">{view.sub}</p>}
            </div>
            <button type="button" aria-label="ປິດ" onClick={() => setSel(null)} className="-my-1.5 flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted [&_svg]:size-4"><X /></button>
          </div>
          {renderCard && <div className="mt-2.5">{renderCard(view)}</div>}
        </div>
      )}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className={"absolute right-2 z-[500] rounded-full bg-card/70 px-1.5 text-[9px] leading-normal text-muted-foreground/80 backdrop-blur " + ((sel && showCard) || showList ? "top-1.5 left-2 right-auto" : "bottom-1.5")}>© OSM</a>
    </div>
  )
}

/**
 * 0.9.3: turn point groups into GTA-style territories. Each group's points become a smooth blob (soft union of
 * circles of radius ~radiusM); nearby points merge into one territory, far ones stay separate islands.
 * Returns rings ready for MapView zones and a label point inside the biggest part.
 */
const ZCACHE = new Map<string, { id: string; rings: [number, number][][]; labelAt: [number, number] }>()
export function buildZones(groups: { id: string; points: [number, number][] }[], opts: { radiusM?: number; cellM?: number } = {}): { id: string; rings: [number, number][][]; labelAt: [number, number] }[] {
  /* 0.9.3: memoised per group (id + point set + options): tapping filters reuses shapes instead of recomputing the field */
  const key = (g: { id: string; points: [number, number][] }) => g.id + "|" + (opts.radiusM ?? 650) + "|" + (opts.cellM ?? 90) + "|" + g.points.map((p) => p[0].toFixed(5) + "," + p[1].toFixed(5)).sort().join(";")
  const miss = groups.filter((g) => g.points.length && !ZCACHE.has(key(g)))
  if (miss.length) buildZonesRaw(miss, opts).forEach((z) => { const g = miss.find((x) => x.id === z.id)!; ZCACHE.set(key(g), z) })
  if (ZCACHE.size > 400) ZCACHE.clear()
  return groups.filter((g) => g.points.length).map((g) => ZCACHE.get(key(g))!).filter(Boolean)
}
function buildZonesRaw(groups: { id: string; points: [number, number][] }[], { radiusM = 650, cellM = 90 }: { radiusM?: number; cellM?: number } = {}): { id: string; rings: [number, number][][]; labelAt: [number, number] }[] {
  const all = groups.flatMap((g) => g.points); if (!all.length) return []
  const lat0 = all.reduce((s, p) => s + p[0], 0) / all.length, ky = 111320, kx = 111320 * Math.cos((lat0 * Math.PI) / 180)
  const pad = radiusM * 2.2
  const minLat = Math.min(...all.map((p) => p[0])) - pad / ky, maxLat = Math.max(...all.map((p) => p[0])) + pad / ky
  const minLng = Math.min(...all.map((p) => p[1])) - pad / kx, maxLng = Math.max(...all.map((p) => p[1])) + pad / kx
  const nx = Math.min(420, Math.ceil(((maxLng - minLng) * kx) / cellM) + 1), ny = Math.min(420, Math.ceil(((maxLat - minLat) * ky) / cellM) + 1)
  const dx = (maxLng - minLng) / (nx - 1), dy = (maxLat - minLat) / (ny - 1)
  const s2 = radiusM * radiusM
  return groups.filter((g) => g.points.length).map((g) => {
    // field: sum of gaussians; threshold 0.5 ~ a circle of radiusM around a lone point, and bridges between close points
    const f = new Float32Array(nx * ny); let best = 0, bi = 0
    const reach = Math.ceil((radiusM * 2.4) / cellM)
    for (const [la, ln] of g.points) {
      const cx = Math.round((ln - minLng) / dx), cy = Math.round((la - minLat) / dy)
      for (let y = Math.max(0, cy - reach); y <= Math.min(ny - 1, cy + reach); y++)
        for (let x = Math.max(0, cx - reach); x <= Math.min(nx - 1, cx + reach); x++) {
          const ex = (minLng + x * dx - ln) * kx, ey = (minLat + y * dy - la) * ky
          const i = y * nx + x; f[i] += Math.exp((-(ex * ex + ey * ey) / s2) * 0.6931)
          if (f[i] > best) { best = f[i]; bi = i }
        }
    }
    const T = 0.5, at = (x: number, y: number) => f[y * nx + x]
    // marching squares with linear interpolation -> segments keyed by edge id, then chained into rings
    const pt = (x: number, y: number): [number, number] => [minLat + y * dy, minLng + x * dx]
    const edgeP = (e: string): [number, number] => {
      const [k, xs, ys] = e.split(":"); const x = +xs, y = +ys
      if (k === "h") { const a = at(x, y), b = at(x + 1, y); const t = (T - a) / (b - a); return pt(x + t, y) }
      const a = at(x, y), b = at(x, y + 1); const t = (T - a) / (b - a); return pt(x, y + t)
    }
    const next = new Map<string, string>()
    for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const c = (at(x, y) > T ? 8 : 0) | (at(x + 1, y) > T ? 4 : 0) | (at(x + 1, y + 1) > T ? 2 : 0) | (at(x, y + 1) > T ? 1 : 0)
      if (c === 0 || c === 15) continue
      const B = "h:" + x + ":" + y, R = "v:" + (x + 1) + ":" + y, Tp = "h:" + x + ":" + (y + 1), Lf = "v:" + x + ":" + y
      const segs: Record<number, [string, string][]> = { 1: [[Lf, Tp]], 2: [[Tp, R]], 3: [[Lf, R]], 4: [[R, B]], 5: [[Lf, B], [R, Tp]], 6: [[Tp, B]], 7: [[Lf, B]], 8: [[B, Lf]], 9: [[B, Tp]], 10: [[B, R], [Tp, Lf]], 11: [[B, R]], 12: [[R, Lf]], 13: [[R, Tp]], 14: [[Tp, Lf]] }
      for (const [a, b] of segs[c]) next.set(a, b)
    }
    const rings: [number, number][][] = [], seen = new Set<string>()
    for (const start of next.keys()) {
      if (seen.has(start)) continue
      const ring: [number, number][] = []; let e: string | undefined = start
      while (e && !seen.has(e)) { seen.add(e); ring.push(edgeP(e)); e = next.get(e) }
      if (ring.length > 4) rings.push(ring)
    }
    return { id: g.id, rings, labelAt: pt(bi % nx, Math.floor(bi / nx)) }
  })
}

import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it, vi } from "vitest"
import { boundsKey, diffPins, fitAction, pinClass, pinLook, type LookCtx, type PinLook } from "../src/heavy/map-pins"
import { rafOnce } from "../src/lib/use-indicator"
import { cleanText, normalizeLao } from "@vks-kit/types/text"
import * as typesMain from "@vks-kit/types"

type P = { id: string; lat: number; lng: number; label?: string; tone?: "success" | "warning" | "danger" | "primary"; sub?: string }
const pins = (n: number, tone: P["tone"] = "primary"): P[] => Array.from({ length: n }, (_, i) => ({ id: "s" + i, lat: 17.9 + i / 1000, lng: 102.6 + i / 1000, label: "Site " + i, tone }))
const looks = (ps: P[], c: LookCtx) => new Map<string, PinLook>(ps.map((p) => [p.id, pinLook(p, c)]))
const hover: LookCtx = { tips: "hover", showCard: false }

describe("MapView pin diff (0.9.3 perf: touch only what changed)", () => {
  it("same pins, same state = no work (a new pins array with the same content costs nothing)", () => {
    const a = pins(250), d = diffPins(looks(a, hover), looks(a.map((p) => ({ ...p })), hover))
    expect(d).toEqual({ add: [], remove: [], patch: [] })
  })
  it("focus change re-styles exactly the old and the new pin", () => {
    const a = pins(250)
    const d = diffPins(looks(a, { ...hover, focused: "s3" }), looks(a, { ...hover, focused: "s7" }))
    expect(d.add).toEqual([]); expect(d.remove).toEqual([])
    expect(d.patch.map((p) => p.id).sort()).toEqual(["s3", "s7"])
    expect(d.patch.every((p) => p.on && p.z && !p.tone && !p.pos && p.tip === "none")).toBe(true)
  })
  it("picking a pin with a card hides only that pin's tip (unbind) and shows it again after", () => {
    const a = pins(5), c = { tips: "hover" as const, showCard: true }
    const on = diffPins(looks(a, c), looks(a, { ...c, sel: "s2" }))
    expect(on.patch).toEqual([{ id: "s2", pos: false, title: false, tone: false, on: true, z: false, tip: "unbind" }])
    const off = diffPins(looks(a, { ...c, sel: "s2" }), looks(a, c))
    expect(off.patch[0].tip).toBe("bind")
  })
  it("a filter adds and removes only the pins that came or went, in the new order", () => {
    const a = pins(10), b = [...a.slice(3), { id: "new", lat: 18, lng: 102, label: "N" }]
    const d = diffPins(looks(a, hover), looks(b, hover))
    expect(d.remove).toEqual(["s0", "s1", "s2"]); expect(d.add).toEqual(["new"]); expect(d.patch).toEqual([])
  })
  it("a re-tone patches tone (and the tip dot colour) of those pins only", () => {
    const a = pins(6), b = a.map((p, i) => (i % 3 === 0 ? { ...p, tone: "danger" as const } : p))
    const d = diffPins(looks(a, hover), looks(b, hover))
    expect(d.patch.map((p) => [p.id, p.tone, p.tip])).toEqual([["s0", true, "content"], ["s3", true, "content"]])
  })
  it("moving a pin or renaming it patches position / title / tip content in place", () => {
    const a = pins(2), b = [{ ...a[0], lat: 18.5 }, { ...a[1], label: "Renamed" }]
    const d = diffPins(looks(a, hover), looks(b, hover))
    expect(d.patch[0]).toMatchObject({ id: "s0", pos: true, title: false, tip: "none" })
    expect(d.patch[1]).toMatchObject({ id: "s1", pos: false, title: true, tip: "content" })
  })
  it("switching tips mode re-binds every tip (options change), tips none unbinds them", () => {
    const a = pins(3)
    expect(diffPins(looks(a, hover), looks(a, { ...hover, tips: "always" })).patch.map((p) => p.tip)).toEqual(["rebind", "rebind", "rebind"])
    expect(diffPins(looks(a, hover), looks(a, { ...hover, tips: "none" })).patch.map((p) => p.tip)).toEqual(["unbind", "unbind", "unbind"])
  })
  it("pin look: danger pulses, picked/focused is on, focused rises, tip text is escaped", () => {
    expect(pinClass("danger", true)).toBe("vks-pin vks-pin-live vks-pin-on")
    expect(pinClass()).toBe("vks-pin")
    const l = pinLook({ id: "x", lat: 1, lng: 2, label: "<b>&", sub: "a\"b" }, { ...hover, focused: "x" })
    expect(l).toMatchObject({ on: true, z: 1000, tone: "primary", tipMode: "hover" })
    expect(l.tip).toContain("&lt;b&gt;&amp;"); expect(l.tip).toContain("a&quot;b")
    expect(pinLook({ id: "y", lat: 1, lng: 2 }, hover).tip).toBeNull()
  })
})

describe("MapView fit rules", () => {
  const base = { fitted: true, count: 250, bounds: "b1", lastBounds: "b1" }
  it("with fitKey: first pins fit instantly, then only a new fitKey flies", () => {
    expect(fitAction({ ...base, fitted: false, fitKey: "k", lastFitKey: undefined })).toBe("instant")
    expect(fitAction({ ...base, fitKey: "k", lastFitKey: "k", bounds: "b2" })).toBe("none") // filter changed bounds, same key: stay
    expect(fitAction({ ...base, fitKey: "k2", lastFitKey: "k" })).toBe("fly")
    expect(fitAction({ ...base, fitted: false, count: 0, fitKey: "k" })).toBe("none") // nothing to fit yet
  })
  it("without fitKey (older callers): first run instant, bounds change flies, same bounds stays", () => {
    expect(fitAction({ ...base, fitted: false, lastBounds: "" })).toBe("instant")
    expect(fitAction(base)).toBe("none")
    expect(fitAction({ ...base, bounds: "b2" })).toBe("fly")
    expect(fitAction({ ...base, count: 0, bounds: "0" })).toBe("instant") // pins gone: back to the default view
  })
  it("boundsKey ignores order and tiny jitter", () => {
    const a = pins(5)
    expect(boundsKey(a)).toBe(boundsKey([...a].reverse()))
    expect(boundsKey(a.map((p) => ({ ...p, lat: p.lat + 1e-7 })))).toBe(boundsKey(a))
    expect(boundsKey([])).toBe("0")
  })
  it("map.tsx keeps markers by id (no clearLayers on the pin layer)", () => {
    const src = readFileSync(resolve(__dirname, "../src/heavy/map.tsx"), "utf8")
    const pinEffect = src.slice(src.indexOf("const byId"), src.indexOf("const drawLines"))
    expect(pinEffect).toContain("diffPins(")
    expect(pinEffect).not.toContain("clearLayers")
  })
})

describe("rafOnce (indicator re-measure batching)", () => {
  it("many calls before the frame = one run; cancel drops it", () => {
    let cb: FrameRequestCallback | null = null, ids = 0
    vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => { cb = f; return ++ids })
    vi.stubGlobal("cancelAnimationFrame", () => { cb = null })
    const fn = vi.fn(), r = rafOnce(fn)
    r.run(); r.run(); r.run()
    expect(ids).toBe(1); expect(fn).not.toHaveBeenCalled()
    cb!(0); expect(fn).toHaveBeenCalledTimes(1)
    r.run(); r.cancel(); expect(cb).toBeNull(); expect(fn).toHaveBeenCalledTimes(1)
    vi.unstubAllGlobals()
  })
})

describe("@vks-kit/types/text (zod-free)", () => {
  it("same helpers as the main entry", () => {
    expect(typesMain.cleanText).toBe(cleanText); expect(typesMain.normalizeLao).toBe(normalizeLao)
    expect(cleanText(" a\u0007b​ ")).toBe("ab"); expect(normalizeLao("ຄໍາ")).toBe("ຄຳ")
  })
  it("text.ts imports nothing (no zod)", () => {
    const src = readFileSync(resolve(__dirname, "../../types/src/text.ts"), "utf8")
    expect(src).not.toMatch(/^\s*import\b/m)
  })
})

describe("buildZones (0.9.3 perf: marching squares walks each group's own window)", () => {
  it("gives exactly the shapes of the full-grid version (hash recorded before the change)", async () => {
    const { buildZones } = await import("../src/heavy/map-zones")
    const { createHash } = await import("node:crypto")
    let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const groups = Array.from({ length: 6 }, (_, g) => ({ id: "g" + g, points: Array.from({ length: 5 + g * 4 }, () => [17.85 + g * 0.03 + r() * 0.05, 102.55 + (g % 3) * 0.05 + r() * 0.06] as [number, number]) }))
    const out = buildZones(groups), out2 = buildZones(groups, { radiusM: 400, cellM: 60 })
    expect(out.map((z) => z.rings.length)).toEqual([4, 2, 3, 2, 1, 2])
    expect(createHash("sha1").update(JSON.stringify([out, out2])).digest("hex")).toBe("738206a52c9a98bcfad51eb54c96644a19c81bcd")
  })
})

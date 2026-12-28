// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react"
import * as React from "react"
import { Badge, Field, Input, BlurImage, BottomNav, DataTable, DensityPicker, FitText, FormActions, Button, SearchBox, SettingsRow, SettingsSection, Tabs, TabsContent, TabsList, TabsTrigger, TopProgress, checkFields, themeScript, useEarlyUpload, useFieldCheck } from "../src"
import { earlyUploadReducer, fitScale, nextScrollHide, shownError, swipeStep, toDensity, type EarlyUpload } from "../src/lib/kit093"

afterEach(() => { cleanup(); vi.useRealTimers() })
if (!(globalThis as { ResizeObserver?: unknown }).ResizeObserver) (globalThis as { ResizeObserver?: unknown }).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
// desktop answer, so FormActions renders its one-row desktop footer
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia

describe("0.9.3 pure helpers", () => {
  it("fitScale shrinks only when needed, never below min", () => {
    expect(fitScale(200, 300)).toBe(1)
    expect(fitScale(400, 300)).toBe(0.75)
    expect(fitScale(1000, 300)).toBe(0.6)
    expect(fitScale(1000, 300, 0.5)).toBe(0.5)
    expect(fitScale(0, 300)).toBe(1)
  })
  it("nextScrollHide: hides going down past 48 px, shows on a real scroll up, never on short pages", () => {
    let s = { y: 0, hidden: false }
    s = nextScrollHide(s, 30, 2000); expect(s.hidden).toBe(false)        // still near the top
    s = nextScrollHide(s, 120, 2000); expect(s.hidden).toBe(true)        // down
    s = nextScrollHide(s, 116, 2000); expect(s.hidden).toBe(true)        // 4 px jitter up: keep hidden
    s = nextScrollHide(s, 100, 2000); expect(s.hidden).toBe(false)       // 20 px up: back
    expect(nextScrollHide({ y: 0, hidden: false }, 120, 100).hidden).toBe(false) // short page
  })
  it("swipeStep: left = next, right = previous, vertical or tiny = none", () => {
    expect(swipeStep(-80, 10, 400)).toBe(1)
    expect(swipeStep(80, 10, 400)).toBe(-1)
    expect(swipeStep(-40, 5, 400)).toBe(0)     // slow and short
    expect(swipeStep(-40, 5, 150)).toBe(1)     // short but fast flick
    expect(swipeStep(-80, 70, 400)).toBe(0)    // mostly vertical
  })
  it("earlyUploadReducer: add, progress (capped at 99 until done), done, error, retry, remove", () => {
    const f = new File(["x"], "a.jpg")
    let s: EarlyUpload<string>[] = earlyUploadReducer<string>([], { type: "add", id: "1", file: f })
    s = earlyUploadReducer(s, { type: "progress", id: "1", pct: 120 }); expect(s[0].progress).toBe(99)
    s = earlyUploadReducer(s, { type: "progress", id: "1", pct: 40 }); expect(s[0].progress).toBe(99) // never goes back
    s = earlyUploadReducer(s, { type: "done", id: "1", result: "p1" }); expect(s[0]).toMatchObject({ status: "done", progress: 100, result: "p1" })
    s = earlyUploadReducer(s, { type: "error", id: "1", error: "x" }); expect(s[0].status).toBe("error")
    s = earlyUploadReducer(s, { type: "retry", id: "1" }); expect(s[0]).toMatchObject({ status: "uploading", progress: 0 })
    expect(earlyUploadReducer(s, { type: "progress", id: "gone", pct: 5 })).toEqual(s)
    expect(earlyUploadReducer(s, { type: "remove", id: "1" })).toEqual([])
  })
})

describe("0.9.3 parts", () => {
  it("TopProgress waits for the delay, runs, then finishes and goes away", () => {
    vi.useFakeTimers()
    const r = render(<TopProgress active />)
    expect(r.container.querySelector("[role=progressbar]")).toBeNull()        // fast loads never flash
    act(() => { vi.advanceTimersByTime(200) })
    expect(r.container.querySelector("[role=progressbar]")).toBeTruthy()
    act(() => { vi.advanceTimersByTime(700) })
    expect((r.container.querySelector(".vks-topbar") as HTMLElement).style.transform).toBe("scaleX(0.94)")
    r.rerender(<TopProgress active={false} />)
    expect(r.container.querySelector(".vks-topbar")?.hasAttribute("data-done")).toBe(true)
    act(() => { vi.advanceTimersByTime(600) })
    expect(r.container.querySelector("[role=progressbar]")).toBeNull()
  })
  it("SearchBox busy shows the spinner, the sweep and the status line; idle keeps the line's row", () => {
    const r = render(<SearchBox value="ສົມ" onChange={() => {}} busy busyLabel="ກຳລັງຄົ້ນຫາ…" />)
    expect(r.container.querySelector("input")?.getAttribute("aria-busy")).toBe("true")
    expect(r.container.querySelector(".vks-sweep")).toBeTruthy()
    expect(r.getByRole("status").textContent).toBe("ກຳລັງຄົ້ນຫາ…")
    r.rerender(<SearchBox value="ສົມ" onChange={() => {}} busy={false} busyLabel="ກຳລັງຄົ້ນຫາ…" />)
    expect(r.container.querySelector(".vks-sweep")).toBeNull()
    expect(r.getByRole("status").textContent).toBe("")
  })
  it("BlurImage keeps the preview and fades the photo in once it loads; empty src waits", () => {
    const r = render(<BlurImage src="" preview="data:,p" alt="a" />)
    expect(r.container.querySelectorAll("img").length).toBe(1)                 // preview only
    r.rerender(<BlurImage src="data:,full" preview="data:,p" alt="a" />)
    const img = r.container.querySelector("img[alt=a]")!
    expect(img.getAttribute("data-loaded")).toBe("false")
    fireEvent.load(img)
    expect(img.getAttribute("data-loaded")).toBe("true")
  })
  it("FitText renders the value on one line", () => {
    const r = render(<div><FitText className="text-5xl">125,000,000</FitText><span>ກີບ</span></div>)
    expect(r.container.querySelector(".whitespace-nowrap")?.textContent).toBe("125,000,000")
  })
  it("FormActions puts a destructive rare action at the far left on desktop", () => {
    const r = render(<FormActions primary={<Button>ບັນທຶກ</Button>} secondary={[<Button key="c">ຍົກເລີກ</Button>]}
      more={[{ label: "ລຶບ", destructive: true, onPress: () => {} }, { label: "ແກ້ໄຂ", onPress: () => {} }]} />)
    const left = r.container.querySelector("[data-slot=actions-left]")!
    expect(left.textContent).toBe("ລຶບ")
    expect(Array.from(r.container.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["ລຶບ", "ແກ້ໄຂ", "ຍົກເລີກ", "ບັນທຶກ"])
  })
  it("BottomNav hideOnScroll marks the nav hidden after scrolling down a long page", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => { cb(0); return 0 }) // runs at once; 0 = no frame pending
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 4000 })
    const r = render(<BottomNav hideOnScroll active="a" onNavigate={() => {}} items={[{ id: "a", label: "A", icon: <i /> }, { id: "b", label: "B", icon: <i /> }]} />)
    const nav = r.container.querySelector("nav")!
    act(() => { Object.defineProperty(window, "scrollY", { configurable: true, value: 300 }); window.dispatchEvent(new Event("scroll")) })
    expect(nav.getAttribute("data-hidden")).toBe("true")
    act(() => { Object.defineProperty(window, "scrollY", { configurable: true, value: 250 }); window.dispatchEvent(new Event("scroll")) })
    expect(nav.hasAttribute("data-hidden")).toBe(false)
    raf.mockRestore()
  })
  it("Tabs swipeable moves to the next tab on a left swipe and marks the direction", () => {
    const r = render(<Tabs swipeable defaultValue="a"><TabsList><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList>
      <TabsContent value="a"><p>panel a</p></TabsContent><TabsContent value="b"><p>panel b</p></TabsContent></Tabs>)
    const panel = r.getByText("panel a")
    fireEvent.touchStart(panel, { touches: [{ clientX: 200, clientY: 100 }] })
    fireEvent.touchEnd(panel, { changedTouches: [{ clientX: 100, clientY: 105 }] })
    expect(r.getByText("panel b")).toBeTruthy()
    expect(r.container.querySelector("[data-swipe=next]")).toBeTruthy()
  })
  it("useEarlyUpload uploads at once, reports progress, and settle() returns results in order", async () => {
    const resolvers: ((v: string) => void)[] = []
    const { result } = renderHook(() => useEarlyUpload<string>((file, { onProgress }) => { onProgress(50); return new Promise((res) => resolvers.push(() => res(file.name))) }))
    act(() => { result.current.add([new File(["1"], "a.jpg"), new File(["2"], "b.jpg")]) })
    expect(result.current.items.map((u) => [u.status, u.progress])).toEqual([["uploading", 50], ["uploading", 50]])
    expect(result.current.busy).toBe(true)
    let out: string[] = []
    await act(async () => { const p = result.current.settle(); resolvers.forEach((r) => r("")); out = await p })
    expect(out).toEqual(["a.jpg", "b.jpg"])
    expect(result.current.items.every((u) => u.status === "done")).toBe(true)
  })
})

describe("0.9.3 part 2 (Charles Liu + Design Motion)", () => {
  it("toDensity / shownError", () => {
    expect(toDensity("compact")).toBe("compact"); expect(toDensity("comfortable")).toBe("comfortable"); expect(toDensity("x")).toBe("default"); expect(toDensity(null)).toBe("default")
    expect(shownError(false, "bad")).toBeUndefined(); expect(shownError(true, "bad")).toBe("bad"); expect(shownError(true, undefined)).toBeUndefined()
  })
  it("themeScript applies the saved theme, falls back to the default, and runs", () => {
    expect(themeScript()).toContain('localStorage.getItem("vks-theme")')
    expect(themeScript("dark")).toContain('t="dark"')
    document.documentElement.classList.remove("dark"); localStorage.setItem("vks-theme", "dark")
    new Function(themeScript())(); expect(document.documentElement.classList.contains("dark")).toBe(true)
    document.documentElement.classList.remove("dark"); localStorage.removeItem("vks-theme")
    new Function(themeScript())(); expect(document.documentElement.classList.contains("dark")).toBe(false)
  })
  it("Badge icon: auto icon per variant replaces the dot; a custom icon is used as given", () => {
    const r = render(<div><Badge variant="success" icon dot>ອະນຸມັດແລ້ວ</Badge><Badge variant="warning" icon={<b data-x>!</b>}>ລໍຖ້າ</Badge></div>)
    const [a, b] = Array.from(r.container.querySelectorAll("span.inline-flex.items-center"))
    expect(a.querySelector("svg")).toBeTruthy(); expect(a.querySelector(".vks-bdot")).toBeNull()
    expect(b.querySelector("[data-x]")).toBeTruthy()
  })
  it("DensityPicker saves the choice and the DataTable with the same key follows at once", () => {
    localStorage.removeItem("vks-density:t1")
    const r = render(<div><DensityPicker densityKey="t1" /><DataTable mode="table" densityKey="t1" columns={[{ key: "n", header: "N", cell: (x: { id: string }) => x.id }]} rows={[{ id: "a" }]} rowKey={(x) => x.id} /></div>)
    const wrap = () => r.container.querySelector(".vks-density")!
    expect(wrap().getAttribute("data-density")).toBe("default")
    fireEvent.click(r.getByRole("radio", { name: "ແໜ້ນ" }))
    expect(wrap().getAttribute("data-density")).toBe("compact")
    expect(localStorage.getItem("vks-density:t1")).toBe("compact")
    expect(r.getByRole("radio", { name: "ແໜ້ນ" }).getAttribute("aria-checked")).toBe("true")
  })
  it("SettingsSection uses soft inset rows instead of full dividers", () => {
    const r = render(<SettingsSection header="H"><SettingsRow label="a" /><SettingsRow label="b" /></SettingsSection>)
    expect(r.container.querySelector(".vks-soft-rows")?.children.length).toBe(2)
    expect(r.container.querySelector(".divide-y")).toBeNull()
  })
  it("useFieldCheck: quiet while typing, shows after blur, clears live; checkFields shows all", () => {
    const { result, rerender } = renderHook(({ v }) => useFieldCheck(v, (x: string) => (x.length < 3 ? "short" : undefined)), { initialProps: { v: "a" } })
    expect(result.current.error).toBeUndefined()            // typing: no red
    act(() => result.current.onBlur())
    expect(result.current.error).toBe("short")              // left the field
    rerender({ v: "abc" }); expect(result.current.error).toBeUndefined() // fixed: clears at once
    rerender({ v: "ab" }); expect(result.current.error).toBe("short")    // live after the first show
    act(() => result.current.reset()); expect(result.current.error).toBeUndefined()
    let ok = true; act(() => { ok = checkFields(result.current) }); expect(ok).toBe(false); expect(result.current.error).toBe("short")
  })
  it("Field links its label to the control without htmlFor, and keeps a control's own id", () => {
    const r = render(<div><Field label="ເບີໂທ"><Input /></Field><Field label="ຊື່" error="ໃສ່ຊື່"><Input id="own" /></Field></div>)
    expect(r.getByLabelText("ເບີໂທ").tagName).toBe("INPUT")
    const own = r.getByLabelText("ຊື່"); expect(own.id).toBe("own"); expect(own.getAttribute("aria-describedby")).toBeTruthy()
  })
})

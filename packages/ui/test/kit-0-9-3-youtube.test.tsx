// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react"
import * as React from "react"
import { Button, Fab, iconSides, AvatarGroup, DataTable, Empty, Insight, SearchBox, ShiftRecap, SlideConfirm, SweepBorder, morphName, toast, useCardMorph, useChanged } from "../src"
import { diffChanged, progressShare, slideConfirmed, slideRatio } from "../src/lib/kit093"
import { recedeOpen } from "../src/lib/recede"

afterEach(() => { cleanup(); vi.useRealTimers() })
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia

describe("0.9.3 YouTube ideas: pure helpers", () => {
  it("slideRatio clamps to 0..1 and survives a zero-width track", () => {
    expect(slideRatio(50, 200)).toBe(0.25)
    expect(slideRatio(-10, 200)).toBe(0)
    expect(slideRatio(500, 200)).toBe(1)
    expect(slideRatio(10, 0)).toBe(0)
    expect(slideRatio(Number.NaN, 200)).toBe(0)
  })
  it("slideConfirmed only near the end", () => {
    expect(slideConfirmed(0.5)).toBe(false)
    expect(slideConfirmed(0.91)).toBe(false)
    expect(slideConfirmed(0.92)).toBe(true)
    expect(slideConfirmed(1)).toBe(true)
  })
  it("diffChanged marks nothing on the first load, then changed and new rows", () => {
    const k = (r: { id: string; v: number }) => r.id, sig = (r: { id: string; v: number }) => String(r.v)
    const a = diffChanged(null, [{ id: "a", v: 1 }, { id: "b", v: 2 }], k, sig)
    expect(a.changed).toEqual([])
    const b = diffChanged(a.next, [{ id: "a", v: 1 }, { id: "b", v: 3 }, { id: "c", v: 1 }], k, sig)
    expect(b.changed).toEqual(["b", "c"])
  })
  it("progressShare gives a clamped share and text, or null while the total is unknown", () => {
    expect(progressShare(3, 8)).toEqual({ ratio: 0.375, text: "3 / 8" })
    expect(progressShare(12, 8)).toEqual({ ratio: 1, text: "8 / 8" })
    expect(progressShare(2)).toEqual({ ratio: null, text: null })
    expect(progressShare(2, 0)).toEqual({ ratio: null, text: null })
  })
  it("morphName makes a safe view-transition-name", () => {
    expect(morphName("site 12/a")).toBe("vks-m-site_12_a")
    expect(morphName(7)).toBe("vks-m-7")
  })
})

describe("0.9.3 YouTube ideas: components", () => {
  it("SlideConfirm: keyboard needs two presses; a single press only arms it", async () => {
    const on = vi.fn()
    render(<SlideConfirm label="ເລື່ອນເພື່ອສົ່ງ SOS" doneLabel="ສົ່ງແລ້ວ" onConfirm={on} />)
    const knob = screen.getByRole("button", { name: "ເລື່ອນເພື່ອສົ່ງ SOS" })
    fireEvent.click(knob, { detail: 0 })
    expect(on).not.toHaveBeenCalled()
    expect(screen.getByRole("button").getAttribute("aria-label")).toContain("ກົດອີກຄັ້ງ")
    await act(async () => { fireEvent.click(screen.getByRole("button"), { detail: 0 }) })
    expect(on).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("status").textContent).toBe("ສົ່ງແລ້ວ")
  })
  it("SlideConfirm: a mouse click (detail 1) never confirms", () => {
    const on = vi.fn()
    render(<SlideConfirm label="x" onConfirm={on} />)
    fireEvent.click(screen.getByRole("button"), { detail: 1 })
    fireEvent.click(screen.getByRole("button"), { detail: 1 })
    expect(on).not.toHaveBeenCalled()
  })
  it("SlideConfirm springs back when onConfirm throws", async () => {
    render(<SlideConfirm label="x" onConfirm={() => Promise.reject(new Error("no"))} />)
    fireEvent.click(screen.getByRole("button"), { detail: 0 })
    await act(async () => { fireEvent.click(screen.getByRole("button"), { detail: 0 }) })
    expect(document.querySelector(".vks-slide")?.getAttribute("data-state")).toBe("idle")
  })
  it("useChanged: flash after a change, unseen until seen(), nothing on first load", () => {
    vi.useFakeTimers()
    type R = { id: string; v: number }
    const { result, rerender } = renderHook(({ rows }: { rows: R[] }) => useChanged(rows, (r) => r.id, (r) => String(r.v)), { initialProps: { rows: [{ id: "a", v: 1 }, { id: "b", v: 1 }] } })
    expect(result.current.flash.size).toBe(0)
    rerender({ rows: [{ id: "a", v: 2 }, { id: "b", v: 1 }] })
    expect([...result.current.flash]).toEqual(["a"])
    expect(result.current.unseen.has("a")).toBe(true)
    act(() => { vi.advanceTimersByTime(1700) })
    expect(result.current.flash.size).toBe(0)
    expect(result.current.unseen.has("a")).toBe(true)
    act(() => result.current.seen("a"))
    expect(result.current.unseen.size).toBe(0)
  })
  it("DataTable: rowMuted and changed mark rows", () => {
    const rows = [{ id: "1", n: "ສົມຊາຍ", left: false }, { id: "2", n: "ບຸນມີ", left: true }]
    const { container } = render(<DataTable mode="table" rows={rows} rowKey={(r) => r.id} columns={[{ key: "n", header: "ຊື່", cell: (r) => r.n }]} rowMuted={(r) => r.left} changed={new Set(["1"])} />)
    const trs = container.querySelectorAll("tbody tr")
    expect(trs[0].hasAttribute("data-changed")).toBe(true)
    expect(trs[0].hasAttribute("data-muted")).toBe(false)
    expect(trs[1].hasAttribute("data-muted")).toBe(true)
  })
  it("Empty tone=done is a status with the done look", () => {
    render(<Empty tone="done" title="ກວດຄົບແລ້ວ" />)
    const s = screen.getByRole("status")
    expect(s.getAttribute("data-tone")).toBe("done")
    expect(s.className).not.toContain("border-dashed")
  })
  it("AvatarGroup tags: each avatar is a button with its name; tap opens the tag", () => {
    render(<AvatarGroup tags people={[{ name: "ສົມຊາຍ", sub: "ປະຕູໜ້າ" }, { name: "ນ້ອຍ" }]} />)
    const b = screen.getByRole("button", { name: "ສົມຊາຍ · ປະຕູໜ້າ" })
    fireEvent.click(b)
    expect(b.hasAttribute("data-open")).toBe(true)
    fireEvent.click(b)
    expect(b.hasAttribute("data-open")).toBe(false)
  })
  it("SearchBox collapsed: magnifier → field → Esc back", () => {
    const open = vi.fn()
    function T() { const [q, setQ] = React.useState(""); return <SearchBox collapsed value={q} onChange={setQ} onOpenChange={open} /> }
    render(<T />)
    expect(screen.queryByRole("searchbox")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "ຄົ້ນຫາ" }))
    expect(open).toHaveBeenLastCalledWith(true)
    const input = screen.getByRole("searchbox")
    fireEvent.change(input, { target: { value: "ab" } })
    fireEvent.keyDown(input, { key: "Escape" })
    expect(open).toHaveBeenLastCalledWith(false)
    expect(screen.queryByRole("searchbox")).toBeNull()
  })
  it("ShiftRecap: ring label and at most 3 facts", () => {
    render(<ShiftRecap title="ກະສຳເລັດ" done={12} total={12} facts={["a", "b", "c", "d"]} streak="14 ມື້ຕິດ" />)
    expect(screen.getByRole("img", { name: "12 / 12" })).toBeTruthy()
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
  })
  it("Insight renders its action only with onAction; SweepBorder sets turns", () => {
    const go = vi.fn()
    render(<><Insight action="ເບິ່ງ" onAction={go}>x</Insight><Insight action="ບໍ່ມີ">y</Insight><SweepBorder turns={Infinity}>z</SweepBorder></>)
    fireEvent.click(screen.getByRole("button", { name: /ເບິ່ງ/ }))
    expect(go).toHaveBeenCalled()
    expect(screen.queryByRole("button", { name: /ບໍ່ມີ/ })).toBeNull()
    expect(document.querySelector(".vks-sweep-border")?.hasAttribute("data-forever")).toBe(true)
  })
  it("useCardMorph without View Transitions just runs the change", () => {
    const go = vi.fn()
    const { result } = renderHook(() => useCardMorph())
    result.current(go)
    expect(go).toHaveBeenCalledTimes(1)
  })
  it("toast.progress returns the id while running", () => {
    expect(toast.progress("ສົ່ງຮູບ", { id: "p1", done: 1, total: 4 })).toBe("p1")
    expect(toast.progress("ສົ່ງຮູບ", { id: "p1", done: 4, total: 4 })).toBe("p1")
  })
})

describe("0.9.3 sheet recede", () => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  it("freezes #root at its scroll position, steps it back, and restores it after close", () => {
    vi.useFakeTimers()
    const root = document.createElement("div"); root.id = "root"; root.style.color = "red"; document.body.appendChild(root)
    const close = recedeOpen()
    expect(document.documentElement.hasAttribute("data-sheet-recede")).toBe(true)
    expect(root.style.position).toBe("fixed")
    expect(root.getAttribute("data-recede")).toBe("in")
    close()
    expect(root.getAttribute("data-recede")).toBe("out")
    act(() => { vi.advanceTimersByTime(300) })
    expect(root.hasAttribute("data-recede")).toBe(false)
    expect(root.style.position).toBe("")
    expect(root.style.color).toBe("red")
    expect(document.documentElement.hasAttribute("data-sheet-recede")).toBe(false)
    root.remove()
  })
  it("nested opens share one recede", () => {
    vi.useFakeTimers()
    const root = document.createElement("div"); root.id = "root"; document.body.appendChild(root)
    const a = recedeOpen(), b = recedeOpen()
    b()
    act(() => { vi.advanceTimersByTime(300) })
    expect(document.documentElement.hasAttribute("data-sheet-recede")).toBe(true)
    a()
    act(() => { vi.advanceTimersByTime(300) })
    expect(document.documentElement.hasAttribute("data-sheet-recede")).toBe(false)
    root.remove()
  })
})

describe("0.9.3 optical alignment", () => {
  const I = () => <svg data-i="" />
  it("iconSides: icon next to a label marks that side; icon-only and text-only mark none", () => {
    expect(iconSides(<><I />ບັນທຶກ</>)).toEqual({ start: false, end: false }) // a fragment is one child
    expect(iconSides([<I key="a" />, "ບັນທຶກ"])).toEqual({ start: true, end: false })
    expect(iconSides(["ຕໍ່ໄປ", <I key="b" />])).toEqual({ start: false, end: true })
    expect(iconSides([<I key="a" />, <span key="s">x</span>])).toEqual({ start: true, end: false })
    expect(iconSides(<I />)).toEqual({ start: false, end: false })
    expect(iconSides("text")).toEqual({ start: false, end: false })
  })
  it("Button marks its icon side, but not with its own padding class or size=icon", () => {
    render(<><Button><I />ບັນທຶກ</Button><Button>ຕໍ່ໄປ<I /></Button><Button className="px-6"><I />x</Button><Button size="icon" aria-label="i"><I /></Button></>)
    const [a, b, c, d] = screen.getAllByRole("button")
    expect(a.hasAttribute("data-icon-start")).toBe(true)
    expect(a.hasAttribute("data-icon-end")).toBe(false)
    expect(b.hasAttribute("data-icon-end")).toBe(true)
    expect(c.hasAttribute("data-icon-start")).toBe(false)
    expect(d.hasAttribute("data-icon-start")).toBe(false)
    expect(a.className).toContain("data-[icon-start]:pl-4")
  })
  it("optical goes on Button and Fab as data-optical", () => {
    render(<><Button size="icon" aria-label="p" optical="play"><I /></Button><Fab label="s" optical="send" /></>)
    expect(screen.getByRole("button", { name: "p" }).getAttribute("data-optical")).toBe("play")
    expect(screen.getByRole("button", { name: "s" }).getAttribute("data-optical")).toBe("send")
  })
})

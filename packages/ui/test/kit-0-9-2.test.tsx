// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import * as React from "react"
import { CardStack, Fab, IconSwap, NumberTicker, Reveal, SearchBox, ShimmerText, SwapText, digitKeys } from "../src"

afterEach(cleanup)
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia

describe("0.9.2 digitKeys", () => {
  it("keeps unchanged digits (aligned from the right) and bumps changed ones", () => {
    const gen: number[] = []
    const a = digitKeys("", "1,284", gen)
    expect(a.map((c) => c.changed)).toEqual([true, true, true, true, true])
    const b = digitKeys("1,284", "1,290", gen)
    expect(b.map((c) => c.ch).join("")).toBe("1,290")
    expect(b.map((c) => c.changed)).toEqual([false, false, false, true, true])
    // unchanged cells keep their key, changed cells get a new one
    expect(b[0].key).toBe(a[0].key); expect(b[4].key).not.toBe(a[4].key)
  })
  it("a longer number marks the new leading digits as changed", () => {
    const gen: number[] = []
    digitKeys("", "999", gen)
    expect(digitKeys("999", "1,000", gen).map((c) => c.changed)).toEqual([true, true, true, true, true])
  })
})

describe("0.9.2 parts render", () => {
  it("NumberTicker pop renders the value with an accessible label and animates only changed digits", () => {
    const r = render(<NumberTicker mode="pop" value={1284} />)
    expect(r.container.textContent).toBe("1,284")
    expect(r.container.querySelectorAll(".vks-digit").length).toBe(0)   // first paint: still
    r.rerender(<NumberTicker mode="pop" value={1290} />)
    expect(r.container.querySelector("[aria-label]")?.getAttribute("aria-label")).toBe("1,290")
    expect(r.container.querySelectorAll(".vks-digit").length).toBe(2)
  })
  it("SwapText / IconSwap / ShimmerText / Reveal use their classes", () => {
    const r = render(<div><SwapText>ບັນທຶກ</SwapText><IconSwap state>x</IconSwap><ShimmerText>ກຳລັງ sync…</ShimmerText><ShimmerText active={false}>off</ShimmerText><Reveal as="ul"><li>a</li></Reveal></div>)
    expect(r.container.querySelector(".vks-swap-in")?.textContent).toBe("ບັນທຶກ")
    expect(r.container.querySelector(".vks-icon-swap")).toBeTruthy()
    expect(r.container.querySelectorAll(".vks-shimmer-text").length).toBe(1)
    expect(r.container.querySelector("ul.vks-reveal li")?.textContent).toBe("a")
  })
  it("SearchBox clear empties the field at once and leaves a dissolving copy", () => {
    const onChange = vi.fn()
    const Box = () => { const [q, setQ] = React.useState("ສົມຊາຍ"); return <SearchBox value={q} onChange={(v) => { onChange(v); setQ(v) }} /> }
    const r = render(<Box />)
    fireEvent.click(r.getByLabelText("clear"))
    expect(onChange).toHaveBeenLastCalledWith("")
    expect((r.container.querySelector("input") as HTMLInputElement).value).toBe("")
    expect(r.container.querySelector(".vks-dissolve")?.textContent).toBe("ສົມຊາຍ")
  })
  it("CardStack toggles open on tap and Escape closes it", () => {
    const r = render(<CardStack label="3 alerts"><div>a</div><div>b</div><div>c</div></CardStack>)
    const g = r.getByRole("group", { name: "3 alerts" })
    expect(g.hasAttribute("data-open")).toBe(false)
    fireEvent.click(g); expect(g.hasAttribute("data-open")).toBe(true)
    fireEvent.keyDown(g, { key: "Escape" }); expect(g.hasAttribute("data-open")).toBe(false)
  })
  it("Fab with actions opens, runs an action and closes", () => {
    const scan = vi.fn()
    const r = render(<Fab label="menu" actions={[{ label: "ສະແກນ", icon: <span />, onClick: scan }, { label: "ລາຍງານ", icon: <span />, onClick: () => {} }]} />)
    const main = r.getByRole("button", { name: "menu" })
    expect(main.getAttribute("aria-expanded")).toBe("false")
    act(() => { fireEvent.click(main) })
    expect(main.getAttribute("aria-expanded")).toBe("true")
    act(() => { fireEvent.click(r.getByRole("button", { name: "ສະແກນ" })) })
    expect(scan).toHaveBeenCalledOnce()
    expect(main.getAttribute("aria-expanded")).toBe("false")
  })
  it("Fab without actions keeps the old single button", () => {
    const go = vi.fn()
    const r = render(<Fab label="ສະແກນ" onClick={go} />)
    fireEvent.click(r.getByRole("button", { name: "ສະແກນ" }))
    expect(go).toHaveBeenCalledOnce()
  })
})

describe("0.9.2 audit fixes", () => {
  it("Button loading keeps the label in place (hidden) and overlays the spinner; inline puts it beside", async () => {
    const { Button } = await import("../src")
    const r = render(<div><Button loading>ບັນທຶກ</Button><Button loading spinner="inline">ກຳລັງ…</Button></div>)
    const [a, b] = r.getAllByRole("button")
    expect(a.querySelector(".invisible")?.textContent).toBe("ບັນທຶກ")
    expect(a.querySelector(".vks-spin")?.getAttribute("class")).toContain("absolute")
    expect(b.querySelector(".invisible")).toBeNull()
    expect(b.textContent).toBe("ກຳລັງ…")
  })
  it("useScrollRestore restores again after the key changes", async () => {
    const { useScrollRestore } = await import("../src")
    const calls: number[] = []
    const orig = window.scrollTo; window.scrollTo = ((o: ScrollToOptions) => { calls.push(Number(o.top)) }) as typeof window.scrollTo
    const C = ({ k }: { k: string }) => { useScrollRestore(k, true); return null }
    const r = render(<C k="a" />)
    Object.defineProperty(window, "scrollY", { value: 300, configurable: true }); fireEvent.scroll(window)
    await new Promise((res) => requestAnimationFrame(() => res(null)))
    r.rerender(<C k="b" />); r.rerender(<C k="a" />)
    expect(calls).toContain(300)
    window.scrollTo = orig
  })
  it("Drawer has one close control (SheetContent hideClose)", async () => {
    const { Drawer } = await import("../src")
    const r = render(<Drawer open onClose={() => {}} title="ລາຍລະອຽດ">x</Drawer>)
    expect(r.getAllByRole("button").length).toBe(1)
  })
})

describe("0.9.2 polish", () => {
  it("DataTable align='right' right-aligns header and cells with tabular figures; empty state takes hint + action", async () => {
    const { DataTable } = await import("../src")
    const cols = [{ key: "n", header: "ຊື່", cell: (r: { id: string; kip: number }) => r.id }, { key: "k", header: "ກີບ", cell: (r: { id: string; kip: number }) => String(r.kip), align: "right" as const }]
    const r = render(<DataTable mode="table" columns={cols} rows={[{ id: "a", kip: 950000 }]} rowKey={(x) => x.id} />)
    expect(r.getByText("ກີບ").closest("th")?.className).toContain("text-right")
    expect(r.getByText("950000").closest("td")?.className).toContain("tabular-nums")
    cleanup()
    const e = render(<DataTable columns={cols} rows={[]} rowKey={(x) => x.id} emptyTitle="ຍັງບໍ່ມີ" emptyHint="ເພີ່ມຄົນທຳອິດ" emptyAction={<button>+ ເພີ່ມ</button>} />)
    expect(e.getByText("ເພີ່ມຄົນທຳອິດ")).toBeTruthy(); expect(e.getByRole("button", { name: "+ ເພີ່ມ" })).toBeTruthy()
  })
  it("SearchBox has an accessible name that is not the placeholder", () => {
    const r = render(<SearchBox value="" onChange={() => {}} label="ຄົ້ນຫາຍາມ" />)
    expect(r.getByRole("searchbox", { name: "ຄົ້ນຫາຍາມ" })).toBeTruthy()
  })
})

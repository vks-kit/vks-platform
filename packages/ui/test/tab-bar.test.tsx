// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import * as React from "react"
import { AppShell, TabBar, type NavItem, type TabBarProps } from "../src"
import { moreFace, nextFold, splitTabs, tabBarSize, type Fold } from "../src/lib/tab-bar"

afterEach(() => { cleanup(); vi.useRealTimers(); scrollTo(0) })
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
if (!globalThis.ResizeObserver) globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver
function scrollTo(y: number) { Object.defineProperty(window, "scrollY", { value: y, configurable: true }) }
const frame = () => act(async () => { await new Promise((r) => requestAnimationFrame(() => r(null))) })
async function scroll(y: number) { scrollTo(y); fireEvent.scroll(window); await frame() }

const nav = (n: number): NavItem[] => ["home", "tasks", "staff", "roster", "sites", "alerts"].slice(0, n).map((id) => ({ id, label: "L-" + id, icon: <i /> }))
function Bar({ start = "home", ...p }: Partial<TabBarProps> & { start?: string }) {
  const [a, setA] = React.useState(start)
  return <TabBar items={nav(4)} active={a} onNavigate={setA} {...p} />
}
const root = () => document.querySelector<HTMLElement>(".vks-fbar")!
const tabs = () => [...document.querySelectorAll<HTMLElement>(".vks-fbar-tab")]

describe("TabBar helpers", () => {
  const run = (ys: number[], room = 2000, s: Fold = { y: 0, run: 0, folded: false }) => ys.reduce((f, y) => nextFold(f, y, room), s)
  it("folds only after 24 px down and past the top, and opens after 24 px up", () => {
    expect(run([20, 40]).folded).toBe(false)
    expect(run([40, 80]).folded).toBe(true)
    expect(run([200, 190]).folded).toBe(true)
    expect(run([200, 190, 170]).folded).toBe(false)
  })
  it("small back-and-forth moves never flip it", () => {
    const f = run([200]); expect(f.folded).toBe(true)
    expect(run([190, 200, 185, 200, 180], 2000, f).folded).toBe(true)
  })
  it("ignores the rubber band at both ends and stays open on short pages and at the top", () => {
    expect(run([2000, 2060, 2000], 2000).folded).toBe(true)
    expect(run([-60, 0]).folded).toBe(false)
    expect(run([100], 120).folded).toBe(false)
    expect(run([300, 5]).folded).toBe(false)
  })
  it("splitTabs keeps all up to four, else three + More; three beside search; keep wins", () => {
    expect(splitTabs(nav(4)).rest).toHaveLength(0)
    expect(splitTabs(nav(5)).shown.map((i) => i.id)).toEqual(["home", "tasks", "staff"])
    expect(splitTabs(nav(4), undefined, true).shown).toHaveLength(2)
    expect(splitTabs(nav(6), 4).rest).toHaveLength(2)
    expect(splitTabs(nav(3), 9).rest).toHaveLength(0)
  })
  it("moreFace adds up the counts, and leaves a dot for what is still waiting", () => {
    const rest = [{ id: "a", badge: 2 }, { id: "b" }, { id: "c", badge: 1 }]
    expect(moreFace(rest, "home")).toEqual({ item: null, badge: 3, dot: false })
    expect(moreFace(rest, "b")).toEqual({ item: rest[1], badge: 0, dot: true })
    expect(moreFace(rest, "a")).toEqual({ item: rest[0], badge: 2, dot: false })
  })
  it("tabBarSize makes room for what is on screen", () => {
    expect(tabBarSize({ slots: 4 })).toEqual({ bar: 72, room: 108 })
    expect(tabBarSize({ slots: 3, search: true }).bar).toBe(62)
    expect(tabBarSize({ slots: 4, live: true }).room).toBe(170)
    expect(tabBarSize({ slots: 0, live: true }).room).toBe(98)
  })
})

describe("TabBar", () => {
  it("marks the page, navigates, and tells the page how much room it needs", () => {
    const { unmount } = render(<Bar />)
    expect(tabs().map((t) => t.getAttribute("aria-current"))).toEqual(["page", null, null, null])
    fireEvent.click(screen.getByText("L-staff"))
    expect(tabs()[2].getAttribute("aria-current")).toBe("page")
    expect(document.documentElement.style.getPropertyValue("--tab-bar-room")).toBe("108px")
    unmount()
    expect(document.documentElement.style.getPropertyValue("--tab-bar-room")).toBe("")
  })
  it("More: opens, shows the rest, and the picked page takes the last place", () => {
    render(<Bar items={nav(6)} />)
    const more = tabs()[3]
    expect(more.getAttribute("aria-expanded")).toBe("false")
    fireEvent.click(more)
    const panel = document.getElementById(more.getAttribute("aria-controls")!)!
    expect(panel.hasAttribute("inert")).toBe(false)
    fireEvent.click(within(panel).getByText("L-alerts"))
    expect(panel.hasAttribute("inert")).toBe(true)
    expect(more.getAttribute("aria-current")).toBe("page")
    expect(more.getAttribute("aria-label")).toContain("L-alerts")
    expect(document.activeElement).toBe(more)
  })
  it("a tap outside and Escape close it; Escape gives the focus back", () => {
    render(<Bar items={nav(6)} />)
    const more = tabs()[3]
    fireEvent.click(more); fireEvent.click(document.querySelector(".vks-fbar-shut")!)
    expect(more.getAttribute("aria-expanded")).toBe("false")
    fireEvent.click(more); fireEvent.keyDown(more, { key: "Escape" })
    expect(more.getAttribute("aria-expanded")).toBe("false")
    expect(document.activeElement).toBe(more)
  })
  it("search: focuses the field in the same tap, closing clears it and gives the focus back", () => {
    const seen: string[] = []
    function S() { const [q, setQ] = React.useState(""); return <Bar items={nav(3)} search={{ placeholder: "find it", value: q, onChange: (v) => { seen.push(v); setQ(v) }, results: <p>hits for {q}</p> }} /> }
    render(<S />)
    const open = document.querySelector<HTMLElement>(".vks-fbar-find")!, field = document.querySelector<HTMLInputElement>(".vks-fbar-field input")!
    expect(screen.queryByText(/hits for/)).toBeNull()
    fireEvent.click(open)
    expect(document.activeElement).toBe(field)
    fireEvent.change(field, { target: { value: "ab" } })
    expect(screen.getByText("hits for ab")).toBeTruthy()
    fireEvent.keyDown(field, { key: "Escape" })
    expect(seen).toEqual(["ab", ""])
    expect(root().hasAttribute("data-find")).toBe(false)
    expect(document.activeElement).toBe(open)
  })
  it("action: one action runs at once; several open first, closed ones cannot be reached", () => {
    const one = vi.fn(), a = vi.fn()
    const { rerender } = render(<Bar action={{ label: "Add", onClick: one }} />)
    fireEvent.click(screen.getByRole("button", { name: "Add" })); expect(one).toHaveBeenCalledTimes(1)
    rerender(<Bar action={{ label: "Add", actions: [{ label: "Scan", icon: <i />, onClick: a }, { label: "Call", icon: <i />, onClick: () => {} }] }} />)
    const menu = document.querySelector(".vks-fbar-act .vks-fbar-menu")!
    expect(menu.hasAttribute("inert")).toBe(true)
    fireEvent.click(screen.getByRole("button", { name: "Add" }))
    expect(menu.hasAttribute("inert")).toBe(false)
    fireEvent.click(screen.getByText("Scan"))
    expect(a).toHaveBeenCalledTimes(1)
    expect(menu.hasAttribute("inert")).toBe(true)
  })
  it("live: shows while it runs, leaves (and cannot be tapped) when it stops", () => {
    vi.useFakeTimers()
    const stop = vi.fn(), open = vi.fn()
    const { rerender } = render(<Bar live={{ title: "12:04", note: "Gate", action: { label: "Scan", onClick: stop }, onOpen: open }} />)
    fireEvent.click(screen.getByText("Scan")); fireEvent.click(screen.getByText("12:04"))
    expect(stop).toHaveBeenCalledTimes(1); expect(open).toHaveBeenCalledTimes(1)
    rerender(<Bar live={null} />)
    expect(document.querySelector(".vks-fbar-live")!.hasAttribute("inert")).toBe(true)
    act(() => { vi.advanceTimersByTime(400) })
    expect(document.querySelector(".vks-fbar-live")).toBeNull()
  })
  it("shrink: folds on the way down, the first tap on the circle only opens it, a new page starts open", async () => {
    Object.defineProperty(document.documentElement, "scrollHeight", { value: 4000, configurable: true })
    const go = vi.fn()
    const { rerender } = render(<TabBar items={nav(4)} active="home" onNavigate={go} shrink />)
    await scroll(40); await scroll(120)
    expect(root().hasAttribute("data-fold")).toBe(true)
    const mini = document.querySelector<HTMLElement>(".vks-fbar-mini")!
    expect(mini.hasAttribute("inert")).toBe(false)
    fireEvent.click(mini)
    expect(root().hasAttribute("data-fold")).toBe(false)
    expect(go).not.toHaveBeenCalled()
    await scroll(200)
    expect(root().hasAttribute("data-fold")).toBe(true)
    rerender(<TabBar items={nav(4)} active="tasks" onNavigate={go} shrink />)
    expect(root().hasAttribute("data-fold")).toBe(false)
  })
  it("does not fold while something is open, or without shrink", async () => {
    Object.defineProperty(document.documentElement, "scrollHeight", { value: 4000, configurable: true })
    const { unmount } = render(<Bar items={nav(6)} shrink />)
    fireEvent.click(tabs()[3])
    await scroll(120); await scroll(300)
    expect(root().hasAttribute("data-fold")).toBe(false)
    unmount(); scrollTo(0)
    render(<Bar />)
    await scroll(120); await scroll(300)
    expect(root().hasAttribute("data-fold")).toBe(false)
  })
})

describe("AppShell tabBar", () => {
  it("is off by default: apps on BottomNav keep their bar and their spacing", () => {
    const { container } = render(<AppShell items={nav(4)} active="home" onNavigate={() => {}}>x</AppShell>)
    expect(root()).toBeNull()
    expect(container.querySelector("nav.md\\:hidden, .vks-bottom-nav, [class*='bottom-0'][class*='md:hidden']")).toBeTruthy()
    expect(container.querySelector("main")!.className).not.toContain("tab-bar-room")
  })
  it("tabBar swaps the bottom nav for the floating bar, on phones only", () => {
    const { container } = render(<AppShell items={nav(6)} active="home" onNavigate={() => {}} tabBar={{ shrink: true }}>x</AppShell>)
    expect(root().className).toContain("md:hidden")
    expect(tabs()).toHaveLength(4)
    expect(container.querySelector("main")!.className).toContain("tab-bar-room")
  })
})

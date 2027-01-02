// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"
import { initInterruptible, ProgressButton, SweepReveal } from "../src"
import { easeAt, spanBack, timeBack } from "../src/lib/interruptible"

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks() })

describe("interruptible: the sums", () => {
  it("easeAt follows the curve, and treats unknown easings as linear", () => {
    expect(easeAt("linear", 0.3)).toBeCloseTo(0.3)
    expect(easeAt(undefined, 0.3)).toBeCloseTo(0.3)
    expect(easeAt("cubic-bezier(0, 0, 1, 1)", 0.4)).toBeCloseTo(0.4, 3)
    expect(easeAt("ease-in-out", 0.5)).toBeCloseTo(0.5, 3)
    expect(easeAt("cubic-bezier(0.32, 0.72, 0, 1)", 0.3)).toBeGreaterThan(0.6)
    expect(easeAt("cubic-bezier(0.34, 1.4, 0.64, 1)", 0.8)).toBeLessThanOrEqual(1)
    expect([easeAt("ease", -1), easeAt("ease", 2)]).toEqual([0, 1])
  })
  it("the way back is as long as the way already travelled, also after a second turn", () => {
    expect(spanBack(1, 0.25)).toBeCloseTo(0.25)      // opened a quarter, closes a quarter
    expect(spanBack(0.25, 0.5)).toBeCloseTo(0.875)   // half of that closed = 12.5 % open, so 87.5 % to go
    expect(spanBack(0.25, 1)).toBe(1)
  })
  it("shorter way, shorter time, with a floor", () => {
    expect(timeBack(320, 1)).toBe(320)
    expect(timeBack(320, 0.5)).toBe(160)
    expect(timeBack(320, 0.05)).toBe(128)
  })
})

describe("initInterruptible on an element", () => {
  /** jsdom has no Web Animations, so a tiny stand-in plays the browser: one CSS animation per element, picked by data-state. */
  const setup = () => {
    let t = 0
    const calls = { frames: [] as Keyframe[][], timing: [] as unknown[], probeAt: [] as number[] }
    const css: Record<string, { name: string; duration: number; frames: Keyframe[] }> = {
      open: { name: "vks-up-in", duration: 400, frames: [{ offset: 0, easing: "linear", transform: "translate3d(0,100%,0)" }, { offset: 1, easing: "linear", transform: "none" }] },
      closed: { name: "vks-up-out", duration: 300, frames: [{ offset: 0, easing: "linear", transform: "none" }, { offset: 1, easing: "linear", transform: "translate3d(0,100%,0)" }] },
    }
    const proto = Element.prototype as unknown as Record<string, unknown>
    const before = { getAnimations: proto.getAnimations, animate: proto.animate }
    proto.getAnimations = function (this: Element) {
      const c = css[this.getAttribute("data-state") ?? ""]
      return c ? [{ animationName: c.name, effect: { getComputedTiming: () => ({ duration: c.duration }), getKeyframes: () => c.frames, setKeyframes: (f: Keyframe[]) => calls.frames.push(f), updateTiming: (x: unknown) => calls.timing.push(x) } }] : []
    }
    proto.animate = () => ({ pause() {}, cancel() {}, set currentTime(v: number) { calls.probeAt.push(v) } })
    Object.defineProperty(document, "timeline", { configurable: true, value: { get currentTime() { return t } } })
    const el = document.createElement("div"); el.setAttribute("data-state", "open"); document.body.append(el)
    const fire = (type: string, name: string) => { const e = new Event(type, { bubbles: true }); Object.assign(e, { animationName: name, elapsedTime: 0 }); el.dispatchEvent(e) }
    const stop = initInterruptible()
    return { el, calls, fire, at: (ms: number) => { t = ms }, end: () => { stop(); el.remove(); Object.assign(proto, before) } }
  }
  const tick = () => new Promise((r) => setTimeout(r, 0))

  it("closing half-way starts the exit from there, for half the time; reopening turns round again", async () => {
    const s = setup()
    s.fire("animationstart", "vks-up-in"); s.at(200)
    s.el.setAttribute("data-state", "closed"); await tick()
    expect(s.calls.probeAt).toEqual([200])
    expect(s.calls.frames[0]).toHaveLength(2)
    expect(s.calls.frames[0][0]).toHaveProperty("transform")
    expect(s.calls.frames[0][1]).toMatchObject({ offset: 1, transform: "translate3d(0,100%,0)" })
    expect(s.calls.timing).toEqual([{ duration: 150 }])
    s.at(275); s.el.setAttribute("data-state", "open"); await tick()   // half of the way back: 25 % open, 75 % to go
    expect(s.calls.timing[1]).toEqual({ duration: 300 })
    s.end()
  })
  it("leaves a close alone when the opening had finished, and does nothing once turned off", async () => {
    const s = setup()
    s.fire("animationstart", "vks-up-in"); s.at(400); s.fire("animationend", "vks-up-in"); s.at(900)
    s.el.setAttribute("data-state", "closed"); await tick()
    expect(s.calls.frames).toHaveLength(0)
    s.end()
    const again = setup(); again.end()
    again.el.setAttribute("data-state", "closed"); await tick()
    expect(again.calls.frames).toHaveLength(0)
  })
  it("is safe where the browser has no Web Animations", () => { expect(() => initInterruptible()()).not.toThrow() })
})

describe("ProgressButton", () => {
  it("fills with the real progress, blocks a second tap and says how far it is", () => {
    const tap = vi.fn()
    const { container, rerender } = render(<ProgressButton onClick={tap}>Send</ProgressButton>)
    fireEvent.click(screen.getByRole("button")); expect(tap).toHaveBeenCalledTimes(1)
    rerender(<ProgressButton onClick={tap} state="busy" progress={42.4}>Send</ProgressButton>)
    fireEvent.click(screen.getByRole("button")); expect(tap).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("42")
    expect(container.querySelector<HTMLElement>(".vks-pbtn-fill")!.style.transform).toBe("scaleX(0.42)")
    rerender(<ProgressButton state="busy" progress={140}>Send</ProgressButton>)
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100")
  })
  it("never draws a bar it has no number for", () => {
    render(<ProgressButton state="busy">Send</ProgressButton>)
    expect(screen.queryByRole("progressbar")).toBeNull()
    expect(screen.getByRole("button").getAttribute("aria-busy")).toBe("true")
  })
  it("announces done and failed, and a tap after a failure tries again", () => {
    const tap = vi.fn(), retry = vi.fn()
    const { rerender } = render(<ProgressButton onClick={tap} onRetry={retry} state="error" errorLabel="Again">Send</ProgressButton>)
    expect(screen.getByRole("status").textContent).toBe("Again")
    fireEvent.click(screen.getByRole("button")); expect(retry).toHaveBeenCalledTimes(1); expect(tap).not.toHaveBeenCalled()
    rerender(<ProgressButton state="done" doneLabel="Sent">Send</ProgressButton>)
    expect(screen.getByRole("status").textContent).toBe("Sent")
  })
  it("keeps all four labels in the button, so the width is always the widest one", () => {
    const { container } = render(<ProgressButton>Send</ProgressButton>)
    expect(container.querySelectorAll(".vks-pbtn-face")).toHaveLength(4)
    expect(container.querySelectorAll(".vks-pbtn-face[data-on]")).toHaveLength(1)
  })
})

describe("SweepReveal", () => {
  const box = (c: HTMLElement) => c.querySelector<HTMLElement>(".vks-sr")!
  it("skeleton, one sweep, then only the content; a refresh does not sweep", () => {
    const body = vi.fn(() => <p>data</p>)
    const { container, rerender } = render(<SweepReveal loading skeleton={<i>bones</i>}>{body}</SweepReveal>)
    expect(body).not.toHaveBeenCalled(); expect(box(container).getAttribute("aria-busy")).toBe("true")
    rerender(<SweepReveal loading={false} skeleton={<i>bones</i>}>{body}</SweepReveal>)
    expect(box(container).dataset.phase).toBe("sweep"); expect(screen.getByText("data")).toBeTruthy(); expect(screen.getByText("bones")).toBeTruthy()
    const kept = screen.getByText("data")
    fireEvent.animationEnd(container.querySelector(".vks-sr-new")!)
    expect(box(container).dataset.phase).toBe("done"); expect(screen.queryByText("bones")).toBeNull(); expect(screen.getByText("data")).toBe(kept)
    rerender(<SweepReveal loading skeleton={<i>bones</i>}>{body}</SweepReveal>)
    expect(box(container).dataset.phase).toBe("done"); expect(screen.getByText("data")).toBeTruthy()
  })
  it("shows content that is there from the start at once", () => {
    const { container } = render(<SweepReveal loading={false} skeleton={<i>bones</i>}>data</SweepReveal>)
    expect(box(container).dataset.phase).toBe("done")
  })
  it("ignores the end of an animation inside the content, and finishes by itself if none is reported", () => {
    vi.useFakeTimers()
    const { container, rerender } = render(<SweepReveal loading skeleton="bones"><b>data</b></SweepReveal>)
    rerender(<SweepReveal loading={false} skeleton="bones"><b>data</b></SweepReveal>)
    fireEvent.animationEnd(screen.getByText("data")); expect(box(container).dataset.phase).toBe("sweep")
    act(() => { vi.advanceTimersByTime(1000) }); expect(box(container).dataset.phase).toBe("sweep")
    act(() => { vi.advanceTimersByTime(400) }); expect(box(container).dataset.phase).toBe("done")
    vi.useRealTimers()
  })
  it("measures the diagonal for the sweep, and only fades in lite mode", () => {
    const run = () => { const r = render(<SweepReveal loading skeleton="bones" style={{ margin: 1 }}>data</SweepReveal>); r.rerender(<SweepReveal loading={false} skeleton="bones" style={{ margin: 1 }}>data</SweepReveal>); return box(r.container) }
    const had = document.documentElement.dataset.perf
    document.documentElement.dataset.perf = "full"
    const full = run(); expect(full.hasAttribute("data-go")).toBe(true); expect(full.style.getPropertyValue("--d")).toBe("0px"); expect(full.style.margin).toBe("1px"); expect(full.querySelector(".vks-sr-light")).toBeTruthy()
    document.documentElement.dataset.perf = "lite"
    const lite = run(); expect(lite.dataset.phase).toBe("sweep"); expect(lite.hasAttribute("data-go")).toBe(false); expect(lite.querySelector(".vks-sr-light")).toBeNull()
    if (had === undefined) delete document.documentElement.dataset.perf; else document.documentElement.dataset.perf = had
  })
})

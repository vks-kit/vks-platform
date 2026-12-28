// @vitest-environment jsdom
import * as React from "react"
import { describe, it, expect, afterEach, vi } from "vitest"
import { render, cleanup, act } from "@testing-library/react"
import { Wizard, StepSlide } from "../src/components/wizard"
import { AnimatedList, leavingRows } from "../src/components/animated-list"

const real = { animate: HTMLElement.prototype.animate }
afterEach(() => { cleanup(); HTMLElement.prototype.animate = real.animate; delete document.documentElement.dataset.perf; vi.unstubAllGlobals() })

describe("StepSlide", () => {
  const dir = (c: HTMLElement) => c.querySelector("[class*=vks-step-]")!.className
  it("slides forward, then back, and keeps the direction while the same step re-renders", () => {
    const at = (step: number, text = "a") => <StepSlide step={step}>{text}</StepSlide>
    const r = render(at(0))
    r.rerender(at(1)); expect(dir(r.container)).toBe("vks-step-next")
    r.rerender(at(0)); expect(dir(r.container)).toBe("vks-step-prev")
    r.rerender(at(0, "typed")); expect(dir(r.container)).toBe("vks-step-prev")
  })
  it("Wizard uses it", () => {
    const at = (step: number, text = "a") => <Wizard steps={["1", "2"]} step={step} onStep={() => {}} onFinish={() => {}}>{text}</Wizard>
    const r = render(at(1))
    r.rerender(at(0)); r.rerender(at(0, "typed"))
    expect(dir(r.container)).toBe("vks-step-prev")
  })
})

describe("AnimatedList", () => {
  type P = { id: string; name: string }
  const people: P[] = [{ id: "a", name: "ກ" }, { id: "b", name: "ຂ" }, { id: "c", name: "ຄ" }]
  const list = (items: P[]) => <AnimatedList items={items} getKey={(x) => x.id} render={(x) => <button>{x.name}</button>} label="ຄົນ" />
  const rows = (c: HTMLElement) => Array.from(c.querySelectorAll("li")).map((li) => li.dataset.key)

  it("leavingRows keeps removed rows until they are done, and takes them back on undo", () => {
    const key = (x: P) => x.id, start = { keys: ["a", "b", "c"], items: people, gone: [] }
    const cut = leavingRows(start, [people[0], people[2]], key)
    expect(cut.gone.map((g) => g.key)).toEqual(["b"])
    expect(leavingRows(cut, [...cut.items], key).gone.map((g) => g.key)).toEqual(["b"])   // a second render keeps it, once
    expect(leavingRows(cut, people, key).gone).toEqual([])
  })
  it("without animation support a removed row goes at once", () => {
    HTMLElement.prototype.animate = undefined as never
    const r = render(list(people)); r.rerender(list([people[0], people[2]]))
    expect(rows(r.container)).toEqual(["a", "c"])
  })
  it("a removed row stays, hidden from touch and readers, until it has slid away", () => {
    const anims: { onfinish: null | (() => void) }[] = []
    HTMLElement.prototype.animate = vi.fn(() => { const a = { onfinish: null, cancel() {} }; anims.push(a); return a }) as never
    vi.stubGlobal("matchMedia", () => ({ matches: false }))
    const r = render(list(people)); r.rerender(list([people[0], people[2]]))
    const b = r.container.querySelector<HTMLElement>('li[data-key="b"]')!
    expect(b.getAttribute("aria-hidden")).toBe("true"); expect(b.hasAttribute("inert")).toBe(true); expect(b.style.position).toBe("absolute")
    act(() => anims.forEach((a) => a.onfinish?.()))
    expect(rows(r.container)).toEqual(["a", "c"])
  })
  it("undo before it has gone brings the same row back", () => {
    HTMLElement.prototype.animate = vi.fn(() => ({ onfinish: null, cancel() {} })) as never
    vi.stubGlobal("matchMedia", () => ({ matches: false }))
    const r = render(list(people)), before = r.container.querySelector('li[data-key="b"]')
    r.rerender(list([people[0], people[2]])); r.rerender(list(people))
    const b = r.container.querySelector<HTMLElement>('li[data-key="b"]')!
    expect(b).toBe(before); expect(rows(r.container)).toEqual(["a", "b", "c"])
    expect(b.hasAttribute("inert")).toBe(false); expect(b.style.position).toBe("")
  })
  it("lite mode changes at once", () => {
    HTMLElement.prototype.animate = vi.fn() as never
    document.documentElement.dataset.perf = "lite"
    const r = render(list(people)); r.rerender(list([people[2], people[0]]))
    expect(rows(r.container)).toEqual(["c", "a"]); expect(HTMLElement.prototype.animate).not.toHaveBeenCalled()
  })
})

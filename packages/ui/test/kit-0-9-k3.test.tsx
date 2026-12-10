// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import * as React from "react"
import {
  AmountChecklist, ControlRow, DialogSidePane, EmptyGap, FilterPopover, FormProgressFooter, GapJump, ListManager, PersonPicker, TenureTrack,
  activeFilterCount, amountDiffers, amountNote, amountSuggested, amountTotal, emptyAmountValue, filterUsesChips, formProgress, gapOrder,
  listDeleteBlock, listNameError, matchPeople, moveItem, packLabels, splitMatch, tenureScale,
  type AmountItem, type AmountValue, type FilterGroup, type PersonPickerItem,
} from "../src"

afterEach(cleanup)
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
if (!("ResizeObserver" in window)) (window as unknown as { ResizeObserver: unknown }).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
Element.prototype.scrollIntoView ??= function () {}

const P: PersonPickerItem[] = [
  { id: "1", name: "ສົມພອນ ພົມມະວົງ", code: "VKS0412", sub: "ທະນາຄານ ກ" },
  { id: "2", name: "ບົວລະພາ ແກ້ວມະນີ", code: "VKS0518", sub: "ໂຮງແຮມ ຂ", disabled: true },
  { id: "3", name: "ສົມສັກ ອິນທະວົງ", code: "VKS0102", sub: "ຫ້ອງການ", keywords: "020 5512 3456" },
]
const PEN: AmountItem[] = [
  { id: "doc", label: "ຄ່າເອກະສານ", amount: 200000, on: true },
  { id: "rep", label: "ຊອກຄົນແທນ", amount: 100000, on: true, perDay: true, days: 3 },
  { id: "uni", label: "ຊຸດ", amount: 250000, on: false },
]

describe("0.9 K3 pure helpers", () => {
  it("C1 matchPeople + splitMatch", () => {
    expect(matchPeople(P, "")).toEqual([])
    expect(matchPeople(P, "ສົມ").map((p) => p.id)).toEqual(["1", "3"])
    expect(matchPeople(P, "vks05").map((p) => p.id)).toEqual(["2"])
    expect(matchPeople(P, "5512").map((p) => p.id)).toEqual(["3"])
    expect(splitMatch("VKS0412", "04")).toEqual(["VKS", "04", "12"])
    expect(splitMatch("abc", "")).toEqual(["abc"])
  })
  it("C2 formProgress", () => {
    const p = formProgress([{ label: "ກ", id: "a", missing: false }, { label: "ຂ", id: "b", missing: true }, { label: "ຄ", id: "c", missing: true }])
    expect([p.done, p.total, p.reason]).toEqual([1, 3, "ຍັງຂາດ: ຂ, ຄ"])
    expect(formProgress([{ label: "ກ", id: "a", missing: false }]).reason).toBeNull()
  })
  it("C5 activeFilterCount + filterUsesChips", () => {
    expect(activeFilterCount({ a: ["x"], b: [], c: ["y", "z"] })).toBe(2)
    const g = (n: number, combo?: boolean): FilterGroup => ({ key: "k", title: "t", combo, options: Array.from({ length: n }, (_, i) => ({ value: "" + i, label: "" + i })) })
    expect([filterUsesChips(g(6)), filterUsesChips(g(7)), filterUsesChips(g(3, true))]).toEqual([true, false, false])
  })
  it("C6 gapOrder: required empties first", () => {
    const o = gapOrder([{ id: "a", empty: true }, { id: "b", empty: true, required: true }, { id: "c", empty: false, required: true }])
    expect(o.list.map((x) => x.id)).toEqual(["b", "a"]); expect([o.missing, o.empty]).toEqual([1, 1])
  })
  it("C7 listNameError / listDeleteBlock / moveItem", () => {
    const L = [{ id: "1", name: "ລາອອກເອງ", active: true, uses: 3 }, { id: "2", name: "ອື່ນໆ", active: true }, { id: "3", name: "ໝົດສັນຍາ", active: true, locked: true }]
    expect(listNameError(L, "  ")).toBe("ໃສ່ຊື່")
    expect(listNameError(L, "ອື່ນໆ ")).toBe("ມີ “ອື່ນໆ” ແລ້ວ")
    expect(listNameError(L, "ອື່ນໆ", "2")).toBeNull()
    expect(listNameError(L, "x".repeat(61))).toBe("ຍາວເກີນ 60 ຕົວ")
    expect(listDeleteBlock(L[0])).toBe("ໃຊ້ຢູ່ 3 · ປິດໃຊ້ແທນການລຶບ"); expect(listDeleteBlock(L[1])).toBeNull(); expect(listDeleteBlock(L[2])).toMatch(/ລຶບບໍ່ໄດ້/)
    expect(moveItem(L, "2", -1).map((x) => x.id)).toEqual(["2", "1", "3"]); expect(moveItem(L, "1", -1)).toBe(L)
  })
  it("C8 totals, diff and note follow the mockup rule", () => {
    const v0 = emptyAmountValue()
    expect(amountSuggested(PEN)).toBe(500000); expect(amountTotal(PEN, v0)).toBe(500000); expect(amountDiffers(PEN, v0)).toBe(false)
    const v1: AmountValue = { rows: { rep: { on: true, amount: 400000, days: 4 } }, extra: [] }
    expect(amountTotal(PEN, v1)).toBe(600000); expect(amountDiffers(PEN, v1)).toBe(true)
    const v2: AmountValue = { rows: { doc: { on: false, amount: 200000, days: 1 } }, extra: [{ label: "ເສຍຫາຍ", amount: 50000 }] }
    expect(amountTotal(PEN, v2)).toBe(350000)
    expect(amountNote(PEN, v2, "ຫົວໜ້າຍົກເວັ້ນ")).toBe("ຊອກຄົນແທນ 300,000 + ເສຍຫາຍ 50,000 · ເຫດຜົນ: ຫົວໜ້າຍົກເວັ້ນ")
    // touched but equal to the suggestion = no difference
    expect(amountDiffers(PEN, { rows: { doc: { on: true, amount: 200000, days: 1 } }, extra: [] })).toBe(false)
  })
  it("C9 tenureScale compresses long tenure; packLabels never overlaps and stays inside", () => {
    const s = tenureScale("2026-09-10", ["2026-12-09"], "2026-12-10")
    expect(s.long).toBe(false); expect(s.x("2026-09-10")).toBe(0); expect(s.x("2026-12-09")).toBe(100)
    const l = tenureScale("2023-06-01", ["2026-12-30"], "2026-12-10")
    expect(l.long).toBe(true); expect(l.x("2023-06-01")).toBe(0); expect(l.x("2026-12-30")).toBe(100); expect(l.x(l.lo!)).toBeCloseTo(9, 5)
    const L = packLabels([{ c: 10, w: 60 }, { c: 30, w: 60 }, { c: 295, w: 80 }, { c: 300, w: 40 }], 320)
    const boxes = L.map((x, i) => [x, x + [60, 60, 80, 40][i]]).sort((a, b) => a[0] - b[0])
    boxes.forEach((b, i) => { expect(b[0]).toBeGreaterThanOrEqual(0); expect(b[1]).toBeLessThanOrEqual(320); if (i) expect(b[0]).toBeGreaterThanOrEqual(boxes[i - 1][1] + 8) })
  })
})

describe("0.9 K3 parts", () => {
  it("C1 PersonPicker: list hidden until typing, keys pick, card with ປ່ຽນຄົນ", () => {
    let v: string | null = null
    const Host = () => { const [id, setId] = React.useState<string | null>(null); v = id; return <PersonPicker people={P} value={id} onChange={setId} wait="ເລືອກກ່ອນ" /> }
    const { getByRole, queryAllByRole, getByText, container } = render(<Host />)
    const box = getByRole("combobox")
    expect(getByRole("listbox", { hidden: true }).hidden).toBe(true); expect(getByText("ເລືອກກ່ອນ")).toBeTruthy()
    fireEvent.change(box, { target: { value: "vks" } })
    expect(queryAllByRole("option")).toHaveLength(3); expect(box.getAttribute("aria-expanded")).toBe("true")
    expect(container.querySelector("mark")!.textContent).toBe("VKS")
    fireEvent.keyDown(box, { key: "ArrowDown" }); fireEvent.keyDown(box, { key: "ArrowDown" })   // skips the disabled 2nd row
    expect(box.getAttribute("aria-activedescendant")).toMatch(/-2$/)
    fireEvent.keyDown(box, { key: "Enter" })
    expect(v).toBe("3"); expect(getByText("ສົມສັກ ອິນທະວົງ")).toBeTruthy()
    fireEvent.click(getByRole("button", { name: /ປ່ຽນຄົນ/ }))
    expect(v).toBeNull(); expect(getByRole("combobox")).toBeTruthy()
  })
  it("C2 FormProgressFooter: count, ≤ 3 chips + +N, chip focuses the field", () => {
    const items = ["ກ", "ຂ", "ຄ", "ງ", "ຈ"].map((l, i) => ({ label: l, id: "f" + i, missing: i > 0 }))
    const { getByRole, getAllByRole, getByText } = render(<div>{items.map((x) => <input key={x.id} id={x.id} aria-label={x.label} />)}<FormProgressFooter items={items} /></div>)
    expect(getByText("ຄົບ 1 / 5")).toBeTruthy(); expect(getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1")
    const chips = getAllByRole("button"); expect(chips.map((b) => b.textContent)).toEqual(["ຂ", "ຄ", "ງ", "+1"])
    const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f: FrameRequestCallback) => { f(0); return 0 }
    fireEvent.click(chips[1]); window.requestAnimationFrame = raf
    expect(document.activeElement?.id).toBe("f2")
    cleanup(); const { getByText: g2 } = render(<FormProgressFooter items={[{ label: "ກ", id: "a", missing: false }]} okText="ພ້ອມ" />); expect(g2("ພ້ອມ")).toBeTruthy()
  })
  it("C3 DialogSidePane narrow: ຟອມ · ຕົວຢ່າງ switch swaps views, not sticky", () => {
    const { getByRole, container } = render(<DialogSidePane preview={<p>PV</p>}><input aria-label="x" /></DialogSidePane>)
    const form = container.querySelector<HTMLElement>("[data-slot=side-form]")!, pv = container.querySelector<HTMLElement>("[data-slot=side-preview]")!
    expect([form.hidden, pv.hidden]).toEqual([false, true])
    fireEvent.click(getByRole("button", { name: "ຕົວຢ່າງ" }))
    expect([form.hidden, pv.hidden]).toEqual([true, false])
    expect(container.innerHTML).not.toMatch(/sticky/)
  })
  it("C4 ControlRow renders every slot in one row container", () => {
    const { container } = render(<ControlRow lead={<i>L</i>} search={<i>S</i>} quick={<i>Q</i>} filter={<i>F</i>} count={<><b>9</b> ຄົນ</>} end={<i>E</i>} />)
    expect(container.querySelector("[data-slot=control-row]")!.textContent).toBe("SFLQ9 ຄົນE")
  })
  it("C5 FilterPopover: count badge, chips group, combo view with keys", async () => {
    const groups: FilterGroup[] = [{ key: "st", title: "ສະຖານະ", options: [{ value: "a", label: "ເຮັດວຽກ", count: 5 }] },
      { key: "si", title: "ຈຸດ", options: Array.from({ length: 8 }, (_, i) => ({ value: "s" + i, label: "ຈຸດ " + i })) }]
    let v: Record<string, string[]> = { st: ["a"], si: [] }
    const Host = () => { const [x, setX] = React.useState(v); v = x; return <FilterPopover groups={groups} value={x} onChange={setX} /> }
    const { getByRole, findByRole, getByText } = render(<Host />)
    const btn = getByRole("button", { name: /ກັ່ນຕອງ · ເປີດຢູ່ 1/ })
    await act(async () => { fireEvent.click(btn) })
    await findByRole("dialog")
    expect(getByRole("button", { name: /ເຮັດວຽກ/ }).getAttribute("aria-pressed")).toBe("true")
    await act(async () => { fireEvent.click(getByText("8 ລາຍການ")) })
    const q = await findByRole("combobox")
    fireEvent.change(q, { target: { value: "ຈຸດ 3" } }); fireEvent.keyDown(q, { key: "Enter" })
    expect(v.si).toEqual(["s3"])
  })
  it("C6 EmptyGap mark + GapJump cycles required first", () => {
    const { getByText, container, rerender } = render(<EmptyGap empty><input /></EmptyGap>)
    expect(getByText("ຍັງວ່າງ · ຕື່ມພາຍຫຼັງໄດ້")).toBeTruthy(); rerender(<EmptyGap empty={false}><input /></EmptyGap>)
    expect(container.textContent).toBe("")
    cleanup()
    const seen: string[] = []
    const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f: FrameRequestCallback) => { f(0); return 0 }
    const r = render(<GapJump items={[{ id: "a", empty: true }, { id: "b", empty: true, required: true }]} onGo={(id) => seen.push(id)} />)
    const b = r.getByRole("button"); expect(b.textContent).toMatch(/ຂາດ 1.*ຍັງວ່າງ 1/)
    fireEvent.click(b); fireEvent.click(b); fireEvent.click(b); window.requestAnimationFrame = raf
    expect(seen).toEqual(["b", "a", "b"])
  })
  it("C7 ListManager: in-use delete shows why, unused deletes, rename checks duplicates", () => {
    const calls: string[] = []
    const items = [{ id: "1", name: "ລາອອກເອງ", active: true, uses: 2 }, { id: "2", name: "ອື່ນໆ", active: true }, { id: "3", name: "ລະບົບ", active: true, locked: true }]
    const { getByRole, getByText, queryByRole } = render(<ListManager items={items} onDelete={(id) => calls.push("del" + id)} onRename={(id, n) => calls.push("ren" + id + n)} onToggle={() => {}} onAdd={(n) => calls.push("add" + n)} />)
    fireEvent.click(getByRole("button", { name: "ລຶບ ລາອອກເອງ" })); expect(getByText("ໃຊ້ຢູ່ 2 · ປິດໃຊ້ແທນການລຶບ")).toBeTruthy()
    fireEvent.click(getByRole("button", { name: "ລຶບ ອື່ນໆ" }))
    expect(queryByRole("button", { name: "ລຶບ ລະບົບ" })).toBeNull()
    fireEvent.click(getByRole("button", { name: "ປ່ຽນຊື່ ອື່ນໆ" }))
    const inp = getByRole("textbox", { name: "ຊື່ໃໝ່ຂອງ ອື່ນໆ" }); fireEvent.change(inp, { target: { value: "ລາອອກເອງ" } }); fireEvent.keyDown(inp, { key: "Enter" })
    expect(getByRole("alert").textContent).toBe("ມີ “ລາອອກເອງ” ແລ້ວ")
    expect(calls).toEqual(["del2"])
  })
  it("C8 AmountChecklist: ✗ a suggested row → total drops, differs → reason asked; stepper", () => {
    const Host = () => { const [v, setV] = React.useState(emptyAmountValue()), [w, setW] = React.useState(""); return <AmountChecklist items={PEN} value={v} onChange={setV} reason={w} onReasonChange={setW} /> }
    const { getByRole, getAllByRole, getByText, queryByText, container } = render(<Host />)
    expect(getByText("500,000 ກີບ", { selector: "b" })).toBeTruthy(); expect(queryByText(/ຕ່າງຈາກແນະນຳ/)).toBeNull()
    fireEvent.click(getAllByRole("button", { name: /ບໍ່ຫັກ/ })[0])
    expect(getByText("300,000 ກີບ", { selector: "b" })).toBeTruthy(); expect(getByText(/ຕ່າງຈາກແນະນຳ \(500,000 ກີບ\)/)).toBeTruthy()
    expect(getByRole("textbox", { name: "ເຫດຜົນທີ່ຕ່າງຈາກແນະນຳ" })).toBeTruthy()
    fireEvent.click(getByRole("button", { name: "ເພີ່ມມື້" }))
    expect(container.querySelector("[data-row=rep]")!.textContent).toMatch(/4 ມື້ × 100,000 = 400,000/)
    fireEvent.click(getByRole("button", { name: "ໃຊ້ຕາມແນະນຳ" }))
    expect(getByText("500,000 ກີບ", { selector: "b" })).toBeTruthy()
  })
  it("C9 TenureTrack: ≤ 4 labels, break mark on long tenure, span label", () => {
    const { container } = render(<TenureTrack start="2023-06-01" end="2026-12-30" today="2026-12-10" spans={[{ from: "2026-12-15", to: "2026-12-30", tone: "extra", label: "+15 ມື້" }]}
      points={[{ date: "2023-06-01", label: "ເລີ່ມ", kind: "start" }, { date: "2026-12-15", label: "ນັດ", kind: "agreed" }, { date: "2026-12-30", label: "ໃໝ່", kind: "end" }, { date: "2027-01-02", label: "ຜູ້ສະໝັກ" }, { date: "2027-01-05", label: "ເກີນ" }]} />)
    const t = container.querySelector("[data-slot=tenure-track]")!
    expect(t.getAttribute("data-long")).toBe("true"); expect(t.querySelector("[data-slot=track-break]")).toBeTruthy()
    expect(t.firstElementChild!.children).toHaveLength(4)
    expect(t.textContent).toMatch(/\+15 ມື້/); expect(t.textContent).toMatch(/01\/06\/2023/)
  })
})

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import * as React from "react"
import { DataTable, Facts, FormSection, KpiStrip, RadioGroup, RadioGroupItem, StepProgress, Timeline, UserChip, Wizard, gapState, type Column } from "../src"
import { Kanban, chipOverflow, groupCards, type KanbanCard } from "../src/heavy/kanban"

afterEach(cleanup)
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia

describe("0.9 K2 pure helpers", () => {
  it("B17 gapState: amber before a try, red after, green when full", () => {
    expect(gapState({ missing: 1, empty: 1 })).toEqual({ tone: "warning", text: "ຍັງວ່າງ 2", done: false })
    expect(gapState({ missing: 2 }, true)).toEqual({ tone: "danger", text: "ຂາດ 2", done: false })
    expect(gapState({ empty: 3 }, true)).toEqual({ tone: "warning", text: "ຍັງວ່າງ 3", done: false })
    expect(gapState(undefined)).toEqual({ tone: "success", text: "✓ ຄົບ", done: true })
  })
  it("B18 chipOverflow + groupCards", () => {
    expect(chipOverflow(["a", "b", "c", "d"], 2)).toEqual({ shown: ["a", "b"], more: 2, hidden: ["c", "d"] })
    expect(chipOverflow(undefined)).toEqual({ shown: [], more: 0, hidden: [] })
    const cs: KanbanCard[] = [{ id: "1", column: "a", title: "1", group: "later" }, { id: "2", column: "a", title: "2", group: "today" }, { id: "3", column: "a", title: "3" }]
    const g = groupCards(cs, [{ id: "today", title: "ມື້ນີ້" }, { id: "tomorrow", title: "ມື້ອື່ນ" }, { id: "later", title: "ຕໍ່ໄປ" }])
    expect(g.map((b) => [b.group?.id ?? null, b.cards.map((c) => c.id)])).toEqual([["today", ["2"]], ["later", ["1"]], [null, ["3"]]])
    expect(groupCards(cs, undefined)).toEqual([{ group: null, cards: cs }])
  })
})

describe("0.9 K2 options", () => {
  it("B11 FormSection card: icon tile, title labels the section, grid body", () => {
    const { getByRole, container } = render(<FormSection variant="card" id="s1" icon={<svg />} title="ຂໍ້ມູນສ່ວນຕົວ" sub="ຊື່" grid><input aria-label="a" /></FormSection>)
    expect(getByRole("region", { name: "ຂໍ້ມູນສ່ວນຕົວ" })).toBeTruthy()
    expect(container.querySelector(".md\\:grid-cols-2")).toBeTruthy()
    cleanup(); const { container: c2 } = render(<FormSection>ພາກ</FormSection>)
    expect(c2.firstElementChild!.tagName).toBe("DIV")   // old title look unchanged
  })
  it("B12 RadioGroup card: role=radio cards, count chip, picks", () => {
    let v = ""
    const { getAllByRole, getByText, queryByText } = render(<RadioGroup variant="card" onValueChange={(x) => (v = x)}>
      <RadioGroupItem value="new" title="ຄົນໃໝ່" description="ບໍ່ເຄີຍສະໝັກ" count={0} />
      <RadioGroupItem value="cc" title="ມີນັດ" count="3 ມື້ນີ້" /></RadioGroup>)
    expect(getAllByRole("radio")).toHaveLength(2)
    expect(getByText("3 ມື້ນີ້")).toBeTruthy(); expect(queryByText("0")).toBeNull()
    fireEvent.click(getAllByRole("radio")[1]); expect(v).toBe("cc")
  })
  it("B13 Timeline: one month head per group, icon instead of the dot", () => {
    const { container, getAllByText } = render(<Timeline items={[{ id: "1", time: "1", title: "A", group: "ທັນວາ", icon: <svg data-i /> }, { id: "2", time: "2", title: "B", group: "ທັນວາ" }, { id: "3", time: "3", title: "C", group: "ພະຈິກ" }]} />)
    expect(container.querySelectorAll("[data-slot=timeline-head]")).toHaveLength(2)
    expect(getAllByText("ທັນວາ")).toHaveLength(1)
    expect(container.querySelector("[data-i]")).toBeTruthy()
  })
  type R = { id: string; n: string; c: string }
  const rows: R[] = [{ id: "1", n: "ສົມພອນ", c: "G1" }, { id: "2", n: "ບົວ", c: "G2" }]
  it("B14 DataTable stickyFirst pins only the first column", () => {
    const cols: Column<R>[] = [{ key: "n", header: "ຊື່", cell: (r) => r.n }, { key: "c", header: "ລະຫັດ", cell: (r) => r.c }]
    const { container } = render(<DataTable mode="table" stickyFirst columns={cols} rows={rows} rowKey={(r) => r.id} />)
    const tds = container.querySelectorAll("tbody tr:first-child td")
    expect(tds[0].className).toContain("sticky"); expect(tds[1].className).not.toContain("sticky")
    expect(container.querySelector("thead th")!.className).toContain("sticky")
  })
  it("B14 DataTable stickyFirst={2} pins two columns, edge only on the last", () => {
    const cols: Column<R>[] = [{ key: "c", header: "ລະຫັດ", cell: (r) => r.c }, { key: "n", header: "ຊື່", cell: (r) => r.n }, { key: "x", header: "ສະຖານະ", cell: () => "ເຮັດວຽກ" }]
    const { container } = render(<DataTable mode="table" stickyFirst={2} columns={cols} rows={rows} rowKey={(r) => r.id} />)
    const ths = container.querySelectorAll("thead th")
    expect(ths[0].className).toContain("sticky"); expect(ths[1].className).toContain("sticky"); expect(ths[2]?.className ?? "").not.toContain("sticky")
    expect(ths[0].className).not.toContain("shadow-"); expect(ths[1].className).toContain("shadow-")
    const pinned = container.querySelectorAll("tbody tr:first-child td[data-pin]")
    expect(pinned.length).toBe(2)
    expect((ths[0] as HTMLElement).style.left).toBe("0px")
  })
  it("B15 DataTable rows: lead + chip + sub line, swipe action, row label", () => {
    let removed = "", opened = ""
    const cols: Column<R>[] = [{ key: "av", header: "", cell: () => <i data-av />, row: "lead" }, { key: "n", header: "ຊື່", cell: (r) => r.n, row: "title" },
      { key: "s", header: "", cell: () => <b>ເຮັດວຽກ</b>, row: "chip" }, { key: "c", header: "", cell: (r) => r.c, row: "sub" }]
    const { container, getByRole, getAllByRole } = render(<DataTable mode="rows" rowsAt="always" rowsLook="list" columns={cols} rows={rows} rowKey={(r) => r.id}
      onRowClick={(r) => (opened = r.n)} rowLabel={(r) => "ເປີດ " + r.n} swipe={{ label: "ລຶບ", onAction: (r) => (removed = r.id) }} />)
    expect(container.querySelectorAll("[data-av]")).toHaveLength(2)
    fireEvent.click(getByRole("button", { name: "ເປີດ ບົວ" })); expect(opened).toBe("ບົວ")
    fireEvent.click(getAllByRole("button", { name: "ລຶບ" })[0]); expect(removed).toBe("1")
  })
  it("B16 KpiStrip slim: filter cells toggle, sums stay text", () => {
    const seen: (string | null)[] = []
    function T() { const [f, setF] = React.useState<string | null>(null); return <KpiStrip variant="slim" active={f} onFilter={(x) => { seen.push(x); setF(x) }} items={[{ label: "ລວມ", value: "24", suffix: "ຄົນ" }, { label: "ຄົນ ≥ 2 ໃບ", value: "3", filter: "rep", tone: "danger" }]} /> }
    const { getAllByRole } = render(<T />)
    const b = getAllByRole("button"); expect(b).toHaveLength(1)
    fireEvent.click(b[0]); expect(b[0].getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(b[0]); expect(seen).toEqual(["rep", null])
  })
  it("B17 Wizard rail: chips per section, tap goes there; StepProgress chip", () => {
    let to = -1
    const { getAllByText, getByText } = render(<Wizard layout="rail" steps={["ກ", "ຂ", "ຄ"]} step={0} onStep={(n) => (to = n)} onFinish={() => {}} gaps={[{}, { missing: 1, empty: 1 }, { missing: 2 }]} tried>{"x"}</Wizard>)
    expect(getAllByText("✓ ຄົບ").length).toBeGreaterThan(0); expect(getByText("ຂາດ 1")).toBeTruthy(); expect(getAllByText("ຂາດ 2").length).toBeGreaterThan(0)
    fireEvent.click(getByText("ຄ").closest("button")!); expect(to).toBe(2)
    cleanup(); const { getByText: g2 } = render(<StepProgress step={1} total={3} label="ກ" gaps={{ empty: 1 }} />); expect(g2("ຍັງວ່າງ 1")).toBeTruthy()
  })
  it("B19 Facts receipt: sections with headings, struck-through off lines, total", () => {
    const { getByRole, getByText, container } = render(<Facts variant="receipt" label="ຈະບັນທຶກ" sections={[{ title: "ວັນທີ", rows: [["ແຈ້ງ", "01/12"]] }, { title: "ຄ່າປັບ", lines: [["ເຄື່ອງແບບ", "300,000"], ["ແຈ້ງຊ້າ", "200,000", true]], total: ["ລວມ", "300,000"] }]} />)
    expect(getByRole("group", { name: "ຈະບັນທຶກ" })).toBeTruthy()
    expect(container.querySelectorAll("section")).toHaveLength(2)
    expect(getByText("ແຈ້ງຊ້າ").tagName).toBe("S"); expect(getByText("ລວມ")).toBeTruthy()
    cleanup(); const { getByText: g2 } = render(<Facts rows={[["ກ", ""]]} />); expect(g2("—")).toBeTruthy()   // list unchanged
  })
  it("B20 UserChip card: meta, chip and ປ່ຽນ", () => {
    let n = 0
    const { getByText, getByRole } = render(<UserChip variant="card" name="ສົມພອນ" meta="G0412 · ຈຸດ ກ" chip={<span>ເຮັດວຽກ</span>} onChange={() => n++} />)
    expect(getByText("G0412 · ຈຸດ ກ")).toBeTruthy(); expect(getByText("ເຮັດວຽກ")).toBeTruthy()
    fireEvent.click(getByRole("button", { name: /ປ່ຽນ/ })); expect(n).toBe(1)
  })
  it("B18 Kanban: chips +N, action row, onMove refusal keeps the board", async () => {
    const changes: string[] = []
    const cards: KanbanCard[] = [{ id: "a", column: "x", title: "ສົມພອນ", chips: [{ label: "c1" }, { label: "c2" }, { label: "c3" }], actions: <button>ສຳພາດ</button>, group: "today" }]
    const { getByText, getAllByText } = render(<Kanban columns={[{ id: "x", title: "X" }, { id: "y", title: "Y" }]} cards={cards} groups={[{ id: "today", title: "ມື້ນີ້", accent: true }]}
      onChange={(_n, m) => changes.push(m.to)} onMove={() => false} />)
    expect(getByText("+1")).toBeTruthy(); expect(getByText("ສຳພາດ")).toBeTruthy(); expect(getAllByText("ມື້ນີ້")).toHaveLength(1)
    await act(async () => {})
    expect(changes).toEqual([])
  })
})

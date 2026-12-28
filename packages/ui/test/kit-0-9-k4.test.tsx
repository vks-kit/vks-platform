// @vitest-environment jsdom
/** 0.9 K4: @vks-kit/ui/hr (D1–D7) — pure helpers, render checks, and the lazy-entry guard. */
import { afterEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render } from "@testing-library/react"
import * as React from "react"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import {
  CoverageCalendar, IdDocSlots, ProfileTop, ReportHubRow, SamePersonMatchCard, SeatPicker, SeatTicket,
  bestShift, coverageDelta, idDocStatus, idDocValidCount, isNightShift, kmBetween, postState, rankSites, sameValue, seatCount,
  shiftHours, shiftOverlapMin, shiftRestMin, ticketHours, twoShiftRule,
  type SeatPost, type SeatShift, type SeatSite, type SeatValue,
} from "../src/heavy/hr"
import { TooltipProvider } from "../src"

afterEach(cleanup)
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
if (!("ResizeObserver" in window)) (window as unknown as { ResizeObserver: unknown }).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }

const SITES: SeatSite[] = [{ id: "A", name: "ທະນາຄານ ກ" }, { id: "B", name: "ໂຮງແຮມ ຂ" }, { id: "C", name: "ສູນການຄ້າ" }]
const SHIFTS: SeatShift[] = [{ id: "a1", siteId: "A", starts: "06:00", ends: "18:00" }, { id: "a2", siteId: "A", starts: "18:00", ends: "06:00" }, { id: "b1", siteId: "B", starts: "07:00", ends: "19:00" }, { id: "c1", siteId: "C", starts: "08:00", ends: "17:00" }]
const p = (id: string, name: string) => ({ id, name })
const POSTS: SeatPost[] = [
  { id: "pa1", shiftId: "a1", label: "ປະຕູໜ້າ", seats: [{ id: "s1", state: "taken", person: p("1", "ສົມພອນ") }, { id: "s2", state: "taken", person: p("2", "ບົວລະພາ") }] },
  { id: "pa2", shiftId: "a2", label: "ບ່ອນຈອດລົດ", kind: "car", seats: [{ id: "s3", state: "taken", person: p("3", "ຄຳພັນ"), soon: { from: "2026-12-20" } }] },
  { id: "pb1", shiftId: "b1", label: "ໂຖງ", seats: [{ id: "s4", state: "free" }, { id: "s5", state: "free" }, { id: "s6", state: "planned", person: p("4", "ນ້ອຍ") }] },
  { id: "pc1", shiftId: "c1", label: "ສາງ", seats: [{ id: "s7", state: "taken", person: p("5", "ດາວ") }] },
]

describe("0.9 K4 pure helpers", () => {
  it("D1 seat counts, post state, site ranking, best shift", () => {
    expect(seatCount(POSTS[2].seats)).toEqual({ free: 2, soon: 0, total: 3 })
    expect(POSTS.map(postState)).toEqual(["full", "soon", "free", "full"])
    expect(rankSites(SITES, SHIFTS, POSTS).map((x) => x.site.id)).toEqual(["B", "A", "C"])
    expect(bestShift("A", SHIFTS, POSTS)).toBe("a2")
    expect(bestShift("C", SHIFTS, POSTS)).toBe("c1")
  })
  it("D1 shift time + 2-shift rule (overlap, ≥ 11 h rest)", () => {
    expect(isNightShift("18:00")).toBe(true); expect(isNightShift("04:00")).toBe(true); expect(isNightShift("06:00")).toBe(false)
    expect(shiftHours({ starts: "18:00", ends: "06:00" })).toBe(12)
    expect(shiftOverlapMin({ starts: "06:00", ends: "18:00" }, { starts: "17:00", ends: "22:00" })).toBe(60)
    expect(shiftOverlapMin({ starts: "22:00", ends: "06:00" }, { starts: "05:00", ends: "08:00" })).toBe(60)
    expect(shiftRestMin({ starts: "06:00", ends: "14:00" }, { starts: "20:00", ends: "23:00" })).toBe(360)
    const r = twoShiftRule([{ starts: "06:00", ends: "14:00" }])
    expect(r({ starts: "12:00", ends: "16:00" })).toMatch(/ເວລາທັບ/)
    expect(r({ starts: "20:00", ends: "23:00" })).toBe("ພັກ 6 ຊມ (ຕ່ຳກວ່າ 11)")
    expect(twoShiftRule([{ starts: "06:00", ends: "07:00" }])({ starts: "18:00", ends: "19:00" })).toBe(null)
  })
  it("D2 coverage delta skips the past and missing days", () => {
    const D = { "2026-12-10": { count: 4 }, "2026-12-11": { count: 6 }, "2026-12-12": { count: 3 } }
    expect(coverageDelta(D, "2026-12-11", "2026-12-10")).toBe(2)
    expect(coverageDelta(D, "2026-12-12", "2026-12-10")).toBe(-3)
    expect(coverageDelta(D, "2026-12-11", "2026-12-11")).toBe(0)
    expect(coverageDelta(D, "2026-12-13", "2026-12-10")).toBe(0)
  })
  it("D3 sameValue normalises Lao + spaces", () => {
    expect(sameValue("ສົມພອນ  ພົມມະວົງ", "ສົມພອນພົມມະວົງ")).toBe(true)
    expect(sameValue("ຄໍາ", "ຄຳ")).toBe(true)
    expect(sameValue("a", "b")).toBe(false); expect(sameValue("", "")).toBe(false)
  })
  it("D4 document status + valid count", () => {
    expect(idDocStatus("2026-12-01", "2026-12-10")).toBe("expired")
    expect(idDocStatus("2027-01-05", "2026-12-10")).toBe("soon")
    expect(idDocStatus("2027-06-01", "2026-12-10")).toBe("ok")
    expect(idDocStatus(null, "2026-12-10")).toBe("ok")
    expect(idDocValidCount({ "1": { no: "01-1", expires: "2026-01-01" }, "2": null, "3": { no: "H-9" } }, "2026-12-10")).toBe(1)
  })
  it("D5 ticket hours, rest, km", () => {
    expect(ticketHours([{ starts: "06:00", ends: "14:00" }])).toEqual({ hours: 8, rest: null })
    expect(ticketHours([{ starts: "06:00", ends: "14:00" }, { starts: "20:00", ends: "02:00" }])).toEqual({ hours: 14, rest: 4 })
    expect(Math.round(kmBetween([17.9757, 102.6331], [17.9757, 102.6331]))).toBe(0)
    expect(kmBetween([17.97, 102.6], [17.98, 102.6])).toBeCloseTo(1.11, 1)
  })
})

describe("0.9 K4 render", () => {
  it("D1 SeatPicker: shifts with rule reason, picking a soon seat sets from, full post refused", () => {
    let v: SeatValue = { site: "A", shift: "a2" }
    const { getByRole, getByText, rerender } = render(<SeatPicker sites={SITES} shifts={SHIFTS} posts={POSTS} value={v} onChange={(x) => { v = x }} today="2026-12-11"
      rule={(h) => h.id === "a1" ? "ເວລາທັບກັບກະທີ 1" : null} who={{ name: "ວັນນາ ສີລາ" }} />)
    expect((getByRole("radio", { name: /06:00–18:00/ }) as HTMLButtonElement).disabled).toBe(true)
    expect(getByText("ເວລາທັບກັບກະທີ 1")).toBeTruthy()
    fireEvent.click(getByRole("button", { name: /ບ່ອນຈອດລົດ/ }))
    expect(v).toEqual({ site: "A", shift: "a2", seat: "s3", from: "2026-12-20" })
    rerender(<SeatPicker sites={SITES} shifts={SHIFTS} posts={POSTS} value={v} onChange={(x) => { v = x }} who={{ name: "ວັນນາ ສີລາ" }} today="2026-12-11" />)
    expect(getByRole("button", { name: /ບ່ອນຈອດລົດ/ }).getAttribute("aria-pressed")).toBe("true")
    expect(getByText(/ວັນນາ ແທນ ຄຳພັນ ແຕ່ 20\/12/)).toBeTruthy()
    v = { site: "C", shift: "c1" }
    rerender(<SeatPicker sites={SITES} shifts={SHIFTS} posts={POSTS} value={v} onChange={(x) => { v = x }} today="2026-12-11" />)
    expect(getByText(/ຈຸດນີ້ເຕັມທຸກບ່ອນ/)).toBeTruthy()
    fireEvent.click(getByRole("button", { name: /ໂຮງແຮມ ຂ/ }))
    expect(v).toEqual({ site: "B", shift: "b1" })
  })
  it("D2 CoverageCalendar: counts, ± delta, change dot, past days inert, day popup", () => {
    const days = { "2026-12-10": { count: 4 }, "2026-12-11": { count: 6, changed: true, night: 2 }, "2026-12-12": { count: 5 } }
    const seen: string[] = []
    const { container, getByRole, getByText } = render(<CoverageCalendar month="2026-12" today="2026-12-10" days={days} onDay={(d) => seen.push(d)} renderDay={(d) => <p>ລາຍລະອຽດ {d}</p>} />)
    const b = container.querySelector('[data-d="2026-12-11"]')!
    expect(b.getAttribute("data-delta")).toBe("2"); expect(b.querySelector('[data-slot="change-dot"]')).toBeTruthy()
    expect(container.querySelector('[data-d="2026-12-12"]')!.getAttribute("data-delta")).toBe("-1")
    expect(container.querySelector('[data-d="2026-12-09"]')).toBeNull()
    fireEvent.click(b); expect(seen).toEqual(["2026-12-11"])
    expect(getByText("ລາຍລະອຽດ 2026-12-11")).toBeTruthy(); expect(getByRole("dialog")).toBeTruthy()
  })
  it("D3 match card: level chip, compare ✓, decisions", () => {
    let said = ""
    const { getByText, getByRole, getAllByLabelText, rerender } = render(<SamePersonMatchCard level="likely" title="ຊື່ນີ້ກົງກັບພະນັກງານເກົ່າ" name="ສົມພອນ ພົມມະວົງ" code="G0412" why={["ຊື່", "ວັນເກີດ"]}
      fields={[{ label: "ຊື່", mine: "ສົມພອນ ພົມມະວົງ", theirs: "ສົມພອນ ພົມມະວົງ" }, { label: "ເບີ", mine: "020 5512 3456", theirs: "020 9999 0000" }]}
      onSame={() => { said = "same" }} onDifferent={() => { said = "diff" }} />)
    expect(getByText("ອາດແມ່ນຄົນດຽວກັນ")).toBeTruthy(); expect(getByText("ກົງ: ຊື່ + ວັນເກີດ")).toBeTruthy()
    expect(getAllByLabelText("ກົງກັນ")).toHaveLength(1)
    fireEvent.click(getByRole("button", { name: /ບໍ່ແມ່ນ/ })); expect(said).toBe("diff")
    rerender(<SamePersonMatchCard level="likely" title="x" name="ສົມພອນ" decided="different" onSame={() => {}} />)
    expect(getByText("ກວດແລ້ວ · ບໍ່ແມ່ນ")).toBeTruthy()
  })
  it("D4 IdDocSlots: 3 slots, add validates, remove asks with the safe button focused", async () => {
    const calls: [string, unknown][] = []
    const { getByRole, getAllByText, getByText, findByRole } = render(<IdDocSlots today="2026-12-10" owner="ສົມພອນ" value={{ "1": { no: "01-123456", expires: "2027-01-01" } }} onChange={(t, d) => calls.push([t, d])} />)
    expect(getByText("✓ ມີແລ້ວ 1")).toBeTruthy(); expect(getAllByText("ໃກ້ໝົດອາຍຸ")).toHaveLength(1)
    fireEvent.click(getByRole("button", { name: "ເພີ່ມສຳມະໂນຄົວ" }))
    fireEvent.click(getByRole("button", { name: /ໃຊ້ເອກະສານນີ້/ }))
    expect(getByText("ໃສ່ເລກທີ (3 ຕົວຂຶ້ນໄປ)")).toBeTruthy(); expect(calls).toEqual([])
    fireEvent.change(getByRole("textbox", { name: "ເລກທີ" }), { target: { value: "H-778" } })
    fireEvent.click(getByRole("button", { name: /ໃຊ້ເອກະສານນີ້/ }))
    expect(calls[0]).toEqual(["3", { no: "H-778", expires: null, pdf: false, src: undefined, fileName: undefined }])
    fireEvent.click(getByRole("button", { name: "ລຶບບັດປະຈຳໂຕ" }))
    const dlg = await findByRole("alertdialog")
    expect(dlg.textContent).toContain("ຫຼັງລຶບຈະບໍ່ມີເອກະສານທີ່ໃຊ້ໄດ້")
    expect(document.activeElement?.textContent).toBe("ກັບຄືນ")
  })
  it("D5 SeatTicket: move layout + stub tones", () => {
    const { getByText, container } = render(<SeatTicket from={{ label: "ຈາກ", title: "ທະນາຄານ ກ" }} to={{ label: "ໄປ", title: "ໂຮງແຮມ ຂ", accent: true }} mid={{ value: "4.2 km", sub: "~9 ນາທີ" }}
      stub={[{ label: "ຍ້າຍ", value: "15/12" }, { label: "ພັກ", value: "4 ຊມ", tone: "warn" }]} />)
    expect(getByText("4.2 km")).toBeTruthy(); expect(getByText("4 ຊມ").className).toContain("text-warning-text")
    expect(container.querySelector('[data-slot="seat-ticket"]')).toBeTruthy()
  })
  it("D6 ProfileTop + D7 ReportHubRow", () => {
    let opened = 0
    const { getByRole, getByText } = render(<TooltipProvider><ProfileTop name="ສົມພອນ ພົມມະວົງ" code="G0412" contacts={[{ kind: "phone", label: "ເບີ ສົມພອນ", phone: "020 5512 3456" }, { kind: "home", label: "ທີ່ພັກ", value: "ຫໍພັກ VKS" }]} seat={<p>ticket</p>} />
      <ReportHubRow icon={<span />} title="ລາພັກ" value={12} unit="ຄົນ" sub="ເດືອນນີ້" onClick={() => opened++} /></TooltipProvider>)
    expect(getByRole("button", { name: "ສຳເນົາລະຫັດ G0412" })).toBeTruthy()
    expect(getByRole("link", { name: "WhatsApp" }).getAttribute("href")).toBe("https://wa.me/8562055123456")
    expect(getByText("ຫໍພັກ VKS")).toBeTruthy()
    const row = getByRole("button", { name: /ລາພັກ/ }); expect(row.className).toContain("h-[76px]"); fireEvent.click(row); expect(opened).toBe(1)
  })
})

describe("0.9.3 ProfileTop photo controls", () => {
  const photos = [{ src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", caption: "ຊຸດ VKS" }, { caption: "ເສື້ອທຳມະດາ" }]
  it("without onPhoto: empty slots are hidden and no controls show (0.9.2 behaviour)", () => {
    const { queryByRole } = render(<TooltipProvider><ProfileTop name="ສົມພອນ" photos={photos} /></TooltipProvider>)
    expect(queryByRole("radiogroup", { name: "ປະເພດຮູບ" })).toBeNull()
    expect(queryByRole("button", { name: "ປ່ຽນຮູບ" })).toBeNull()
    expect(queryByRole("button", { name: "ເພີ່ມຮູບ" })).toBeNull()
  })
  it("with onPhoto: camera = the slot shown, switch picks a slot, empty slot asks ໃສ່ຮູບ, ⊕ = first empty slot", () => {
    const got: number[] = []; let managed = 0
    const { getByRole, getByText } = render(<TooltipProvider><ProfileTop name="ສົມພອນ" photos={photos} onPhoto={(i) => got.push(i)} onPhotos={() => managed++} /></TooltipProvider>)
    fireEvent.click(getByRole("button", { name: "ປ່ຽນຮູບ" })); expect(got).toEqual([0])
    fireEvent.click(getByRole("button", { name: "ຈັດການຮູບ" })); expect(managed).toBe(1)
    expect(getByText("1/2")).toBeTruthy()
    fireEvent.click(getByRole("radio", { name: "ເສື້ອທຳມະດາ" }))
    expect(getByRole("button", { name: "ໃສ່ຮູບເສື້ອທຳມະດາ" })).toBeTruthy()
    fireEvent.click(getByRole("button", { name: "ໃສ່ຮູບເສື້ອທຳມະດາ" })); expect(got).toEqual([0, 1])
    fireEvent.click(getByRole("button", { name: "ເພີ່ມຮູບ" })); expect(got).toEqual([0, 1, 1])
  })
})

describe("@vks-kit/ui/hr stays a lazy entry", () => {
  const src = join(__dirname, "../src")
  const pkg = JSON.parse(readFileSync(join(__dirname, "../package.json"), "utf8"))
  it("package.json exports ./hr → heavy/hr.tsx", () => expect(pkg.exports["./hr"]).toBe("./src/heavy/hr.tsx"))
  it("the main entry and components/ never import heavy/* (hr, charts, map, kanban, scan)", () => {
    const files = [join(src, "index.ts"), ...readdirSync(join(src, "components")).map((f) => join(src, "components", f)), ...readdirSync(join(src, "lib")).map((f) => join(src, "lib", f))]
    const bad = files.filter((f) => /from\s+["'][^"']*heavy\//.test(readFileSync(f, "utf8")))
    expect(bad).toEqual([])
  })
})

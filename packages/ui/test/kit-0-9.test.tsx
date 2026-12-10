// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import * as React from "react"
import {
  Alert, Calendar, Combobox, ConfirmDialog, DatePicker, Dialog, Field, FormDialogContent, Input, PhoneInput, ToggleGroup, ToggleGroupItem,
  fmtPhoneLa2, isMidOrEnd, isPhoneLa2, midOrEndChips, nextMidOrEnd, otherAnswer, quickLabel, scrollToFirstError, todayYesterday,
} from "../src"

afterEach(cleanup)
// jsdom has no matchMedia: answer "desktop" so pickers render their popover form
if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = function () {}

describe("0.9 pure helpers", () => {
  it("B6 quick dates: today / yesterday and the next 15th · 30th", () => {
    expect(todayYesterday("2026-03-01")).toEqual([{ label: "ມື້ນີ້", date: "2026-03-01" }, { label: "ມື້ວານ", date: "2026-02-28" }])
    expect(nextMidOrEnd("2026-01-10")).toEqual(["2026-01-15", "2026-01-30", "2026-02-15"])
    expect(nextMidOrEnd("2026-02-16")).toEqual(["2026-02-28", "2026-03-15", "2026-03-30"])
    expect(nextMidOrEnd("2026-12-20", 2, 15)).toEqual(["2027-01-15", "2027-01-30"])   // 15 days notice first
    expect(nextMidOrEnd("2026-01-15", 1)).toEqual(["2026-01-15"])                       // the day itself counts
    expect(isMidOrEnd("2026-02-28")).toBe(true); expect(isMidOrEnd("2028-02-29")).toBe(true); expect(isMidOrEnd("2026-01-31")).toBe(false)
    expect(quickLabel("2026-01-15")).toBe("ພະຫັດ · 15/01")
    expect(midOrEndChips("2026-01-10", 1)).toEqual([{ label: "ພະຫັດ · 15/01", date: "2026-01-15" }])
  })
  it("B8 phone 020 / 030 typing rule", () => {
    expect(fmtPhoneLa2("02055123456")).toBe("020 5512 3456")
    expect(fmtPhoneLa2("0305512345")).toBe("030 551 2345")
    expect(fmtPhoneLa2("3")).toBe("030")
    expect(fmtPhoneLa2("3", true)).toBe("3")
    expect(fmtPhoneLa2("+856 30 551 2345")).toBe("030 551 2345")
    expect(fmtPhoneLa2("85620 5512 3456")).toBe("020 5512 3456")
    expect(fmtPhoneLa2("20 5512 3456")).toBe("020 5512 3456")
    expect(fmtPhoneLa2("030 551 23459999")).toBe("030 551 2345")
    expect(fmtPhoneLa2("03", true)).toBe("")
    expect(isPhoneLa2("030 551 2345")).toBe(true); expect(isPhoneLa2("020 5512 3456")).toBe(true); expect(isPhoneLa2("030 551 234")).toBe(false)
  })
  it("B4 otherAnswer tells a typed answer from a listed one", () => {
    expect(otherAnswer("sick", ["sick", "move"])).toBe(""); expect(otherAnswer("ເຮືອນໄກ", ["sick"])).toBe("ເຮືອນໄກ"); expect(otherAnswer("", ["a"])).toBe("")
  })
})

describe("0.9 options", () => {
  it("B1 + B2 Field: optional tag, error id + role=alert + aria-describedby", () => {
    const { getByText, getByRole, getByLabelText, rerender } = render(<Field label="ອີເມວ" htmlFor="em" optional hint="ສຳລັບແຈ້ງເຕືອນ"><Input id="em" /></Field>)
    expect(getByText("ບໍ່ບັງຄັບ")).toBeTruthy()
    expect(getByLabelText(/ອີເມວ/).getAttribute("aria-describedby")).toBe("em-hint")
    rerender(<Field label="ອີເມວ" htmlFor="em" error="ອີເມວບໍ່ຖືກ"><Input id="em" invalid /></Field>)
    const alert = getByRole("alert")
    expect(alert.id).toBe("em-error")
    const input = getByLabelText(/ອີເມວ/)
    expect(input.getAttribute("aria-describedby")).toBe("em-error")
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(scrollToFirstError(document)).toBe(input)
    expect(document.activeElement).toBe(input)
  })
  it("B2 Field without error leaves the control alone (old screens unchanged)", () => {
    const { getByRole } = render(<Field label="ຊື່"><Input /></Field>)
    expect(getByRole("textbox").hasAttribute("aria-describedby")).toBe(false)
  })
  it("B3 Alert box variant is a fully tinted box with a border", () => {
    const { getByRole } = render(<Alert variant="box" tone="warning" title="ກວດ">ຂໍ້ຄວາມ</Alert>)
    const el = getByRole("alert")
    expect(el.className).toContain("border ")
    expect(el.className).not.toContain("border-l-4")
  })
  it("B4 ToggleGroup other: chip opens a field, typing becomes the value", () => {
    function T() {
      const [v, setV] = React.useState("a")
      return <><ToggleGroup type="single" variant="outline" value={v} onValueChange={setV} other={{}}><ToggleGroupItem value="a">A</ToggleGroupItem><ToggleGroupItem value="b">B</ToggleGroupItem></ToggleGroup><output>{v}</output></>
    }
    const { getByText, getByLabelText, container } = render(<T />)
    fireEvent.click(getByText("ອື່ນໆ"))
    const inp = getByLabelText("ອື່ນໆ") as HTMLInputElement
    expect(container.querySelector("output")!.textContent).toBe("")
    fireEvent.change(inp, { target: { value: "ເຮືອນໄກ" } })
    expect(container.querySelector("output")!.textContent).toBe("ເຮືອນໄກ")
    fireEvent.click(getByText("B"))
    expect(container.querySelector("output")!.textContent).toBe("b")
  })
  it("B5 Calendar: a blocked day keeps its reason and is not picked", () => {
    let picked = ""
    const { getByLabelText, getByRole } = render(<Calendar value="2026-01-14" onChange={(d) => (picked = d)} isDisabled={(d) => d === "2026-01-18" && "ວັນອາທິດບໍ່ມີການສຳພາດ"} />)
    const sun = getByLabelText("2026-01-18 · ວັນອາທິດບໍ່ມີການສຳພາດ")
    expect(sun.getAttribute("title")).toBe("ວັນອາທິດບໍ່ມີການສຳພາດ")
    fireEvent.click(sun)
    expect(picked).toBe("")
    expect(getByRole("status").textContent).toBe("ວັນອາທິດບໍ່ມີການສຳພາດ")
    fireEvent.click(getByLabelText("2026-01-16")); expect(picked).toBe("2026-01-16")
  })
  it("B6 DatePicker quick chips set the date; a blocked chip is disabled", () => {
    let d = ""
    const { getByText } = render(<DatePicker value="" onChange={(v) => (d = v)} quickDates={[{ label: "ມື້ນີ້", date: "2026-01-16" }, { label: "ອາ", date: "2026-01-18" }]} isDisabled={(x) => x === "2026-01-18" && "ປິດ"} />)
    fireEvent.click(getByText("ມື້ນີ້")); expect(d).toBe("2026-01-16")
    expect((getByText("ອາ") as HTMLButtonElement).disabled).toBe(true)
  })
  it("B7 ConfirmDialog: summary body and focus on the safe button", async () => {
    const { getByText } = render(<ConfirmDialog open onOpenChange={() => {}} title="ບັນທຶກລາອອກ?" cancelLabel="ກັບໄປແກ້" onConfirm={() => {}}><dl><dt>ມື້ສຸດທ້າຍ</dt><dd>15/01/2027</dd></dl></ConfirmDialog>)
    expect(getByText("15/01/2027")).toBeTruthy()
    await act(async () => { await new Promise((r) => setTimeout(r, 20)) })
    expect(document.activeElement?.textContent).toBe("ກັບໄປແກ້")
  })
  it("B8 PhoneInput allow030 types 030 XXX XXXX", () => {
    function T() { const [v, setV] = React.useState(""); return <PhoneInput allow030 value={v} onChange={setV} aria-label="tel" /> }
    const { getByLabelText } = render(<T />)
    const i = getByLabelText("tel") as HTMLInputElement
    fireEvent.change(i, { target: { value: "3" } }); expect(i.value).toBe("030")
    fireEvent.change(i, { target: { value: "0305512345" } }); expect(i.value).toBe("030 551 2345")
  })
  it("B8 PhoneInput allow030: real typing 3 then 5512345 ends as 030 551 2345", async () => {
    function T() { const [v, setV] = React.useState(""); return <PhoneInput allow030 value={v} onChange={setV} aria-label="tel" /> }
    const { getByLabelText } = render(<T />)
    const i = getByLabelText("tel") as HTMLInputElement
    i.focus()
    for (const ch of "35512345") { const v = i.value + ch; i.setSelectionRange?.(i.value.length, i.value.length); fireEvent.change(i, { target: { value: v, selectionStart: v.length } }) }
    expect(i.value).toBe("030 551 2345")
    expect(i.selectionStart).toBe(i.value.length)
  })
  it("B9 Combobox footer action gets the search text", () => {
    let got: string | null = null
    const { getByRole, getByText, getByPlaceholderText } = render(<Combobox options={[{ value: "a", label: "ບ້ານ ໂພນໄຊ" }]} value={[]} onChange={() => {}} footerAction={{ label: (q) => "ເພີ່ມບ້ານໃໝ່" + (q ? " " + q : ""), onSelect: (q) => (got = q) }} />)
    fireEvent.click(getByRole("button"))
    fireEvent.change(getByPlaceholderText("ຄົ້ນຫາ..."), { target: { value: "ນາໄຫ" } })
    fireEvent.click(getByText("ເພີ່ມບ້ານໃໝ່ ນາໄຫ"))
    expect(got).toBe("ນາໄຫ")
  })
  it("B10 FormDialogContent renders the slot under the title", () => {
    const { getByText } = render(<Dialog open><FormDialogContent title="ຮັບເຂົ້າວຽກ" belowTitle={<span>ຮັບຄືນ · ຮັບໃໝ່</span>}>body</FormDialogContent></Dialog>)
    expect(getByText("ຮັບຄືນ · ຮັບໃໝ່").closest("[data-slot=below-title]")).toBeTruthy()
  })
})

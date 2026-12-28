import { mkdtempSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { scan } from "../bin/guard-lib.mjs"

const dirs: string[] = []
const mk = (src: string) => {
  const d = mkdtempSync(join(tmpdir(), "vks-guard-"))
  dirs.push(d)
  writeFileSync(join(d, "a.tsx"), src)
  return d
}
afterEach(() => { while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }) })

describe("vks-guard", () => {
  it("passes clean code", () => {
    expect(scan(mk('import { Button } from "@vks-kit/ui"\nexport const A = () => <Button />\n'))).toEqual([])
  })
  it("flags raw colours", () => {
    expect(scan(mk('export const c = "#ff0000"\n')).some((h) => h.rule === "raw-colour")).toBe(true)
  })
  it("flags direct lucide imports", () => {
    expect(scan(mk('import { X } from "lucide-react"\n')).length).toBeGreaterThan(0)
  })
})

describe("vks-guard advice (0.9.2)", () => {
  it("advises a ConfirmDialog without confirmLabel, even with arrow functions in its props, and never counts as a violation", async () => {
    const { advise } = await import("../bin/guard-lib.mjs")
    const d = mk('export const A = () => <ConfirmDialog open onOpenChange={(o) => set(o)} title="ລຶບ?" onConfirm={go} />\nexport const B = () => <ConfirmDialog open onOpenChange={(o) => set(o)} title="ລຶບ?" confirmLabel="ລຶບ" onConfirm={go} />\n')
    const a = advise(d)
    expect(a.length).toBe(1); expect(a[0].rule).toBe("confirm-label"); expect(a[0].where).toBe("a.tsx:1")
    expect(scan(d)).toEqual([])
  })
})

describe("vks-guard advice (0.9.3)", () => {
  it("advises an input with a placeholder but no label, not one inside Field or with aria-label", async () => {
    const { advise } = await import("../bin/guard-lib.mjs")
    const d = mk([
      'export const A = () => <Input placeholder="020 5555 1234" />',
      'export const B = () => <Field label="ເບີໂທ"><Input placeholder="020" /></Field>',
      'export const C = () => <Input aria-label="ເບີໂທ" placeholder="020" />',
      'export const D = () => <input type="checkbox" placeholder="x" />',
    ].join("\n") + "\n")
    const a = advise(d).filter((x: { rule: string }) => x.rule === "input-label")
    expect(a.map((x: { where: string }) => x.where)).toEqual(["a.tsx:1"])
    expect(scan(d)).toEqual([])
  })
  it("advises arbitrary px spacing with the nearest scale class, but not hairlines", async () => {
    const { advise, nearestSpacing } = await import("../bin/guard-lib.mjs")
    const d = mk('export const A = () => <div className="p-[13px] gap-[2px] ring-[3px] mt-[30px]" />\n')
    const a = advise(d).filter((x: { rule: string }) => x.rule === "spacing-scale")
    expect(a.map((x: { text: string; fix: string }) => x.text + " " + x.fix)).toEqual(["p-[13px] Use the 4 px scale: p-3", "mt-[30px] Use the 4 px scale: mt-7"])
    expect(nearestSpacing("px", 7)).toBe("px-1.5"); expect(nearestSpacing("gap", 6)).toBe("gap-1.5")
  })
})

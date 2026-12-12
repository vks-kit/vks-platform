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

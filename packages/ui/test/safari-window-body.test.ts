import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

/* Safari squashes a flex-1 (flex-basis 0%) body to ~0 when the window's height follows its content (h-fit / auto + max-height).
   The scrolling body of a form window and of a sheet with a footer must use flex-auto. */
describe("scrolling window bodies keep their content height in Safari", () => {
  for (const f of ["form-dialog", "overlay"]) it(f, () => {
    const src = readFileSync(new URL("../src/components/" + f + ".tsx", import.meta.url), "utf8")
    expect(src).toMatch(/min-h-0 flex-auto overflow-y-auto/)
    expect(src).not.toMatch(/min-h-0 flex-1 overflow-y-auto/)
  })
})

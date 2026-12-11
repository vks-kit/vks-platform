import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

// OSM blocks tile requests that arrive without a Referer ("Access blocked" tiles). The kit map must always send the origin,
// and the docs / gallery sites must not strip it for the whole page.
describe("map tiles keep a referrer (OSM tile policy)", () => {
  it("the OSM tile layer sets referrerPolicy", () => {
    const src = readFileSync(resolve(__dirname, "../src/heavy/map.tsx"), "utf8")
    expect(src).toMatch(/tile\.openstreetmap\.org[^\n]*referrerPolicy:\s*"strict-origin-when-cross-origin"/)
  })
  for (const app of ["docs", "gallery"]) it(app + " _headers do not send no-referrer", () => {
    const h = readFileSync(resolve(__dirname, "../../../apps/" + app + "/public/_headers"), "utf8")
    expect(h).not.toMatch(/Referrer-Policy:\s*no-referrer\b/i)
  })
})

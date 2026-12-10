/**
 * 0.9 (A6): WCAG contrast of the theme tokens, computed from theme.css itself, light and dark.
 * Control edges (--input) ≥ 3:1 on every surface a control sits on (WCAG 1.4.11); status text on its own 15 % tint
 * (Badge success / warning / danger) ≥ 4.5:1 (WCAG 1.4.3). If you change a colour in theme.css, this must stay green.
 */
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const css = readFileSync(resolve(__dirname, "../src/styles/theme.css"), "utf8")
function block(sel: string): Record<string, string> {
  const start = css.indexOf(sel + " {"), body = css.slice(start, css.indexOf("}", start))
  const out: Record<string, string> = {}
  for (const m of body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) out[m[1]] = m[2]
  return out
}
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const lin = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const lum = (c: number[]) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])
export const ratio = (a: number[], b: number[]) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/** color-mix(fg a, bg) in sRGB, rounded like a browser paints it. */
const over = (fg: number[], bg: number[], a: number) => fg.map((v, i) => Math.round(v * a + bg[i] * (1 - a)))

describe("A7: dark --input on the HR mockup panel tints", () => {
  it("≥ 3:1 on #252744 / #1a1c43 / #1b1c44 / #221d3e / #26263f", () => {
    const d = block(".dark")
    for (const s of ["#252744", "#1a1c43", "#1b1c44", "#221d3e", "#26263f"]) expect(ratio(rgb(d.input), rgb(s)), "--input on " + s).toBeGreaterThanOrEqual(3)
  })
})

describe.each([[":root", "light"], [".dark", "dark"]])("theme %s (%s)", (sel) => {
  const t = block(sel)
  const surfaces = ["background", "card"]
  it("ratio helper matches the WCAG reference (black on white = 21)", () => { expect(ratio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5) })
  it("--input (control edge) ≥ 3:1 on --background and --card", () => {
    for (const s of surfaces) expect(ratio(rgb(t.input), rgb(t[s])), "--input on --" + s).toBeGreaterThanOrEqual(3)
  })
  it("A7: --input ≥ 3:1 on --muted too (controls inside a muted panel)", () => {
    expect(ratio(rgb(t.input), rgb(t.muted)), "--input on --muted").toBeGreaterThanOrEqual(3)
  })
  it("A7: focus edge (--ring: focused field border, button focus outline) ≥ 3:1 on --background and --card", () => {
    for (const s of surfaces) expect(ratio(rgb(t.ring), rgb(t[s])), "--ring on --" + s).toBeGreaterThanOrEqual(3)
  })
  it("Badge status text ≥ 4.5:1 on its own 15 % tint (over --background, --card, --muted)", () => {
    for (const k of ["success", "warning", "destructive"]) for (const s of [...surfaces, "muted"]) {
      const fill = over(rgb(t[k]), rgb(t[s]), 0.15)
      expect(ratio(rgb(t[k + "-text"]), fill), "--" + k + "-text on " + k + "/15 over --" + s).toBeGreaterThanOrEqual(4.5)
    }
  })
  /* A8: table rows. DataTable zebra = odd:bg-muted/30 over the card (or the page), hover = bg-accent. Tailwind v4 /30 is
     color-mix(in oklab, x 30%, transparent) = x at 30 % alpha, painted over the surface in sRGB (checked against Chromium pixels). */
  const rows = (): [string, number[]][] => [
    ["white", [255, 255, 255]],
    ["stripe over --card", over(rgb(t.muted), rgb(t.card), 0.3)],
    ["stripe over --background", over(rgb(t.muted), rgb(t.background), 0.3)],
    ["stripe over --muted", over(rgb(t.muted), rgb(t.muted), 0.3)],
    ["--accent (row hover)", rgb(t.accent)],
  ]
  it("A8: --input ≥ 3:1 on striped / hovered table rows", () => {
    for (const [n, c] of rows()) if (n !== "white" || sel === ":root") expect(ratio(rgb(t.input), c), "--input on " + n).toBeGreaterThanOrEqual(3)
  })
  it("A8: Badge status text ≥ 4.5:1 on its tint over striped / hovered table rows", () => {
    for (const k of ["success", "warning", "destructive"]) for (const [n, c] of rows()) if (n !== "white" || sel === ":root")
      expect(ratio(rgb(t[k + "-text"]), over(rgb(t[k]), c, 0.15)), "--" + k + "-text on " + k + "/15 over " + n).toBeGreaterThanOrEqual(4.5)
  })
})

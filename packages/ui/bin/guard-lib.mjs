/**
 * Rule scanner shared by the `vks-guard` CLI and the monorepo tests.
 * Plain Node, no dependencies. Scans app source for the three house rules.
 */
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const SKIP = new Set(["node_modules", "dist", "build", ".git", "public", "test", "tests", "__tests__"])
const FILE = /\.(tsx?|css)$/
const IMPORT = /from\s+["'](radix-ui|@radix-ui\/[^"']+|class-variance-authority|lucide-react|sonner)["']/
const DEEP = /from\s+["'](@vks(?:-kit)?\/(?:ui|core|types)\/(?:src|bin)|[./]+\/packages\/(?:ui|core|types))/
const COLOUR = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{3}\b(?![\d])|\b(rgba?|hsla?|oklch)\(/

export function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (FILE.test(name)) out.push(p)
  }
  return out
}

/** Returns [{ rule, where, text, fix }] for every violation under `dir`. */
export function scan(dir, { allow = [] } = {}) {
  const hits = []
  for (const f of walk(dir)) {
    const where = relative(dir, f).replace(/\\/g, "/")
    if (allow.includes(where)) continue
    readFileSync(f, "utf8").split(/\r?\n/).forEach((l, i) => {
      const at = `${where}:${i + 1}`
      if (IMPORT.test(l)) hits.push({ rule: "direct-import", where: at, text: l.trim(), fix: 'Import from "@vks-kit/ui" (icons: "@vks-kit/ui/icons")' })
      if (DEEP.test(l)) hits.push({ rule: "deep-import", where: at, text: l.trim(), fix: "Use @vks-kit/ui, /icons, /theme.css, /charts, /map, /kanban, /scan, /hr, @vks-kit/core or @vks-kit/types" })
      const m = l.match(COLOUR)
      if (m && !/^#\d+$/.test(m[0]) && !/^\s*(\/\/|\*)/.test(l)) hits.push({ rule: "raw-colour", where: at, text: m[0], fix: "Use a token: bg-primary, text-gold, var(--success)" })
    })
  }
  return hits
}

/**
 * 0.9.2: advice that does not fail the build: [{ rule, where, text, fix }].
 * confirm-label = a ConfirmDialog without confirmLabel shows the vague default "ຢືນຢັນ"; the button should say what it does.
 * 0.9.3: input-label = an <Input>/<input> with a placeholder but no label (the placeholder vanishes as you type);
 * spacing-scale = an arbitrary px gap/padding/margin (p-[13px]) instead of the 4 px scale.
 */
export function advise(dir, { allow = [] } = {}) {
  const out = []
  for (const f of walk(dir)) {
    const where = relative(dir, f).replace(/\\/g, "/")
    if (allow.includes(where) || !/\.tsx$/.test(f)) continue
    const src = readFileSync(f, "utf8")
    // up to the self-closing "/>" or the closing tag (">" alone is too early: onOpenChange={(o) => …})
    for (const m of src.matchAll(/<ConfirmDialog\b[\s\S]*?(?:\/>|<\/ConfirmDialog>)/g)) {
      if (/\bconfirmLabel\s*=/.test(m[0])) continue
      const line = src.slice(0, m.index).split(/\r?\n/).length
      out.push({ rule: "confirm-label", where: `${where}:${line}`, text: "<ConfirmDialog …> without confirmLabel", fix: 'Name the action: confirmLabel="ເອົາອອກຈາກກະ" (not the default "ຢືນຢັນ")' })
    }
    for (const m of src.matchAll(/<(Input|input)\b(?:[^<>]|=>|\{[^{}]*\})*?\/?>/g)) {
      const tag = m[0]
      if (!/\bplaceholder\s*=/.test(tag) || /\baria-label(ledby)?\s*=|\btype\s*=\s*["'](hidden|checkbox|radio|submit|button)["']|\{\.\.\./.test(tag)) continue
      const before = src.slice(Math.max(0, m.index - 400), m.index)
      const open = Math.max(before.lastIndexOf("<Field"), before.lastIndexOf("<label"), before.lastIndexOf("<Label"))
      const closed = Math.max(before.lastIndexOf("</Field>"), before.lastIndexOf("</label>"), before.lastIndexOf("</Label>"))
      if (open > closed) continue
      if (/\bid\s*=/.test(tag) && /htmlFor\s*=/.test(src)) continue
      const line = src.slice(0, m.index).split(/\r?\n/).length
      out.push({ rule: "input-label", where: `${where}:${line}`, text: `<${m[1]} placeholder=…> without a label`, fix: 'Wrap it in <Field label="…"> or add aria-label="…": the placeholder disappears once the guard types' })
    }
    src.split(/\r?\n/).forEach((l, i) => {
      for (const m of l.matchAll(/(?<![\w-])((?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-)\[(\d+(?:\.\d+)?)px\]/g)) {
        const px = Number(m[2])
        if (px <= 2) continue // hairlines (ring insets) are fine
        out.push({ rule: "spacing-scale", where: `${where}:${i + 1}`, text: m[0], fix: `Use the 4 px scale: ${nearestSpacing(m[1].slice(0, -1), px)}` })
      }
    })
  }
  return out
}

/** The Tailwind spacing class closest to an arbitrary px value: ("p", 13) → "p-3". */
export function nearestSpacing(prefix, px) {
  const steps = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96]
  const want = px / 4
  return prefix + "-" + steps.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a))
}

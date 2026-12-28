/** 0.9.3 (part 2): docs entries for the 9 gaps from Charles Liu + Design Motion (demos in kit097.tsx, shared with the gallery). */
import { AnchorDemo, BadgeIconDemo, BadgePopDemo, DeadZoneDemo, DensityDemo, FieldCheckDemo, NoFlashDemo, SoftSettingsDemo, ToastPauseDemo } from "./kit097"
import type { Doc } from "./types"

export const kit097Docs: Doc[] = [
  {
    slug: "theme-no-flash", name: "Dark mode without the white flash", group: "Foundations", badge: "New",
    desc: "themeScript() returns a tiny script for the top of index.html that applies the saved theme before anything draws, so a night-shift guard in dark mode never sees a white flash on open or reload. ThemeProvider now also switches before paint.",
    file: "packages/ui/src/lib/theme.tsx", importLine: 'import { ThemeProvider, themeScript } from "@vks-kit/ui"',
    demo: NoFlashDemo,
    code: `<!-- index.html, first thing in <head> (output of themeScript()) -->
<script>(function(){try{var t=localStorage.getItem("vks-theme");if(t!=="light"&&t!=="dark")t="light";if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})()</script>`,
    props: [{ name: "themeScript(defaultTheme?)", type: '"light" | "dark"', def: '"light"', desc: "Same default as your ThemeProvider." }],
    notes: ["Uses the same storage key as ThemeProvider (vks-theme).", "If your site sends a Content-Security-Policy, allow this one inline script (its sha256 hash, or 'unsafe-inline' for scripts)."],
  },
  {
    slug: "toast-pause", name: "Toast countdown pauses in the background", group: "Feedback", badge: "New",
    desc: "Sonner already stops a toast's timer while the app is hidden (another tab, WhatsApp). The kit's thin countdown line now pauses with it, so a guard who comes back sees the message and a line that still matches.",
    file: "packages/ui/src/components/toaster.tsx", importLine: 'import { Toaster, toast } from "@vks-kit/ui"',
    demo: ToastPauseDemo,
    code: `<Toaster />   // nothing to change in apps`,
  },
  {
    slug: "dead-zones", name: "No hover dead zones", group: "Layout & navigation", badge: "New",
    desc: "Sidebar links (and underline tabs) sit 4 px apart; the hover used to drop out in every gap. Each link's hit area now reaches across the gap with an invisible ::after, so the pointer is always on a link. Looks identical.",
    file: "packages/ui/src/components/shell.tsx", importLine: 'import { Sidebar, TabsList, TabsTrigger } from "@vks-kit/ui"',
    demo: DeadZoneDemo,
    code: `// in the kit: after:absolute after:inset-x-0 after:top-full after:h-1 on every Sidebar link
<TabsList variant="underline">…</TabsList>`,
  },
  {
    slug: "anchor-offset", name: "Anchors clear the sticky header", group: "Foundations", badge: "New",
    desc: "Anything with an id gets scroll-margin-top, so jumping to a section (On this page, report section links, scroll to the first error) stops below a sticky header instead of under it.",
    file: "packages/ui/src/styles/theme.css", importLine: 'import "@vks-kit/ui/theme.css"',
    demo: AnchorDemo,
    code: `[id] { scroll-margin-top: var(--vks-anchor-offset, 5rem); }
/* an app with a taller header */
:root { --vks-anchor-offset: 7rem; }`,
  },
  {
    slug: "badge-pop", name: "Calmer badge entrance", group: "Feedback", badge: "New",
    desc: "Count badges (nav, sidebar) and the toast icon used to grow from nothing and overshoot to 125%. They now fade in from 60% in 240 ms with no bounce, as the motion rules ask.",
    file: "packages/ui/src/styles/animations.css", importLine: 'import { BottomNav, Sidebar } from "@vks-kit/ui"',
    demo: BadgePopDemo,
    code: `@keyframes vks-badge-pop { from { transform: scale(.6); opacity: 0 } to { transform: none; opacity: 1 } }`,
  },
  {
    slug: "table-density", name: "Table density + DensityPicker", group: "Data display", badge: "New",
    desc: "Desktop DataTable rows in three sizes, ສະບາຍ · ປົກກະຕິ · ແໜ້ນ: row height, padding and font move together. DensityPicker saves each person's choice per table on the device; the table with the same densityKey follows it at once.",
    file: "packages/ui/src/components/data-table.tsx", importLine: 'import { DataTable, DensityPicker, useDensity } from "@vks-kit/ui"',
    demo: DensityDemo,
    code: `<DensityPicker densityKey="hr-guards" />
<DataTable densityKey="hr-guards" columns={cols} rows={rows} rowKey={(r) => r.id} />`,
    props: [
      { name: "DataTable density", type: '"comfortable" | "default" | "compact"', desc: "Controlled density." },
      { name: "DataTable densityKey / DensityPicker densityKey", type: "string", desc: "Use and save the person's choice for this table." },
      { name: "useDensity(key)", type: "[Density, set]", desc: "The same saved value for your own layouts." },
    ],
    notes: ["Only with a mouse: touch screens keep 44 px rows; phones keep their cards.", "Tables only, never forms."],
  },
  {
    slug: "badge-icon", name: "Badge icon (status without colour)", group: "Data display", badge: "New",
    desc: "Badge icon adds one shape per status (✓ ✕ clock i ★ –), so colour-blind staff, and anyone in bright sun, can tell ອະນຸມັດແລ້ວ from ຖືກປະຕິເສດ. Word the label as a state, not a verb.",
    file: "packages/ui/src/components/badge.tsx", importLine: 'import { Badge } from "@vks-kit/ui"',
    demo: BadgeIconDemo,
    code: `<Badge variant="success" icon>ອະນຸມັດແລ້ວ</Badge>
<Badge variant="warning" icon={<Hourglass />}>ລໍຖ້າ</Badge>`,
    props: [{ name: "icon", type: "true | ReactNode", desc: "true = the icon for the variant; or your own. Replaces the dot." }],
    notes: ["In a table the badge never gets bigger or bolder than the name beside it."],
  },
  {
    slug: "soft-settings", name: "SettingsSection soft rows", group: "Layout & navigation", badge: "New",
    desc: "Settings cards no longer draw a full-strength line under the header and between every row. Rows are split by one faint line (7%) inset to the text; borders stay for inputs, focus and selection.",
    file: "packages/ui/src/components/settings.tsx", importLine: 'import { SettingsSection, SettingsRow } from "@vks-kit/ui"',
    demo: SoftSettingsDemo,
    code: `<SettingsSection header="ການແຈ້ງເຕືອນ">
  <SettingsRow label="ສຽງ"><Switch … /></SettingsRow>
</SettingsSection>`,
  },
  {
    slug: "field-check", name: "useFieldCheck (errors at the right moment)", group: "Form", badge: "New",
    desc: "No red while someone is still typing: the message shows after they leave the field or press Save, then follows the value live so it disappears the moment it is fixed. checkFields() checks a whole form on submit.",
    file: "packages/ui/src/components/form-dialog.tsx", importLine: 'import { useFieldCheck, checkFields } from "@vks-kit/ui"',
    demo: FieldCheckDemo,
    code: `const phone = useFieldCheck(value, (v) => (v.length < 10 ? "ເບີໂທຕ້ອງມີ 10 ຕົວເລກ" : undefined))
<Field label="ເບີໂທ" error={phone.error}><Input value={value} onChange={…} onBlur={phone.onBlur} invalid={!!phone.error} /></Field>
onSubmit: if (!checkFields(name, phone)) return`,
    props: [
      { name: "useFieldCheck(value, validate)", type: "{ error, onBlur, check, reset }", desc: "validate returns the message or nothing." },
      { name: "checkFields(...fields)", type: "boolean", desc: "Shows every message at once; true only if all are fine." },
    ],
  },
]

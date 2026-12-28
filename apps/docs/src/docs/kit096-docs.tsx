/** 0.9.3: docs entries for the 12 ideas from the shared reels (demos in kit096.tsx, shared with the gallery). */
import { BlurImageDemo, DangerLeftDemo, EarlyUploadDemo, FitTextDemo, HideNavDemo, SearchBusyDemo, SwipeTabsDemo, TextWrapDemo, TopProgressDemo, TouchSizeDemo } from "./kit096"
import type { Doc } from "./types"

export const kit096Docs: Doc[] = [
  {
    slug: "top-progress", name: "TopProgress", group: "Feedback", badge: "New",
    desc: "A thin gold bar along the very top while data loads: it runs to 70% fast, creeps, then finishes when the data lands. A 3 s server call feels shorter than a spinner in the middle. Loads under 150 ms show nothing.",
    file: "packages/ui/src/components/feedback.tsx", importLine: 'import { TopProgress } from "@vks-kit/ui"',
    demo: TopProgressDemo,
    code: `<TopProgress active={loading} />

// or let the shell draw it
<AppShell loading={loading} … />`,
    props: [
      { name: "active", type: "boolean", desc: "true while the request runs." },
      { name: "delay", type: "number", def: "150", desc: "ms before the bar appears; fast answers never flash it." },
      { name: "label", type: "string", def: '"ກຳລັງໂຫລດ"', desc: "Accessible name of the progressbar." },
      { name: "AppShell loading", type: "boolean", desc: "Renders TopProgress for the whole app." },
    ],
    notes: ["Use with cached rows / skeletons, not instead of them: the bar says 'still working', the page still shows something.", "Transform + opacity only. The slow creep is progress meaning (like a progress bar), not decoration. Reduced motion: it jumps."],
  },
  {
    slug: "fit-text", name: "FitText (big numbers)", group: "Data display", badge: "New",
    desc: "A big number that must stay on one line, such as ₭125,000,000 on a 375 px phone: it never wraps and shrinks just enough to fit; the unit beside it keeps its size. KpiHero, KpiStrip and StatCard use it.",
    file: "packages/ui/src/components/data-display.tsx", importLine: 'import { FitText } from "@vks-kit/ui"',
    demo: FitTextDemo,
    code: `<div className="flex items-baseline gap-2">
  <FitText className="text-5xl font-bold tabular-nums">{amount}</FitText>
  <span className="shrink-0">ກີບ</span>
</div>`,
    props: [{ name: "min", type: "number", def: "0.6", desc: "Smallest scale. Below it the end is clipped." }],
    notes: ["Before 0.9.3 the KpiHero unit was pushed past the card edge at phone width (checked on the live docs).", "If even the smallest size does not fit, the end fades out and the full value is the tooltip, so a cut number never looks complete. KpiStrip tiles go down to 0.5; for hundreds of millions in a half-width tile, show a short form (₭ 412.6M) and the full amount on the detail page.", "For names and long words use truncate instead."],
  },
  {
    slug: "search-busy", name: "SearchBox busy", group: "Form", badge: "New",
    desc: "While a server search runs the search icon turns into a spinner, a thin gold line sweeps under the field and an optional line says what is being searched, so nobody types again or thinks nothing matched.",
    file: "packages/ui/src/components/combobox.tsx", importLine: 'import { SearchBox } from "@vks-kit/ui"',
    demo: SearchBusyDemo,
    code: `<SearchBox value={q} onChange={setQ} busy={loading} busyLabel={"ກຳລັງຄົ້ນຫາໃນ " + total + " ລາຍການ…"} />`,
    props: [
      { name: "busy", type: "boolean", desc: "A search is running." },
      { name: "busyLabel", type: "ReactNode", desc: "One short line under the field while busy (role=status). Its row is kept when idle, so nothing jumps." },
    ],
    notes: ["Lite mode drops the sweeping line; the spinner icon still shows."],
  },
  {
    slug: "blur-image", name: "BlurImage", group: "Data display", badge: "New",
    desc: "A photo that may load slowly (patrol evidence on 3G): a tiny preview, or a muted box, shows at once, softly blurred, and the real photo fades in over it. PhotoGrid uses it (LightboxImage.preview).",
    file: "packages/ui/src/components/lightbox.tsx", importLine: 'import { BlurImage } from "@vks-kit/ui"',
    demo: BlurImageDemo,
    code: `<BlurImage src={photo.url} preview={photo.tiny} alt="ປະຕູໜ້າ" className="aspect-square rounded-xl" />

<PhotoGrid images={photos.map((p) => ({ src: p.url, thumb: p.thumb, preview: p.tiny }))} />`,
    props: [
      { name: "src", type: "string", desc: "The real photo. Empty string = not known yet." },
      { name: "preview", type: "string", desc: "Tiny preview (data URL or ~1 KB image)." },
      { name: "imgClassName", type: "string", desc: "Classes for the real <img>." },
    ],
    notes: ["Blur 4 px on a still placeholder, fade 280 ms. Lite mode: no blur."],
  },
  {
    slug: "early-upload", name: "useEarlyUpload", group: "Actions", badge: "New",
    desc: "Starts uploading a photo the moment it is picked, so the wait happens while the guard types the note. Save then only waits for what is left (often nothing). Each file has progress for FileItem; removing one aborts it.",
    file: "packages/ui/src/components/actions.tsx", importLine: 'import { useEarlyUpload } from "@vks-kit/ui"',
    demo: EarlyUploadDemo,
    code: `const up = useEarlyUpload((file, { onProgress, signal }) => uploadPhoto(file, { onProgress, signal }))
<Button onClick={() => pick().then(up.add)}>ຖ່າຍຮູບ</Button>
{up.items.map((u) => <FileItem key={u.id} name={u.file.name} progress={u.progress} onRemove={() => up.remove(u.id)} />)}
async function save() { const ids = await up.settle(); await rpc("saveReport", { note, photos: ids }) }`,
    props: [
      { name: "upload(file, { onProgress, signal })", type: "Promise<T>", desc: "Yours: report 0-100 and honour signal." },
      { name: "items", type: "EarlyUpload<T>[]", desc: "id, file, progress, status (uploading · done · error), result, error." },
      { name: "add / remove / retry / reset", type: "functions", desc: "remove aborts that upload; reset aborts all (use when the form is cancelled)." },
      { name: "settle()", type: "Promise<T[]>", desc: "Waits for the rest, results in the order added; throws if one failed." },
      { name: "busy / failed", type: "boolean", desc: "Any still uploading / any failed." },
    ],
  },
  {
    slug: "hide-nav-on-scroll", name: "BottomNav hideOnScroll", group: "Layout & navigation", badge: "New",
    desc: "On a phone the bottom bar steps aside while you scroll down a long list (more rows on screen) and comes back on any scroll up. AppShell hideNavOnScroll turns it on for the app.",
    file: "packages/ui/src/components/shell.tsx", importLine: 'import { AppShell, BottomNav } from "@vks-kit/ui"',
    demo: HideNavDemo,
    code: `<AppShell hideNavOnScroll … />
<BottomNav hideOnScroll items={items} active={tab} onNavigate={setTab} />`,
    props: [{ name: "hideOnScroll / hideNavOnScroll", type: "boolean", def: "false", desc: "Opt-in." }],
    notes: ["Never hides on short pages (less than 160 px to scroll), at the top, while a sheet or dialog locks the page, or after you change page.", "Moves with the CSS translate property (transform family), 240 ms."],
  },
  {
    slug: "touch-size", name: "44 px on touch screens", group: "Foundations", badge: "New",
    desc: "Small buttons and pickers used to drop to 36 px on any screen 768 px or wider, including touch tablets. They now stay 44 px on every touch screen; only a mouse (pointer: fine) gets the compact size.",
    file: "packages/ui/src/components/button.tsx", importLine: 'import { Button } from "@vks-kit/ui"',
    demo: TouchSizeDemo,
    code: `// in the kit: md:pointer-fine:h-9 instead of md:h-9
<Button size="sm">ອະນຸມັດ</Button>`,
    notes: ["Covers Button sm, ToggleGroup, date pickers, slot picker, Combobox and Pagination. Desktops with a mouse look exactly as before."],
  },
  {
    slug: "swipe-tabs", name: "Tabs swipeable", group: "Layout & navigation", badge: "New",
    desc: "On a touch screen, swipe the panel left/right to move to the next/previous tab; the new panel slides in from that side. The thumb no longer has to reach the tab row at the top.",
    file: "packages/ui/src/components/form.tsx", importLine: 'import { Tabs, TabsList, TabsTrigger, TabsContent } from "@vks-kit/ui"',
    demo: SwipeTabsDemo,
    code: `<Tabs swipeable defaultValue="today">…</Tabs>`,
    props: [{ name: "swipeable", type: "boolean", def: "false", desc: "Opt-in. Works controlled (value + onValueChange) or uncontrolled." }],
    notes: ["Ignored when the touch starts on the tab row, a field, a slider, a map, a canvas, anything that scrolls sideways, or inside data-no-swipe.", "Lite mode: fade instead of slide."],
  },
  {
    slug: "danger-left", name: "FormActions: Delete away from Save", group: "Overlays", badge: "New",
    desc: "On desktop a destructive rare action (more: [{ destructive: true }]) now sits at the far left of the footer, so a red Delete is never a few pixels from Save. The phone layout (⋯ sheet) is unchanged.",
    file: "packages/ui/src/components/form-dialog.tsx", importLine: 'import { FormActions } from "@vks-kit/ui"',
    demo: DangerLeftDemo,
    code: `<FormActions primary={<Button>ບັນທຶກ</Button>} secondary={[<Button variant="outline">ຍົກເລີກ</Button>]}
  more={[{ label: "ລຶບ", icon: <Trash2 />, destructive: true, onPress: remove }]} />`,
  },
  {
    slug: "text-wrap", name: "Text wrap", group: "Foundations", badge: "New",
    desc: "theme.css now gives headings text-wrap: balance and paragraphs text-wrap: pretty, so a heading or short note does not end with one word alone on a line. Lao keeps breaking at word edges; line height stays ≥ 1.5.",
    file: "packages/ui/src/styles/theme.css", importLine: 'import "@vks-kit/ui/theme.css"',
    demo: TextWrapDemo,
    code: `h1, h2, h3, h4, h5, h6 { text-wrap: balance; }
p, li, dd, figcaption, blockquote { text-wrap: pretty; }`,
    notes: ["Browsers without support simply wrap as before."],
  },
]

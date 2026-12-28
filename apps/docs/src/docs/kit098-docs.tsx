/** 0.9.3 (part 3): docs entries for the 12 ideas from 15 YouTube design videos (demos in kit098.tsx, shared with the gallery). */
import { AvatarTagsDemo, ChangedDemo, EmptyDoneDemo, InsightDemo, CardMorphDemo, RecapDemo, RecedeDemo, RowMutedDemo, SearchCollapsedDemo, SlideConfirmDemo, SweepDemo, ToastProgressDemo, OpticalPadDemo, OpticalChevronDemo, OpticalNudgeDemo } from "./kit098"
import type { Doc } from "./types"

export const kit098Docs: Doc[] = [
  {
    slug: "slide-confirm", name: "SlideConfirm", group: "Actions", badge: "New",
    desc: "Slide to confirm, for actions that cannot be taken back and must not fire from a stray tap: send SOS, clock out, submit an inspection. Drag the knob to the end; let go early and it springs back; a still tap nudges it to show the way. It buzzes on confirm, spins while onConfirm runs, and springs back if it throws.",
    file: "packages/ui/src/components/delight.tsx", importLine: 'import { SlideConfirm } from "@vks-kit/ui"',
    demo: SlideConfirmDemo,
    code: `<SlideConfirm label="ເລື່ອນເພື່ອສົ່ງ SOS" doneLabel="ສົ່ງ SOS ແລ້ວ" onConfirm={() => api.sos(siteId)} />
<SlideConfirm tone="primary" label="ເລື່ອນເພື່ອອອກກະ" doneLabel="ອອກກະແລ້ວ" onConfirm={clockOut} />`,
    props: [
      { name: "label", type: "string", desc: "Shown in the track and read out." },
      { name: "doneLabel", type: "string", def: '"ສຳເລັດ"', desc: "Shown once confirmed." },
      { name: "onConfirm", type: "() => void | Promise", desc: "Runs at the end of the slide. Throw to spring back." },
      { name: "tone", type: '"danger" | "primary" | "success"', def: '"danger"', desc: "Colour of the track: danger for SOS, primary for clock-out." },
      { name: "disabled", type: "boolean", desc: "Greyed out; the knob does not move." },
    ],
    notes: ["Keyboard and screen readers: press the knob once, then again within 4 s.", "It stays done; give it a new key to use it again.", "For a confirm with a message and Cancel use ConfirmDialog (holdToConfirm for press and hold)."],
  },
  {
    slug: "sheet-recede", name: "Sheet recede", group: "Overlays", badge: "New",
    desc: "SheetContent recede: while a bottom sheet is open the page behind steps back (92%, rounded top, black around it), like iOS, so it is clear the sheet sits on top. The page is held at its scroll position, so the bottom nav and sticky header stay put.",
    file: "packages/ui/src/components/overlay.tsx", importLine: 'import { Sheet, SheetTrigger, SheetContent } from "@vks-kit/ui"',
    demo: RecedeDemo,
    code: `<SheetContent side="bottom" recede>…</SheetContent>`,
    props: [{ name: "recede", type: "boolean", def: "false", desc: 'side="bottom" only.' }],
    notes: ["The page root is the element with data-recede-root (AppShell sets it) or #root.", "Off in lite mode and with reduced motion: the sheet opens as before."],
  },
  {
    slug: "card-morph", name: "useCardMorph", group: "Layout & navigation", badge: "New",
    desc: "Card → page: the tapped card grows into the header of the page it opens (browser View Transitions), so on a phone you never lose which card you tapped. Name the card and the header the same with morphName(id). Browsers without View Transitions, lite mode and reduced motion just switch pages.",
    file: "packages/ui/src/components/delight.tsx", importLine: 'import { useCardMorph, morphName } from "@vks-kit/ui"',
    demo: CardMorphDemo,
    code: `const morph = useCardMorph()
// list
<button style={{ viewTransitionName: morphName(site.id) }} onClick={() => morph(() => navigate("/sites/" + site.id))}>…</button>
// detail page header
<header style={{ viewTransitionName: morphName(site.id) }}>…</header>`,
    notes: ["Only one element may carry a name at a time: the card on the list, the header on the page.", "The state change inside morph() runs synchronously (flushSync) so the browser sees the new page."],
  },
  {
    slug: "toast-progress", name: "toast.progress", group: "Feedback", badge: "New",
    desc: "One toast that shows how far a batch has got (\"3 / 8\" and a thin gold bar), updated in place by calling again with the same id, and that turns into the success toast (with its buzz) when done reaches total. On slow 3G a guard can see the upload is moving instead of sending again.",
    file: "packages/ui/src/components/toaster.tsx", importLine: 'import { toast } from "@vks-kit/ui"',
    demo: ToastProgressDemo,
    code: `toast.progress("ສົ່ງຮູບລາດຕະເວນ", { id: batchId, done: 3, total: 8, doneTitle: "ສົ່ງຮູບຄົບແລ້ວ" })
// with useEarlyUpload
const up = useEarlyUpload(send)
React.useEffect(() => { toast.progress("ສົ່ງຮູບ", { id: "photos", done: up.items.filter((u) => u.status === "done").length, total: up.items.length }) }, [up.items])`,
    props: [
      { name: "id", type: "string | number", desc: "Same on every call." },
      { name: "done / total", type: "number", desc: "Leave total out while unknown: the toast just spins." },
      { name: "doneTitle", type: "ReactNode", desc: "Title at the end." },
      { name: "description", type: "ReactNode", desc: "Extra line above the bar." },
    ],
  },
  {
    slug: "avatar-tags", name: "AvatarGroup name tags", group: "Data display", badge: "New",
    desc: "AvatarGroup tags: hover (mouse), focus or tap (phone) an avatar and it lifts while a small tilted name tag springs up, with an optional post. A supervisor sees who is on shift without opening it.",
    file: "packages/ui/src/components/data-display.tsx", importLine: 'import { AvatarGroup } from "@vks-kit/ui"',
    demo: AvatarTagsDemo,
    code: `<AvatarGroup tags people={[{ name: "ສົມຊາຍ", sub: "ປະຕູໜ້າ" }, { name: "ນ້ອຍ", sub: "ລານຈອດ" }]} />`,
    props: [{ name: "tags", type: "boolean", def: "false", desc: "Name tags on hover, focus or tap." }, { name: "people[].sub", type: "string", desc: "Second part of the tag." }],
  },
  {
    slug: "search-collapsed", name: "SearchBox collapsed", group: "Form", badge: "New",
    desc: "SearchBox collapsed: a 44 px magnifier in a small phone header; tap it and the field grows out of it and takes focus. Esc, or leaving it empty, shrinks it back. onOpenChange lets the header hide its title while searching.",
    file: "packages/ui/src/components/combobox.tsx", importLine: 'import { SearchBox } from "@vks-kit/ui"',
    demo: SearchCollapsedDemo,
    code: `<header className="flex items-center gap-2">
  {!open && <b className="flex-1">ລາຍງານ</b>}
  <SearchBox collapsed value={q} onChange={setQ} onOpenChange={setOpen} />
</header>`,
    props: [{ name: "collapsed", type: "boolean", desc: "Start as a magnifier button." }, { name: "onOpenChange", type: "(open: boolean) => void", desc: "Told when the field opens or shrinks back." }],
  },
  {
    slug: "sweep-border", name: "SweepBorder", group: "Data display", badge: "New",
    desc: "A light runs round the border of the ONE card that matters (an open SOS, a new feature) a few times, then rests as a tinted edge. Transform only. One per screen at most.",
    file: "packages/ui/src/components/delight.tsx", importLine: 'import { SweepBorder } from "@vks-kit/ui"',
    demo: SweepDemo,
    code: `<SweepBorder><Card>ໃໝ່: ລາຍງານວິດີໂອ</Card></SweepBorder>
<SweepBorder tone="danger" turns={Infinity}>…open SOS…</SweepBorder>`,
    props: [{ name: "turns", type: "number", def: "3", desc: "Infinity for an ongoing alarm." }, { name: "tone", type: '"gold" | "danger"', def: '"gold"', desc: "danger for an alarm." }],
    notes: ["No moving light in lite mode or with reduced motion: just the tinted edge."],
  },
  {
    slug: "use-changed", name: "useChanged", group: "Data display", badge: "New",
    desc: "Shows what just changed after a background refresh. useChanged compares each load with the last; DataTable changed= gives those rows one soft gold glow, and ChangeDot marks them until the person has looked. Nothing is marked on the first load.",
    file: "packages/ui/src/components/delight.tsx", importLine: 'import { useChanged, ChangeDot, DataTable } from "@vks-kit/ui"',
    demo: ChangedDemo,
    code: `const ch = useChanged(rows, (r) => r.id, (r) => r.inn + "/" + r.need)
<DataTable rows={rows} rowKey={(r) => r.id} changed={ch.flash} onRowClick={(r) => ch.seen(r.id)} columns={[
  { key: "site", header: "ສະຖານທີ່", cell: (r) => <>{r.site}<ChangeDot show={ch.unseen.has(r.id)} /></> }, …]} />`,
    props: [
      { name: "useChanged(rows, key, sig)", type: "→ { flash, unseen, seen, clear }", desc: "sig = the fields that matter, as a string." },
      { name: "DataTable changed", type: "ReadonlySet<string>", desc: "Row keys that glow once." },
      { name: "ChangeDot show", type: "boolean", desc: "From ch.unseen.has(key)." },
    ],
    notes: ["For a number that should roll to its new value use NumberTicker in the cell."],
  },
  {
    slug: "insight", name: "Insight", group: "Data display", badge: "New",
    desc: "One sentence under a chart, KPI or table that says what the numbers mean and what to do next, with one action. The dashboards people remember do this; the app writes the sentence, the kit gives it one calm look.",
    file: "packages/ui/src/components/delight.tsx", importLine: 'import { Insight } from "@vks-kit/ui"',
    demo: InsightDemo,
    code: `<Insight action="ເບິ່ງ" onAction={() => open("crowne")}><b>ໂຮງແຮມ Crowne</b> ຊ້າ 5 ຈາກ 7 ຄັ້ງ, ຫຼັງປ່ຽນກະເຊົ້າເປັນ 06:00.</Insight>`,
    props: [{ name: "action / onAction", type: "string / () => void", desc: "The one next step." }, { name: "tone", type: '"gold" | "danger" | "info"', def: '"gold"', desc: "Colour of the line." }, { name: "icon", type: "ReactNode", def: "Sparkles", desc: "Replaces the sparkle." }],
  },
  {
    slug: "shift-recap", name: "ShiftRecap", group: "Feedback", badge: "New",
    desc: "A small win at the end of a shift or patrol round: a gold ring closes on done / total, up to 3 facts rise in, and an optional streak (\"ເຂົ້າກະກົງເວລາ 14 ມື້ຕິດ\") gives a reason to be on time tomorrow. Show it once after clock-out.",
    file: "packages/ui/src/components/delight.tsx", importLine: 'import { ShiftRecap } from "@vks-kit/ui"',
    demo: RecapDemo,
    code: `<ShiftRecap title="ກະກາງຄືນສຳເລັດ" done={12} total={12} facts={["ຈຸດກວດ 12/12 · ກົງເວລາທຸກຈຸດ"]} streak="ເຂົ້າກະກົງເວລາ 14 ມື້ຕິດ" action="ປິດ" onAction={close} />`,
    props: [{ name: "done / total", type: "number", desc: "Ring and percent; a check when done = total." }, { name: "facts", type: "ReactNode[]", desc: "Up to 3." }, { name: "streak", type: "ReactNode", desc: "One gold line, e.g. on-time days in a row." }, { name: "action / onAction", type: "string / () => void", desc: "The one next step." }],
  },
  {
    slug: "empty-done", name: "Empty tone=\"done\"", group: "Feedback", badge: "New",
    desc: "When a list is empty because the work is finished (all checkpoints scanned, all paid), it should not look like \"no data\": a green orb, the check pops once, no dashed frame, and the next step as the hint.",
    file: "packages/ui/src/components/feedback.tsx", importLine: 'import { Empty } from "@vks-kit/ui"',
    demo: EmptyDoneDemo,
    code: `<Empty tone="done" title="ກວດຄົບທຸກຈຸດແລ້ວ" hint="ຮອບຕໍ່ໄປ 02:00" />`,
    props: [{ name: "tone", type: '"empty" | "done"', def: '"empty"', desc: "done = finished work, not missing data." }],
  },
  {
    slug: "row-muted", name: "DataTable rowMuted", group: "Data display", badge: "New",
    desc: "Rows that need no attention (staff who left, closed sites, finished shifts) fade to 55%, still readable and tappable, so the active ones stand out. Works in table, rows and cards view. Pair with a Badge for the status.",
    file: "packages/ui/src/components/data-table.tsx", importLine: 'import { DataTable } from "@vks-kit/ui"',
    demo: RowMutedDemo,
    code: `<DataTable rows={staff} rowKey={(r) => r.id} columns={cols} rowMuted={(r) => r.status === "left"} />`,
    props: [{ name: "rowMuted", type: "(row) => boolean", desc: "True = fade this row to 55%." }],
  },
  {
    slug: "optical-alignment", name: "Optical alignment", group: "Foundations", badge: "New",
    desc: "Centred by the numbers is not centred to the eye: an icon carries empty space in its box, and lopsided shapes (play, download, arrows) have their weight off to one side. Three kit-wide fixes: a Button with an icon at one end gets less padding on that side (automatic), dropdown chevrons sit 10 px from the edge, and optical= nudges a lopsided icon in an icon-only button or Fab toward where it looks centred.",
    file: "packages/ui/src/components/button.tsx", importLine: 'import { Button, IconButton, Fab } from "@vks-kit/ui"',
    demo: OpticalPadDemo,
    code: `<Button><Save />ບັນທຶກ</Button>                 // 16 px on the icon side, 20 on the text side: automatic
<Button className="px-6"><Save />ບັນທຶກ</Button>  // your own padding wins
<Button size="icon" className="rounded-full" optical="play" aria-label="ຫຼິ້ນ"><Play /></Button>
<Fab icon={<Send />} label="ສົ່ງ" optical="send" />`,
    examples: [
      { id: "chevrons", title: "Dropdown chevrons: Select and Combobox (12 px text side, 10 px chevron side)", demo: OpticalChevronDemo, code: `<SelectTrigger>…</SelectTrigger>   // nothing to change` },
      { id: "nudge", title: "optical nudge: play, down, send, right", demo: OpticalNudgeDemo, code: `<Button size="icon" optical="down" aria-label="ດາວໂຫລດ"><Download /></Button>` },
    ],
    props: [
      { name: "Button optical", type: '"play" | "down" | "send" | "right"', desc: "Moves the icon 4-7% of its size: play right, down up, send up-right, right right." },
      { name: "Fab optical", type: "same", desc: "Same nudge for the floating button." },
    ],
    notes: ["An icon here = a child element with no children of its own (<Save />); a <span>label</span> is text.", "Icon-only buttons (size=\"icon\") and buttons with your own p-/px-/pl-/pr- class keep their padding."],
  },
]

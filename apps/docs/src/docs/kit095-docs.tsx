/** 0.9.2: docs entries for the high-craft transitions (demos in kit095.tsx, shared with the gallery). */
import { CornersDemo, RevealDemo, ShimmerDemo, StackDemo, SwapBitsDemo, SwapSaveDemo } from "./kit095"
import type { Doc } from "./types"

const MK = "packages/ui/src/components/motion-kit.tsx"

export const kit095Docs: Doc[] = [
  {
    slug: "swap-text", name: "SwapText & IconSwap", group: "Feedback", badge: "New",
    desc: "A label or icon that changes state in place: the new one slides (text) or pops (icon) out of a soft blur. SubmitButton uses it for ບັນທຶກ → ກຳລັງບັນທຶກ… → ບັນທຶກແລ້ວ.",
    file: MK, importLine: 'import { SwapText, IconSwap, SubmitButton } from "@vks-kit/ui"',
    demo: SwapBitsDemo,
    code: `<Button className="min-w-36" onClick={next}><SwapText>{step}</SwapText></Button>
<Button size="icon" aria-label="ໂໝດມືດ" onClick={toggle}><IconSwap state={dark}>{dark ? <Moon /> : <Sun />}</IconSwap></Button>`,
    examples: [{ id: "submit", title: "SubmitButton pendingLabel → doneLabel", note: "doneLabel shows for 1.6 s after the action finished. Pass it only when the action succeeded.", demo: SwapSaveDemo,
      code: `<SubmitButton pendingLabel="ກຳລັງບັນທຶກ…" doneLabel={error ? undefined : "ບັນທຶກແລ້ວ"}>ບັນທຶກ</SubmitButton>` }],
    props: [
      { name: "SwapText: children", type: "string | number | ReactNode", desc: "A string/number re-animates when it changes; for other nodes give the parent a key." },
      { name: "IconSwap: state", type: "string | number | boolean", desc: "Changes with the icon; a new value replays the pop." },
    ],
    notes: ["240 ms, blur ≤ 4 px (Motion rule 05). Lite tier: plain fade + slide. Reduced motion: no animation.", "Keep the parent's width fixed (Button already does, or min-w-*) so the swap does not shift the layout."],
  },
  {
    slug: "reveal", name: "Reveal (skeleton → content)", group: "Feedback", badge: "New",
    desc: "When data replaces a skeleton, the rows come into focus one after another, 40 ms apart, first 8 only, instead of one hard cut.",
    file: MK, importLine: 'import { Reveal } from "@vks-kit/ui"',
    demo: RevealDemo,
    code: `{loading ? <SkeletonList rows={5} /> : (
  <Reveal className="divide-y rounded-xl border bg-card">
    {staff.map((s) => <Row key={s.id} … />)}
  </Reveal>
)}`,
    props: [{ name: "as", type: '"div" | "ul" | "ol" | "tbody" | "section"', def: '"div"', desc: "Element to render; every direct child is revealed." }],
    notes: ["Only on the first paint of fresh data. With Instant data (cached first) the cached rows paint at once; do not reveal on every background refresh.", "Never wrap a long virtualised list: rows 9+ appear together."],
  },
  {
    slug: "shimmer-text", name: "ShimmerText", group: "Feedback", badge: "New",
    desc: "A light band sweeps across words that mean 'working now' (ກຳລັງ sync…). SyncStatus uses it while syncing.",
    file: MK, importLine: 'import { ShimmerText } from "@vks-kit/ui"',
    demo: ShimmerDemo,
    code: `<Badge variant="warning"><ShimmerText>ກຳລັງສົ່ງ 12 ລາຍການ…</ShimmerText></Badge>
<SyncStatus queued={12} syncing />   // title shimmers by itself`,
    props: [{ name: "active", type: "boolean", def: "true", desc: "false = plain text (keep the element, stop the sweep)." }],
    notes: ["A loop, so the lite tier and reduced motion turn it off and show plain text."],
  },
  {
    slug: "card-stack", name: "CardStack", group: "Data display", badge: "New",
    desc: "A few alerts sit as one compact pile and fan out into a list on hover or keyboard focus; on touch a tap toggles it.",
    file: MK, importLine: 'import { CardStack } from "@vks-kit/ui"',
    demo: StackDemo,
    code: `<CardStack label="3 ແຈ້ງເຕືອນ">
  {alerts.map((a) => <Card key={a.id}>…</Card>)}
</CardStack>`,
    props: [
      { name: "step", type: "number", def: "76", desc: "Distance between cards when fanned (card height + gap), px." },
      { name: "label", type: "string", desc: "Accessible name of the group." },
    ],
    notes: ["Up to 3 cards show in the pile; more are hidden until it opens.", "When it fans out on hover it covers what is below for a moment (like a popover); a tap / Enter keeps it open and pushes the content down."],
  },
  {
    slug: "corners", name: "Squircle & concentric corners", group: "Data display", badge: "New",
    desc: "Buttons, cards, fields and menus get squircle corners where the browser supports corner-shape (Chrome/Android); others keep the plain radius. Inside a padded box use inner radius = outer − padding.",
    file: "packages/ui/src/styles/animations.css", importLine: 'import { Card, Button } from "@vks-kit/ui"   // .vks-squircle · .vks-inner-r',
    demo: CornersDemo,
    code: `<div className="vks-squircle rounded-[20px] p-3" style={{ "--r": "20px", "--p": "12px" }}>
  …
  <Button className="vks-inner-r">ເບິ່ງລາຍລະອຽດ</Button>   {/* 20 − 12 = 8 px */}
</div>`,
    props: [
      { name: ".vks-squircle", type: "class", desc: "corner-shape: squircle inside @supports. Already on Button, Card, fields and menus/selects/popovers." },
      { name: ".vks-inner-r", type: "class", desc: "border-radius = var(--r) − var(--p) (min 4 px). Set --r and --p on the parent." },
    ],
    notes: ["Same radius inside and out pinches the gap at the corners; that is the one thing to avoid."],
  },
]

/** Docs entries for SweepReveal, ProgressButton and initInterruptible (demos in motion-three.tsx, shared with the gallery). */
import { InterruptibleDemo, ProgressButtonDemo, SweepRevealDemo } from "./motion-three"
import type { Doc } from "./types"

export const motionThreeDocs: Doc[] = [
  {
    slug: "sweep-reveal", name: "SweepReveal (first load)", group: "Feedback", badge: "New",
    desc: "On the first load, one soft light crosses the skeleton from the top right to the bottom left, and the content takes its place behind it. Once only, never on a refresh.",
    file: "packages/ui/src/components/motion-kit.tsx", importLine: 'import { SweepReveal } from "@vks-kit/ui"',
    demo: SweepRevealDemo,
    code: `<SweepReveal loading={!data} skeleton={<SkeletonCard />}>
  {() => <StaffCard person={data!} />}
</SweepReveal>`,
    props: [
      { name: "loading", type: "boolean", desc: "true until the first data is there." },
      { name: "skeleton", type: "ReactNode", desc: "The placeholder, about as tall as the content, so the page does not jump." },
      { name: "children", type: "ReactNode | () => ReactNode", desc: "The content. A function is only called once there is data." },
    ],
    notes: [
      "Use it once per screen, on the main card or list. Two lights at once compete.",
      "Data there from the start (cached first) shows at once. A later refresh keeps the content and does not sweep; change the key for a new first load.",
      "0.9 s, transform only: longer than the usual 400 ms, because it runs once per screen and blocks nothing. Lite mode: a short fade without the light. Reduced motion: it just appears.",
      "For rows that come in one by one use Reveal instead.",
    ],
  },
  {
    slug: "progress-button", name: "ProgressButton", group: "Actions", badge: "New",
    desc: "The upload button becomes its own progress bar: it fills as the file goes up, then shows a tick, or turns red and offers another try. The width never changes.",
    file: "packages/ui/src/components/progress-button.tsx", importLine: 'import { ProgressButton, type ProgressState } from "@vks-kit/ui"',
    demo: ProgressButtonDemo,
    code: `const up = useEarlyUpload(uploadPhoto)
const file = up.items[0]

<ProgressButton
  state={!file ? "idle" : file.status === "uploading" ? "busy" : file.status}
  progress={file?.progress}
  onClick={() => pick().then(up.add)}
  onRetry={() => up.retry(file)}>
  <Upload />ອັບໂຫຼດເອກະສານ
</ProgressButton>`,
    props: [
      { name: "state", type: '"idle" | "busy" | "done" | "error"', def: '"idle"', desc: "What the button shows. You decide when done goes back to idle." },
      { name: "progress", type: "number", desc: "Real progress 0-100. Leave it out when unknown: the button then shows a spinner, never a made-up bar." },
      { name: "busyLabel / doneLabel / errorLabel", type: "ReactNode", def: '"ກຳລັງອັບໂຫຼດ" / "ອັບໂຫຼດແລ້ວ" / "ລອງໃໝ່"', desc: "The label in each state; the percentage is added to busyLabel." },
      { name: "onRetry", type: "() => void", desc: "Tap in the error state. Default: onClick." },
      { name: "variant", type: '"default" | "action"', def: '"default"', desc: "Navy or green. Size, className and the rest are the same as Button." },
    ],
    notes: [
      "One file or one job per button. For several files show FileItem rows instead.",
      "fetch() gives no upload progress: use XMLHttpRequest upload.onprogress, or useEarlyUpload with it.",
      "A second tap while it runs does nothing, and the button keeps the focus. Screen readers get a progressbar and hear done or failed.",
    ],
  },
  {
    slug: "interruptible", name: "Interruptible open and close", group: "Overlays", badge: "New",
    desc: "Close a sheet, dialog or menu while it is still opening and it turns round from where it is, instead of jumping to fully open first. One line per app, no change to any screen.",
    file: "packages/ui/src/lib/interruptible.ts", importLine: 'import { initInterruptible } from "@vks-kit/ui"',
    demo: InterruptibleDemo,
    code: `import { initInterruptible, initPerf } from "@vks-kit/ui"

initPerf()
initInterruptible()   // next to it, before the first render`,
    props: [{ name: "initInterruptible()", type: "() => void", desc: "Turns it on for the whole app. Returns a function that turns it off." }],
    notes: [
      "Covers what opens with the kit's own movement: Dialog, Sheet, Drawer, Popover, Menu, Select, Tooltip, Accordion and the dimmed background.",
      "Nothing changes for an open or a close that is left to finish. Without the call an app behaves as before.",
      "The way back is shorter when the sheet was only part of the way up, never under 40 % of the normal time.",
      "Old browsers without the Web Animations API (Chrome before 84, Safari before 14) keep the old behaviour.",
    ],
  },
]

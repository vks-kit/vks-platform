/** Movement parts: demos (shared with the gallery) and docs entries. */
import * as React from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, AnimatedList, Button, CopyButton, NumberTicker, StepSlide, ToggleGroup, ToggleGroupItem, toast } from "@vks-kit/ui"
import { ArrowLeft, ArrowRight, Trash2 } from "@vks-kit/ui/icons"
import type { Doc } from "./types"

const PEOPLE = [
  { id: "1", name: "ຄຳຫຼ້າ ຕົວຢ່າງ", year: 2021, night: false },
  { id: "2", name: "ນິດ ຕົວຢ່າງ", year: 2019, night: true },
  { id: "3", name: "ສີສຸກ ຕົວຢ່າງ", year: 2023, night: false },
  { id: "4", name: "ບຸນມີ ຕົວຢ່າງ", year: 2018, night: true },
  { id: "5", name: "ແກ້ວຕາ ຕົວຢ່າງ", year: 2020, night: true },
]

export function AnimatedListDemo() {
  const [sort, setSort] = React.useState("name"), [shift, setShift] = React.useState("all"), [gone, setGone] = React.useState<string[]>([])
  const items = PEOPLE.filter((p) => !gone.includes(p.id) && (shift === "all" || p.night === (shift === "night")))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name, "lo") : a.year - b.year))
  const del = (id: string, name: string) => {
    setGone((g) => [...g, id])
    toast.success("ລຶບແລ້ວ · " + name, { duration: 8000, action: { label: "ຍົກເລີກ", onClick: () => setGone((g) => g.filter((x) => x !== id)) } })
  }
  return (
    <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)] gap-2">
      <ToggleGroup type="single" value={sort} onValueChange={(v) => v && setSort(v)} aria-label="ລຽງ">
        <ToggleGroupItem value="name">ລຽງຕາມຊື່</ToggleGroupItem><ToggleGroupItem value="year">ລຽງຕາມວັນເຂົ້າ</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" value={shift} onValueChange={(v) => v && setShift(v)} aria-label="ກະ">
        <ToggleGroupItem value="all">ທັງໝົດ</ToggleGroupItem><ToggleGroupItem value="day">ກາງເວັນ</ToggleGroupItem><ToggleGroupItem value="night">ກາງຄືນ</ToggleGroupItem>
      </ToggleGroup>
      <AnimatedList items={items} getKey={(p) => p.id} label="ຄົນ" className="rounded-xl border" rowClassName="border-b bg-card first:rounded-t-[11px] last:rounded-b-[11px] last:border-b-0"
        render={(p) => <div className="flex min-h-14 items-center gap-2 pl-3 pr-1">
          <span className="min-w-0 flex-1 leading-normal"><b className="block truncate text-sm">{p.name}</b><span className="text-xs text-muted-foreground">ເຂົ້າ {p.year} · {p.night ? "18:00–06:00" : "06:00–18:00"}</span></span>
          <Button variant="ghost" size="icon" aria-label={"ລຶບ " + p.name} onClick={() => del(p.id, p.name)}><Trash2 /></Button>
        </div>} />
    </div>
  )
}

const STEPS = ["ເລືອກຄົນ", "ວັນສຸດທ້າຍ", "ຄືນເຄື່ອງ", "ກວດ ແລະ ບັນທຶກ"]
export function StepSlideDemo() {
  const [step, setStep] = React.useState(0)
  return (
    <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)] gap-3">
      <StepSlide step={step}><div className="rounded-xl border bg-card p-4 leading-normal"><p className="text-xs text-muted-foreground">ຂັ້ນຕອນ {step + 1} ຈາກ {STEPS.length}</p><p className="text-lg font-bold">{STEPS[step]}</p></div></StepSlide>
      <div className="flex justify-between gap-2">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft />ກັບ</Button>
        <Button disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>ຕໍ່ໄປ<ArrowRight /></Button>
      </div>
    </div>
  )
}

/** Parts the kit already had, shown next to the new ones. */
export function AlreadyHereDemo() {
  const [n, setN] = React.useState(208900000)
  return (
    <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex items-center justify-between gap-2"><NumberTicker mode="pop" value={n} className="text-2xl font-bold" />
        <Button variant="outline" onClick={() => setN((v) => (v === 208900000 ? 227800000 : 208900000))}>ປ່ຽນເດືອນ</Button></div>
      <div className="flex items-center justify-between gap-2 text-sm"><span className="tabular-nums">020 0000 0007</span><CopyButton value="020 0000 0007" label="ກ໊ອບປີ້" /></div>
      <Accordion type="single" collapsible><AccordionItem value="a"><AccordionTrigger>ລາຍລະອຽດ</AccordionTrigger><AccordionContent>ຈຸດຕົວຢ່າງ 01 · 06:00–18:00</AccordionContent></AccordionItem></Accordion>
    </div>
  )
}

export const motionDocs: Doc[] = [
  {
    slug: "animated-list", name: "AnimatedList", group: "Data display", badge: "New",
    desc: "A short list whose rows glide when sorted or filtered, slide away when removed and come back on undo.",
    file: "packages/ui/src/components/animated-list.tsx", importLine: 'import { AnimatedList, leavingRows, type AnimatedListProps } from "@vks-kit/ui"',
    demo: AnimatedListDemo,
    code: `<AnimatedList items={rows} getKey={(x) => x.id} label="ໃບເຕືອນ"
  rowClassName="border-b bg-card" render={(x) => <Row {...x} />} />`,
    props: [
      { name: "items / getKey / render", type: "T[] / (item) => string / (item, i) => node", desc: "The rows. The key must stay the same for the same thing, or it counts as removed and added." },
      { name: "as", type: '"ul" | "ol" | "div"', def: '"ul"', desc: "Element of the list." },
      { name: "rowClassName", type: "string", desc: "Classes of every row; give it a background." },
    ],
    notes: ["Over 60 rows, lite mode and reduced motion change at once.", "Not for table rows: DataTable draws its own.", "For dragging rows into order use SortableList."],
  },
  {
    slug: "step-slide", name: "StepSlide", group: "Layout & navigation", badge: "New",
    desc: "The Wizard's slide for step windows you build yourself: forward comes from the right, back from the left.",
    file: "packages/ui/src/components/wizard.tsx", importLine: 'import { StepSlide } from "@vks-kit/ui"',
    demo: StepSlideDemo,
    code: `<StepSlide step={step}>{step === 0 ? <PickPerson /> : <LastDay />}</StepSlide>`,
    props: [{ name: "step", type: "number", desc: "The page shown. A higher number slides forward, a lower one back." }],
    notes: ["Wizard already uses it: do not wrap a Wizard in it."],
  },
]

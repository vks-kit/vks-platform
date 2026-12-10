/**
 * 0.9 (K3) demos: C1–C9, the HR mockup's working parts as new kit parts. Shared by the docs entries (kit093 docs) and the
 * gallery (#/more → "0.9 · HR options", K3).
 */
import * as React from "react"
import {
  AmountChecklist, Badge, Button, Chip, ControlRow, Dialog, DialogTrigger, DialogSidePane, EmptyGap, Field, FilterChips, FilterPopover, FormActions,
  FormDialogContent, FormProgressFooter, GapJump, IconButton, Input, ListManager, PersonPicker, SearchBox, TenureTrack, ToggleGroup, ToggleGroupItem,
  amountDiffers, amountTotal, emptyAmountValue, formProgress, moveItem, toast,
  type AmountItem, type AmountValue, type FilterGroup, type FilterValue, type ListItem, type PersonPickerItem,
} from "@vks-kit/ui"
import { LayoutGrid, List, MoreHorizontal, Save } from "@vks-kit/ui/icons"

const st = (s: "active" | "notice" | "left") => s === "active" ? <Badge variant="success">ເຮັດວຽກ</Badge> : s === "notice" ? <Badge variant="warning">ແຈ້ງອອກ</Badge> : <Badge>ອອກແລ້ວ</Badge>
export const PEOPLE: PersonPickerItem[] = [
  { id: "1", name: "ສົມພອນ ພົມມະວົງ", code: "VKS0412", sub: "ທະນາຄານ ກ · ກະເຊົ້າ", chip: st("active"), keywords: "020 5512 3456" },
  { id: "2", name: "ບົວລະພາ ແກ້ວມະນີ", code: "VKS0518", sub: "ໂຮງແຮມ ຂ · ກະແລງ", chip: st("notice") },
  { id: "3", name: "ຄຳພັນ ສີສຸວັນ", code: "VKS0233", sub: "ສູນການຄ້າ ວຽງຈັນ · ກະເຊົ້າ", chip: st("active") },
  { id: "4", name: "ດາວເຮືອງ ວົງສາ", code: "VKS0731", sub: "ທະນາຄານ ກ · ກະດຶກ", chip: st("active") },
  { id: "5", name: "ສົມສັກ ອິນທະວົງ", code: "VKS0102", sub: "ຫ້ອງການ · ບັນຊີ", chip: st("left"), disabled: true },
  { id: "6", name: "ນ້ອຍ ສີສະຫວັດ", code: "VKS0655", sub: "ໂຮງງານເບຍລາວ · ກະແລງ", chip: st("active") },
]

/** C1: search-first person picker (list only while typing) → chosen-person card. */
export function PersonPickerDemo() {
  const [id, setId] = React.useState<string | null>(null)
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Field label="ເລືອກຍາມ" htmlFor="k3-pk"><PersonPicker id="k3-pk" people={PEOPLE} value={id} onChange={setId} wait={<>ເລືອກພະນັກງານກ່ອນ · ລາຍລະອຽດຈະສະແດງຢູ່ນີ້</>} /></Field>
      <code className="text-xs text-muted-foreground">value = {JSON.stringify(id)}</code>
    </div>
  )
}

/** C2 + C3: an lg dialog with the form ‖ preview pane and the progress footer (ລາອອກ-like). */
export function SidePaneDialogDemo({ defaultOpen }: { defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(!!defaultOpen)
  const [who, setWho] = React.useState<string | null>(null), [day, setDay] = React.useState(""), [why, setWhy] = React.useState(""), [note, setNote] = React.useState("")
  const items = [
    { label: "ເລືອກຍາມ", id: "k3-sp-who", missing: !who },
    { label: "ມື້ສຸດທ້າຍ", id: "k3-sp-day", missing: !day },
    { label: "ເຫດຜົນ", id: "k3-sp-why", missing: !why.trim() },
  ]
  const p = formProgress(items), person = PEOPLE.find((x) => x.id === who)
  const preview = (
    <div className="grid gap-3">
      <div className="rounded-2xl border bg-card p-4">
        <div className="text-xs font-semibold text-muted-foreground">ຈະບັນທຶກ</div>
        <div className="mt-1 text-base font-bold leading-normal">{person ? person.name : "ເລືອກຍາມ"}</div>
        <div className="text-sm leading-normal text-muted-foreground">{day ? "ມື້ສຸດທ້າຍ " + day : "ມື້ສຸດທ້າຍ —"}</div>
      </div>
      <div className="rounded-2xl border bg-card p-4"><TenureTrack start="2026-09-10" end={day && /^\d{4}-\d\d-\d\d$/.test(day) ? day : undefined} today="2026-12-10"
        points={[{ date: "2026-09-10", label: "ເລີ່ມ", kind: "start" }, ...(day && /^\d{4}-\d\d-\d\d$/.test(day) ? [{ date: day, label: "ມື້ສຸດທ້າຍ", kind: "end" as const }] : []), { date: "2026-12-09", label: "ຄົບ 3 ເດືອນ", kind: "mark" }]} /></div>
      {Array.from({ length: 4 }, (_, i) => <p key={i} className="rounded-xl border bg-card p-3 text-sm leading-normal text-muted-foreground">ແຖວຕົວຢ່າງ {i + 1} · ເນື້ອໃນຍາວ ເພື່ອໃຫ້ພາກນີ້ເລື່ອນໄດ້ເອງ</p>)}
    </div>
  )
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline">ເປີດ ລາອອກ (lg + ຕົວຢ່າງ)</Button></DialogTrigger>
      <FormDialogContent size="lg" title="ລາອອກ" description="ຟອມຊ້າຍ · ຕົວຢ່າງຂວາ (≥ 980 px)"
        footer={<div className="flex w-full flex-col gap-2 md:flex-row md:items-center">
          <FormProgressFooter items={items} okText="ພ້ອມບັນທຶກ · ລາອອກ" />
          <div className="md:shrink-0"><FormActions primary={<Button disabledReason={p.reason} onBlockedPress={() => document.getElementById(p.missing[0]?.id ?? "")?.focus()} onClick={() => { toast.success("ບັນທຶກແລ້ວ"); setOpen(false) }}><Save />ບັນທຶກ</Button>} /></div>
        </div>}>
        <DialogSidePane preview={preview}>
          <div className="grid gap-4">
            <Field label="ເລືອກຍາມ" htmlFor="k3-sp-who"><PersonPicker id="k3-sp-who" people={PEOPLE} value={who} onChange={setWho} /></Field>
            <Field label="ມື້ສຸດທ້າຍ" htmlFor="k3-sp-day" hint="yyyy-mm-dd"><Input id="k3-sp-day" value={day} onChange={(e) => setDay(e.target.value)} placeholder="2026-12-15" /></Field>
            <Field label="ເຫດຜົນ" htmlFor="k3-sp-why"><Input id="k3-sp-why" value={why} onChange={(e) => setWhy(e.target.value)} /></Field>
            <Field label="ໝາຍເຫດ" htmlFor="k3-sp-note" optional><Input id="k3-sp-note" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            {Array.from({ length: 6 }, (_, i) => <Field key={i} label={"ຂໍ້ມູນເພີ່ມ " + (i + 1)} htmlFor={"k3-sp-x" + i} optional><Input id={"k3-sp-x" + i} /></Field>)}
          </div>
        </DialogSidePane>
      </FormDialogContent>
    </Dialog>
  )
}

/** C2 alone: the footer line under a short form. */
export function ProgressFooterDemo() {
  const [a, setA] = React.useState(""), [b, setB] = React.useState(""), [c, setC] = React.useState("")
  const items = [{ label: "ຊື່", id: "k3-pf-a", missing: !a.trim() }, { label: "ເບີໂທ", id: "k3-pf-b", missing: !b.trim() }, { label: "ບ້ານ", id: "k3-pf-c", missing: !c.trim() }, { label: "ເມືອງ", id: "k3-pf-d", missing: true }]
  const p = formProgress(items)
  return (
    <div className="grid w-full max-w-2xl gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="ຊື່" htmlFor="k3-pf-a"><Input id="k3-pf-a" value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="ເບີໂທ" htmlFor="k3-pf-b"><Input id="k3-pf-b" value={b} onChange={(e) => setB(e.target.value)} /></Field>
        <Field label="ບ້ານ" htmlFor="k3-pf-c"><Input id="k3-pf-c" value={c} onChange={(e) => setC(e.target.value)} /></Field>
        <Field label="ເມືອງ" htmlFor="k3-pf-d"><Input id="k3-pf-d" placeholder="(ຕົວຢ່າງ: ຍັງວ່າງສະເໝີ)" /></Field>
      </div>
      <div className="flex items-center gap-2 rounded-2xl border bg-card px-4 py-3">
        <FormProgressFooter items={items} />
        <Button disabledReason={p.reason} className="shrink-0"><Save />ບັນທຶກ</Button>
      </div>
    </div>
  )
}

/** C4 + C5: the list control row with the filter popover and active chips. */
const GROUPS: FilterGroup[] = [
  { key: "st", title: "ສະຖານະ", options: [{ value: "a", label: "ເຮັດວຽກ", count: 182, dot: "bg-success" }, { value: "n", label: "ແຈ້ງອອກ", count: 9, dot: "bg-warning" }, { value: "l", label: "ອອກແລ້ວ", count: 40 }] },
  { key: "ty", title: "ປະເພດ", multiple: true, options: [{ value: "r", label: "ຍາມປະຈຳ", count: 150 }, { value: "s", label: "ໂຕໜູນ", count: 32 }, { value: "o", label: "ຫ້ອງການ", count: 21 }] },
  { key: "si", title: "ຈຸດ", placeholder: "ຄົ້ນຫາ ຈຸດ", options: ["ທະນາຄານ ກ", "ໂຮງແຮມ ຂ", "ສູນການຄ້າ ວຽງຈັນ", "ໂຮງງານເບຍລາວ", "ສະໜາມບິນ ວັດໄຕ", "ສະຖານທູດ ຄ", "ໂຮງໝໍ ມິດຕະພາບ", "ຕະຫຼາດເຊົ້າ"].map((s, i) => ({ value: "s" + i, label: s, count: 8 + i * 3, search: s })) },
]
export function ControlRowDemo() {
  const [q, setQ] = React.useState(""), [quick, setQuick] = React.useState<string[]>([]), [v, setV] = React.useState<FilterValue>({ st: [], ty: [], si: [] }), [view, setView] = React.useState("list")
  const chips = GROUPS.flatMap((g) => (v[g.key] ?? []).map((x) => ({ g, o: g.options.find((o) => o.value === x)! })))
  return (
    <div className="grid w-full min-w-0 gap-3">
      <ControlRow
        lead={<ToggleGroup type="single" variant="segmented" value={view} onValueChange={(x) => x && setView(x)} aria-label="ມຸມມອງ"><ToggleGroupItem value="list" aria-label="ລາຍການ"><List /></ToggleGroupItem><ToggleGroupItem value="grid" aria-label="ບັດ"><LayoutGrid /></ToggleGroupItem></ToggleGroup>}
        search={<SearchBox value={q} onChange={setQ} placeholder="ຊື່, ລະຫັດ ຫຼື ເບີໂທ" />}
        quick={<FilterChips multiple value={quick} onChange={setQuick} options={[{ value: "today", label: "ເລີ່ມມື້ນີ້" }, { value: "warn", label: "ມີໃບເຕືອນ" }]} />}
        filter={<FilterPopover groups={GROUPS} value={v} onChange={setV} />}
        count={<><b>231</b> ຄົນ</>}
        end={<IconButton label="ເພີ່ມເຕີມ" icon={<MoreHorizontal />} />} />
      {chips.length > 0 && <div role="group" aria-label="ຕົວກອງທີ່ເປີດຢູ່" className="flex flex-wrap items-center gap-2">
        {chips.map(({ g, o }) => <Chip key={g.key + o.value} onRemove={() => setV({ ...v, [g.key]: v[g.key].filter((x) => x !== o.value) })}>{o.label}</Chip>)}
        <Button variant="ghost" size="sm" onClick={() => setV({ st: [], ty: [], si: [] })}>ລ້າງ</Button></div>}
    </div>
  )
}

/** C6: optional fields marked while empty + the one jump button. */
export function EmptyGapDemo() {
  const [v, setV] = React.useState<Record<string, string>>({ name: "ສົມພອນ", phone: "", village: "", skill: "" })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value })
  const items = [{ id: "k3-g-phone", empty: !v.phone, required: true }, { id: "k3-g-village", empty: !v.village }, { id: "k3-g-skill", empty: !v.skill }]
  return (
    <div className="grid w-full max-w-2xl gap-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="ຊື່" htmlFor="k3-g-name"><Input id="k3-g-name" value={v.name} onChange={set("name")} /></Field>
        <Field label="ເບີໂທ" htmlFor="k3-g-phone"><Input id="k3-g-phone" value={v.phone} onChange={set("phone")} /></Field>
        <EmptyGap empty={!v.village}><Field label="ບ້ານ" htmlFor="k3-g-village" optional="ຕື່ມພາຍຫຼັງ"><Input id="k3-g-village" value={v.village} onChange={set("village")} /></Field></EmptyGap>
        <EmptyGap empty={!v.skill}><Field label="ທັກສະພິເສດ" htmlFor="k3-g-skill" optional="ຕື່ມພາຍຫຼັງ"><Input id="k3-g-skill" value={v.skill} onChange={set("skill")} /></Field></EmptyGap>
      </div>
      <div className="flex justify-start border-t pt-3"><GapJump items={items} /></div>
    </div>
  )
}

/** C7: settings list (rename / order / on-off / delete only unused). */
export function ListManagerDemo() {
  const [items, setItems] = React.useState<ListItem[]>([
    { id: "1", name: "ລາອອກເອງ", active: true, uses: 42 },
    { id: "2", name: "ບໍລິສັດໃຫ້ອອກ", active: true, uses: 6 },
    { id: "3", name: "ໝົດສັນຍາ", active: true, locked: true, uses: 12 },
    { id: "4", name: "ຍ້າຍໄປບ່ອນອື່ນ", active: false },
    { id: "5", name: "ອື່ນໆ", active: true },
  ])
  const next = React.useRef(6)
  return (
    <div className="w-full max-w-2xl">
      <ListManager items={items} label="ເຫດຜົນການອອກ"
        onMove={(id, d) => setItems((l) => moveItem(l, id, d))}
        onRename={(id, name) => { setItems((l) => l.map((x) => (x.id === id ? { ...x, name } : x))); toast.success("ປ່ຽນຊື່ແລ້ວ · " + name) }}
        onToggle={(id, on) => setItems((l) => l.map((x) => (x.id === id ? { ...x, active: on } : x)))}
        onDelete={(id) => { setItems((l) => l.filter((x) => x.id !== id)); toast.success("ລຶບແລ້ວ") }}
        onAdd={(name) => setItems((l) => [...l, { id: String(next.current++), name, active: true }])} />
    </div>
  )
}

/** C8: the leave penalty checklist. */
export const PEN: AmountItem[] = [
  { id: "doc", label: "ຄ່າເອກະສານ", amount: 200000, on: true, hint: "ບໍ່ຄົບ 3 ເດືອນ" },
  { id: "train", label: "ຄ່າຝຶກສອນ", amount: 300000, on: true, hint: "ບໍ່ຄົບ 3 ເດືອນ" },
  { id: "rep", label: "ຊອກຄົນແທນ", amount: 100000, on: true, perDay: true, days: 3 },
  { id: "uni", label: "ຊຸດເຄື່ອງແບບ", amount: 250000, on: false },
]
export function AmountChecklistDemo() {
  const [v, setV] = React.useState<AmountValue>(emptyAmountValue()), [why, setWhy] = React.useState(""), [tried, setTried] = React.useState(false)
  const need = amountDiffers(PEN, v) && !why.trim()
  return (
    <div className="grid w-full max-w-2xl gap-3">
      <AmountChecklist items={PEN} value={v} onChange={setV} reason={why} onReasonChange={setWhy} reasonError={tried && need ? "ໃສ່ເຫດຜົນທີ່ຕ່າງຈາກແນະນຳ" : undefined} />
      <div className="flex items-center gap-3"><Button onClick={() => { setTried(true); if (!need) toast.success("ຄ່າປັບ " + amountTotal(PEN, v).toLocaleString("en") + " ກີບ") }}><Save />ບັນທຶກ</Button>
        <code className="text-xs text-muted-foreground">total = {amountTotal(PEN, v).toLocaleString("en")}</code></div>
    </div>
  )
}

/** C9: three tracks (short gap · early + gap stacked · long tenure compressed, late leave). */
export function TenureTrackDemo() {
  const card = (t: string, n: React.ReactNode) => <div className="rounded-2xl border bg-card px-4 pt-3 pb-3.5"><div className="mb-1 text-xs font-semibold text-muted-foreground">{t}</div>{n}</div>
  return (
    <div className="grid w-full max-w-xl gap-3">
      {card("ລາອອກ · ບໍ່ຮອດ 3 ເດືອນ", <TenureTrack start="2026-09-10" end="2026-11-20" today="2026-12-10" spans={[{ from: "2026-11-20", to: "2026-12-09", tone: "gap", label: "ຂາດ 19 ມື້" }]}
        points={[{ date: "2026-09-10", label: "ເລີ່ມ", kind: "start" }, { date: "2026-11-20", label: "ມື້ສຸດທ້າຍ", kind: "end" }, { date: "2026-12-09", label: "ຄົບ 3 ເດືອນ", kind: "mark" }]} />)}
      {card("ອອກກ່ອນກຳນົດ · ກ່ອນນັດ + ຂາດ", <TenureTrack start="2026-10-01" end="2026-12-05" today="2026-12-01"
        spans={[{ from: "2026-12-05", to: "2026-12-31", tone: "gap", label: "ຂາດ 26 ມື້" }, { from: "2026-12-05", to: "2026-12-15", tone: "early", label: "ກ່ອນ 10 ມື້" }]}
        points={[{ date: "2026-10-01", label: "ເລີ່ມ", kind: "start" }, { date: "2026-12-05", label: "ອອກແທ້", kind: "end" }, { date: "2026-12-15", label: "ນັດ", kind: "agreed" }, { date: "2026-12-31", label: "ຄົບ 3 ເດືອນ", kind: "mark" }]} />)}
      {card("ເລື່ອນມື້ສຸດທ້າຍ · ເຮັດວຽກ 3 ປີ (ແກນບີບ)", <TenureTrack start="2023-06-01" end="2026-12-30" today="2026-12-10"
        spans={[{ from: "2026-12-15", to: "2026-12-30", tone: "extra", label: "+15 ມື້" }]}
        points={[{ date: "2023-06-01", label: "ເລີ່ມ", kind: "start" }, { date: "2026-12-15", label: "ນັດເດີມ", kind: "agreed" }, { date: "2026-12-30", label: "ມື້ສຸດທ້າຍໃໝ່", kind: "end" }, { date: "2027-01-02", label: "ຜູ້ສະໝັກ", kind: "plain", danger: true }]} />)}
    </div>
  )
}

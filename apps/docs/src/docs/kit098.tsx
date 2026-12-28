/**
 * 0.9.3 (part 3) demos: 12 ideas from 15 YouTube design videos (slide to confirm, sheet recede, card → page morph,
 * toast.progress, avatar name tags, collapsed search, sweep border, useChanged, Insight, ShiftRecap, Empty done, rowMuted).
 * Shared by the docs entries (kit098-docs) and the gallery.
 */
import * as React from "react"
import {
  AvatarGroup, Badge, Button, ChangeDot, DataTable, Empty, Insight, SearchBox, Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger,
  ShiftRecap, SlideConfirm, SweepBorder, morphName, toast, useCardMorph, useChanged, type Column,
  Combobox, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@vks-kit/ui"
import { ArrowRight, ChevronLeft, Download, Play, Plus, RotateCcw, Save, Send } from "@vks-kit/ui/icons"

const Replay = ({ onClick }: { onClick: () => void }) => <Button variant="outline" size="sm" onClick={onClick}><RotateCcw />ເບິ່ງອີກຄັ້ງ</Button>

/** 1 · SlideConfirm */
export function SlideConfirmDemo() {
  const [k, setK] = React.useState(0)
  return (
    <div className="grid w-full max-w-sm gap-3">
      <SlideConfirm key={k} label="ເລື່ອນເພື່ອສົ່ງ SOS" doneLabel="ສົ່ງ SOS ແລ້ວ" onConfirm={() => new Promise((r) => setTimeout(r, 700))} />
      <SlideConfirm key={"b" + k} tone="primary" label="ເລື່ອນເພື່ອອອກກະ" doneLabel="ອອກກະແລ້ວ" onConfirm={() => { toast.success("ອອກກະແລ້ວ") }} />
      <div><Replay onClick={() => setK((n) => n + 1)} /></div>
    </div>
  )
}

/** 2 · Sheet recede */
export function RecedeDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Sheet>
        <SheetTrigger asChild><Button>ເປີດ (recede)</Button></SheetTrigger>
        <SheetContent side="bottom" recede>
          <SheetTitle>ປ່ຽນກະ</SheetTitle>
          <SheetDescription>ໜ້າຫຼັງຖອຍອອກໄປເລັກນ້ອຍ ໃຫ້ຮູ້ວ່າແຜ່ນນີ້ຢູ່ເທິງສຸດ.</SheetDescription>
          <div className="mt-4 grid gap-2"><Button>ກະເຊົ້າ</Button><Button variant="outline">ກະແລງ</Button></div>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger asChild><Button variant="outline">ເປີດ (ແບບເກົ່າ)</Button></SheetTrigger>
        <SheetContent side="bottom"><SheetTitle>ປ່ຽນກະ</SheetTitle><SheetDescription>ບໍ່ມີ recede.</SheetDescription></SheetContent>
      </Sheet>
    </div>
  )
}

const SITES = [
  { id: "bcel", name: "ທະນາຄານ BCEL", sub: "4 ຄົນ · ປົກກະຕິ", shifts: ["ກະເຊົ້າ · ສົມຊາຍ, ນ້ອຍ", "ກະແລງ · ບຸນມີ, ແສງ"] },
  { id: "crowne", name: "ໂຮງແຮມ Crowne", sub: "3 ຄົນ · ຂາດ 1", shifts: ["ກະເຊົ້າ · ຄຳ", "ກະແລງ · ຕຸ້ຍ, ພອນ"] },
]
/** 3 · useCardMorph */
export function CardMorphDemo() {
  const [open, setOpen] = React.useState<string | null>(null)
  const morph = useCardMorph()
  const site = SITES.find((s) => s.id === open)
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-2xl border bg-background">
      {site ? (
        <div>
          <div className="bg-bar px-3 pb-4 pt-2 text-bar-foreground" style={{ viewTransitionName: morphName(site.id) }}>
            <button type="button" onClick={() => morph(() => setOpen(null))} className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold"><ChevronLeft className="size-4" />ກັບຄືນ</button>
            <div className="text-lg font-bold leading-normal">{site.name}</div>
            <div className="text-sm leading-normal opacity-75">{site.sub}</div>
          </div>
          <ul className="grid gap-2 p-3 text-sm leading-normal">{site.shifts.map((s) => <li key={s} className="rounded-xl border bg-card p-3">{s}</li>)}</ul>
        </div>
      ) : (
        <ul className="grid gap-2 p-3">
          {SITES.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => morph(() => setOpen(s.id))} style={{ viewTransitionName: morphName(s.id) }}
                className="vks-press w-full rounded-xl border bg-card p-3 text-left leading-normal">
                <b className="block">{s.name}</b><span className="text-sm text-muted-foreground">{s.sub}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** 4 · toast.progress */
export function ToastProgressDemo() {
  const run = () => {
    const id = "photos-" + Date.now(), total = 8
    let done = 0
    toast.progress("ສົ່ງຮູບລາດຕະເວນ", { id, done, total, description: "ໂຮງແຮມ Crowne" })
    const t = setInterval(() => {
      done++
      toast.progress("ສົ່ງຮູບລາດຕະເວນ", { id, done, total, doneTitle: "ສົ່ງຮູບຄົບແລ້ວ", description: "ໂຮງແຮມ Crowne" })
      if (done >= total) clearInterval(t)
    }, 450)
  }
  return <Button onClick={run}>ສົ່ງ 8 ຮູບ</Button>
}

/** 5 · AvatarGroup tags */
export function AvatarTagsDemo() {
  return (
    <div className="grid gap-3 pt-8">
      <AvatarGroup tags people={[{ name: "ສົມຊາຍ", sub: "ປະຕູໜ້າ" }, { name: "ນ້ອຍ", sub: "ລານຈອດ" }, { name: "ບຸນມີ", sub: "ຫ້ອງ CCTV" }, { name: "ແສງ" }, { name: "ຄຳ" }]} />
      <p className="text-xs leading-normal text-muted-foreground">Mouse: hover. Phone: tap an avatar. Keyboard: Tab.</p>
    </div>
  )
}

/** 6 · SearchBox collapsed */
export function SearchCollapsedDemo() {
  const [q, setQ] = React.useState(""), [open, setOpen] = React.useState(false)
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-2xl border">
      <div className="flex h-14 items-center gap-2 bg-bar px-3 text-bar-foreground">
        {!open && <b className="min-w-0 flex-1 truncate text-base leading-normal">ລາຍງານ</b>}
        <SearchBox collapsed value={q} onChange={setQ} onOpenChange={setOpen} placeholder="ຄົ້ນຫາລາຍງານ..." className="text-foreground" />
      </div>
      <div className="p-3 text-sm leading-normal text-muted-foreground">{q ? "ຊອກຫາ: " + q : "ກົດແວ່ນຂະຫຍາຍ"}</div>
    </div>
  )
}

/** 7 · SweepBorder */
export function SweepDemo() {
  const [k, setK] = React.useState(0)
  return (
    <div className="grid w-full max-w-sm gap-3">
      <SweepBorder key={k}><div className="p-4 leading-normal"><b>ໃໝ່: ລາຍງານວິດີໂອ</b><p className="text-sm text-muted-foreground">ບັນທຶກພ້ອມລາຍນ້ຳ GPS</p></div></SweepBorder>
      <SweepBorder key={"d" + k} tone="danger" turns={Infinity}><div className="p-4 leading-normal"><b className="text-destructive-text">SOS · ລານຈອດ Talat Sao</b><p className="text-sm text-muted-foreground">ຍັງບໍ່ມີຄົນຮັບ · 2 ນາທີ</p></div></SweepBorder>
      <div><Replay onClick={() => setK((n) => n + 1)} /></div>
    </div>
  )
}

type Att = { id: string; site: string; inn: number; need: number }
const ATT0: Att[] = [{ id: "a", site: "ທະນາຄານ BCEL", inn: 4, need: 4 }, { id: "b", site: "ໂຮງແຮມ Crowne", inn: 2, need: 3 }, { id: "c", site: "ລານຈອດ Talat Sao", inn: 1, need: 2 }]
/** 8 · useChanged */
export function ChangedDemo() {
  const [rows, setRows] = React.useState(ATT0)
  const ch = useChanged(rows, (r) => r.id, (r) => String(r.inn))
  const sync = () => setRows((rs) => rs.map((r) => (r.inn < r.need && Math.random() < 0.7 ? { ...r, inn: r.inn + 1 } : r)))
  const cols: Column<Att>[] = [
    { key: "site", header: "ສະຖານທີ່", cell: (r) => <span className="inline-flex items-center gap-1.5">{r.site}<ChangeDot show={ch.unseen.has(r.id)} /></span> },
    { key: "inn", header: "ເຂົ້າກະ", align: "right", cell: (r) => <b className={r.inn >= r.need ? "text-success-text" : undefined}>{r.inn} / {r.need}</b> },
  ]
  return (
    <div className="grid w-full max-w-md gap-3">
      <DataTable mode="table" columns={cols} rows={rows} rowKey={(r) => r.id} changed={ch.flash} onRowClick={(r) => ch.seen(r.id)} />
      <div className="flex gap-2"><Button size="sm" onClick={sync}>ຊິງຂໍ້ມູນ</Button><Button size="sm" variant="outline" onClick={() => { setRows(ATT0); ch.clear() }}>ເລີ່ມໃໝ່</Button></div>
      <p className="text-xs leading-normal text-muted-foreground">Changed rows glow once; the dot stays until you tap the row.</p>
    </div>
  )
}

/** 9 · Insight */
export function InsightDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2 rounded-2xl border bg-card p-3">
      <div className="text-xs text-muted-foreground">ເຂົ້າກະຊ້າ · 7 ມື້</div>
      <svg viewBox="0 0 200 60" className="h-16 w-full" aria-hidden><polyline fill="none" stroke="var(--chart-1)" strokeWidth="2" points="0,48 33,46 66,44 100,45 133,40 166,22 200,14" /><circle cx="196" cy="15" r="4" fill="var(--destructive)" /></svg>
      <Insight action="ເບິ່ງ" onAction={() => toast("ເປີດ ໂຮງແຮມ Crowne")}><b>ໂຮງແຮມ Crowne</b> ຊ້າ 5 ຈາກ 7 ຄັ້ງ, ຫຼັງປ່ຽນກະເຊົ້າເປັນ 06:00.</Insight>
    </div>
  )
}

/** 10 · ShiftRecap */
export function RecapDemo() {
  const [k, setK] = React.useState(0)
  return (
    <div className="grid w-full max-w-xs gap-3">
      <ShiftRecap key={k} title="ກະກາງຄືນສຳເລັດ" done={12} total={12} facts={["ຈຸດກວດ 12/12 · ກົງເວລາທຸກຈຸດ", "ລາຍງານ 2 ເລື່ອງ"]} streak="ເຂົ້າກະກົງເວລາ 14 ມື້ຕິດ" action="ປິດ" onAction={() => toast("ປິດ")} />
      <div><Replay onClick={() => setK((n) => n + 1)} /></div>
    </div>
  )
}

/** 11 · Empty tone="done" */
export function EmptyDoneDemo() {
  const [k, setK] = React.useState(0)
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      <Empty title="ບໍ່ມີລາຍການ" hint="ຍັງບໍ່ມີຂໍ້ມູນ" />
      <Empty key={k} tone="done" title="ກວດຄົບທຸກຈຸດແລ້ວ" hint="ຮອບຕໍ່ໄປ 02:00" action={<Replay onClick={() => setK((n) => n + 1)} />} />
    </div>
  )
}

type Staff = { id: string; name: string; status: "on" | "left"; shifts: number }
const STAFF: Staff[] = [{ id: "1", name: "ສົມຊາຍ", status: "on", shifts: 22 }, { id: "2", name: "ບຸນມີ", status: "left", shifts: 0 }, { id: "3", name: "ນ້ອຍ", status: "on", shifts: 19 }, { id: "4", name: "ແສງ", status: "left", shifts: 3 }]
/** 12 · DataTable rowMuted */
export function RowMutedDemo() {
  const cols: Column<Staff>[] = [
    { key: "name", header: "ຊື່", cell: (r) => r.name },
    { key: "status", header: "ສະຖານະ", cell: (r) => r.status === "on" ? <Badge variant="success" dot>ເຮັດວຽກ</Badge> : <Badge dot>ລາອອກ</Badge> },
    { key: "shifts", header: "ກະ", align: "right", cell: (r) => r.shifts },
  ]
  return <div className="w-full max-w-md"><DataTable mode="table" columns={cols} rows={STAFF} rowKey={(r) => r.id} rowMuted={(r) => r.status === "left"} /></div>
}

/* ---- optical alignment (Charles Liu / Josh Puckett reel) ---- */

/** 13 · Buttons: less padding on the icon side (automatic). */
export function OpticalPadDemo() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button><Save />ບັນທຶກ</Button>
        <Button variant="outline">ຕໍ່ໄປ<ArrowRight /></Button>
        <Button variant="outline">ບໍ່ມີໄອຄອນ</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm"><Plus />ເພີ່ມຍາມ</Button>
        <Button size="lg" variant="gold">ສົ່ງລາຍງານ<Send /></Button>
      </div>
      <p className="text-xs leading-normal text-muted-foreground">Icon side 16 px (sm 12 / 10 with a mouse, lg 20); text side unchanged.</p>
    </div>
  )
}

const SHIFTS = [{ value: "m", label: "ກະເຊົ້າ" }, { value: "e", label: "ກະແລງ" }, { value: "n", label: "ກະກາງຄືນ" }]
/** 14 · Dropdown chevrons sit 10 px from the edge. */
export function OpticalChevronDemo() {
  const [v, setV] = React.useState<string[]>([])
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Select><SelectTrigger><SelectValue placeholder="ເລືອກກະ" /></SelectTrigger><SelectContent>{SHIFTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent></Select>
      <Combobox options={SHIFTS} value={v} onChange={setV} placeholder="ເລືອກກະ" />
    </div>
  )
}

/** 15 · optical nudge for lopsided icons in round buttons. */
export function OpticalNudgeDemo() {
  const [on, setOn] = React.useState(true)
  const R = "rounded-full"
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <Button size="icon" className={R} aria-label="ຫຼິ້ນ" optical={on ? "play" : undefined}><Play className="fill-current" /></Button>
        <Button size="icon" variant="gold" className={R} aria-label="ດາວໂຫລດ" optical={on ? "down" : undefined}><Download /></Button>
        <Button size="icon" className={R} aria-label="ສົ່ງ" optical={on ? "send" : undefined}><Send /></Button>
        <Button size="icon" variant="outline" className={R} aria-label="ຕໍ່ໄປ" optical={on ? "right" : undefined}><ArrowRight /></Button>
      </div>
      <div><Button size="sm" variant="outline" onClick={() => setOn((x) => !x)}>{on ? "ເບິ່ງແບບເກົ່າ" : "ເບິ່ງແບບໃໝ່"}</Button></div>
    </div>
  )
}

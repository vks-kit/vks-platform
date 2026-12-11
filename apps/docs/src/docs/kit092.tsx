/**
 * 0.9 (K2) demos: B11–B20, the HR mockup's working parts as options on existing kit parts. Shared by the docs entries
 * (form / data / layout / heavy) and the gallery (#/more → "0.9 · HR options").
 */
import * as React from "react"
import {
  Avatar, Badge, Button, DataTable, Facts, Field, FormSection, Input, KpiStrip, RadioGroup, RadioGroupItem, Timeline, UserChip, Wizard, StepProgress,
  toast, type Column, type StepGaps,
} from "@vks-kit/ui"
import { CalendarDays, CircleCheck, IdCard, MoreHorizontal, RotateCcw, Trash2, TriangleAlert, User, UserPlus, BriefcaseBusiness, ArrowRightLeft } from "@vks-kit/ui/icons"

/** B11: section card with an icon tile, 2-column field grid. */
export function SectionCardDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <FormSection variant="card" icon={<User />} title="ຂໍ້ມູນສ່ວນຕົວ" sub="ຊື່ຕາມບັດປະຈຳຕົວ" grid>
        <Field label="ຊື່" htmlFor="k2-fn"><Input id="k2-fn" defaultValue="ສົມພອນ" /></Field>
        <Field label="ນາມສະກຸນ" htmlFor="k2-ln"><Input id="k2-ln" defaultValue="ພົມມະວົງ" /></Field>
      </FormSection>
      <FormSection variant="card" icon={<TriangleAlert />} tone="warning" title="ຄ່າປັບເມື່ອອອກ" sub="ຕັ້ງຕາມປະເພດການອອກ" right={<Badge variant="warning">2 ລາຍການ</Badge>}>
        <p className="text-sm leading-normal text-muted-foreground">ເນື້ອໃນຂອງພາກນີ້ (ຖັນດຽວ).</p>
      </FormSection>
    </div>
  )
}

/** B12: "ສະໝັກແບບໃດ?" choice cards with counts. */
export function RadioCardsDemo() {
  const [v, setV] = React.useState("new")
  return (
    <div className="grid w-full max-w-2xl gap-2">
      <RadioGroup variant="card" value={v} onValueChange={setV} aria-label="ສະໝັກແບບໃດ?">
        <RadioGroupItem value="new" icon={<UserPlus />} title="ຄົນໃໝ່" description="ບໍ່ເຄີຍສະໝັກບໍ່ເຄີຍເຮັດວຽກ" />
        <RadioGroupItem value="cc" icon={<CalendarDays />} title="ມີນັດຈາກສູນໂທ" description="ນັດມື້ນີ້ · ກົດຊື່ = ຕື່ມໃບສະໝັກ" count="3 ມື້ນີ້" />
        <RadioGroupItem value="old" icon={<RotateCcw />} title="ຜູ້ສະໝັກເກົ່າ" description="ເຄີຍສະໝັກ · ປິດແລ້ວ → ເປີດໃບເດີມ" count="12 ປິດແລ້ວ" />
        <RadioGroupItem value="ex" icon={<IdCard />} title="ພະນັກງານເກົ່າ" description="ເຄີຍເຮັດວຽກ → ສະໝັກຄືນ · ລະຫັດເດີມ" count="40 ອອກແລ້ວ" />
      </RadioGroup>
      <code className="text-xs text-muted-foreground">value = {JSON.stringify(v)}</code>
    </div>
  )
}

/** B13: profile history with icons and month heads. */
export function TimelineIconDemo() {
  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-4">
      <Timeline items={[
        { id: "4", group: "ທັນວາ 2026", time: "08/12/2026", actor: "HR ສຸກສະຫວັນ", title: "ຍ້າຍຈຸດ", detail: "ທະນາຄານ ກ → ໂຮງແຮມ ຂ", icon: <ArrowRightLeft />, tone: "primary" },
        { id: "3", group: "ທັນວາ 2026", time: "02/12/2026", title: "ໃບເຕືອນ ຄັ້ງທີ 1", detail: "ມາຊ້າ 3 ຄັ້ງ", icon: <TriangleAlert />, tone: "warning" },
        { id: "2", group: "ພະຈິກ 2026", time: "15/11/2026", title: "ຜ່ານທົດລອງງານ", icon: <CircleCheck />, tone: "success" },
        { id: "1", group: "ສິງຫາ 2026", time: "15/08/2026", title: "ເລີ່ມວຽກ", detail: "ຍາມປະຈຳ · ລະຫັດ G0412", icon: <BriefcaseBusiness /> },
      ]} />
    </div>
  )
}

type Emp = { id: string; name: string; code: string; site: string; type: string; phone: string; status: "active" | "notice" | "left" }
export const EMPS: Emp[] = [
  { id: "1", name: "ສົມພອນ ພົມມະວົງ", code: "G0412", site: "ທະນາຄານ ກ · ກະເຊົ້າ", type: "ຍາມປະຈຳ", phone: "020 5512 3456", status: "active" },
  { id: "2", name: "ນາງ ບົວລະພາ ແກ້ວມະນີ", code: "G0518", site: "ໂຮງແຮມ ຂ · ກະແລງ", type: "ຍາມສຳຮອງ", phone: "030 551 2345", status: "notice" },
  { id: "3", name: "ທ້າວ ດາວເຮືອງ ສີສຸວັນ", code: "G0233", site: "ໂຮງງານ ຄ · ກະດຶກ", type: "ຫົວໜ້າກະ", phone: "020 7788 9900", status: "active" },
  { id: "4", name: "ແສງເດືອນ ພິລາວົງ", code: "G0601", site: "ສະໜາມບິນ · ກະເຊົ້າ", type: "ຍາມປະຈຳ", phone: "020 2233 4455", status: "left" },
]
const ST = { active: ["ເຮັດວຽກ", "success"], notice: ["ແຈ້ງອອກ", "warning"], left: ["ອອກແລ້ວ", "neutral"] } as const
const stBadge = (e: Emp) => <Badge variant={ST[e.status][1]}>{ST[e.status][0]}</Badge>

/** B14: wide table, the name column stays while it scrolls sideways. */
export function StickyColDemo() {
  const cols: Column<Emp>[] = [
    { key: "n", header: "ຊື່", cell: (e) => <span className="flex min-w-48 items-center gap-2 font-semibold"><Avatar name={e.name} size={32} />{e.name}</span>, sortValue: (e) => e.name },
    { key: "c", header: "ລະຫັດ", cell: (e) => <span className="font-mono">{e.code}</span> },
    { key: "s", header: "ສະຖານະ", cell: stBadge },
    { key: "t", header: "ປະເພດ", cell: (e) => e.type, className: "whitespace-nowrap" },
    { key: "p", header: "ຈຸດ / ກະ", cell: (e) => e.site, className: "whitespace-nowrap" },
    { key: "ph", header: "ເບີໂທ", cell: (e) => e.phone, className: "whitespace-nowrap" },
    { key: "d", header: "ເລີ່ມວຽກ", cell: () => "15/08/2026", className: "whitespace-nowrap" },
    { key: "n2", header: "ໝາຍເຫດ", cell: () => "ບໍ່ມີ", className: "whitespace-nowrap" },
  ]
  return <div className="w-full max-w-xl"><DataTable mode="table" stickyFirst={2} columns={cols} rows={EMPS} rowKey={(e) => e.id} onRowClick={(e) => toast("ເປີດ " + e.name)} /></div>
}

/** B15: phone list, 2 lines, avatar + chip, swipe for the second action. */
export function PhoneRowsDemo({ always = true }: { always?: boolean }) {
  const [rows, setRows] = React.useState(EMPS)
  const cols: Column<Emp>[] = [
    { key: "av", header: "", cell: (e) => <Avatar name={e.name} />, row: "lead" },
    { key: "n", header: "ຊື່", cell: (e) => e.name, row: "title" },
    { key: "s", header: "ສະຖານະ", cell: stBadge, row: "chip" },
    { key: "c", header: "ລະຫັດ", cell: (e) => <b className="font-mono font-semibold">{e.code}</b>, row: "sub" },
    { key: "p", header: "ຈຸດ", cell: (e) => e.site, row: "sub" },
    { key: "a", header: "", cell: (e) => <Button size="icon" variant="ghost" aria-label={"ເພີ່ມເຕີມ " + e.name} onClick={() => toast("⋯ " + e.name)}><MoreHorizontal /></Button>, row: "action" },
  ]
  return <div className="w-full max-w-sm"><DataTable mode="rows" rowsLook="list" rowsAt={always ? "always" : "phone"} columns={cols} rows={rows} rowKey={(e) => e.id}
    onRowClick={(e) => toast("ເປີດ " + e.name)} rowLabel={(e) => "ເປີດ " + e.name}
    swipe={{ label: "ລຶບ", icon: <Trash2 className="size-5" />, onAction: (e) => { setRows((r) => r.filter((x) => x.id !== e.id)); toast("ລຶບ " + e.name) } }} /></div>
}

/** B16: slim totals line; ຄົນ ≥ 2 ໃບ is a filter. */
export function SlimStripDemo() {
  const [f, setF] = React.useState<string | null>(null)
  return (
    <div className="grid w-full gap-2">
      <KpiStrip variant="slim" label="ສະຫຼຸບໃບເຕືອນ" active={f} onFilter={setF} items={[
        { label: "", value: "24", suffix: "ຄົນ" },
        { label: "ຄ່າປັບລວມ", value: "1,200,000", suffix: "ກີບ" },
        { label: "ຢືນຢັນແລ້ວ", value: "18 / 24", filter: "paid" },
        { label: "ຄົນ ≥ 2 ໃບ", value: "3", tone: "danger", filter: "rep" },
      ]} />
      <code className="text-xs text-muted-foreground">filter = {JSON.stringify(f)}</code>
    </div>
  )
}

/** B17: section rail with ✓ ຄົບ / ຍັງວ່າງ N / ຂາດ N. */
export function GapRailDemo() {
  const [step, setStep] = React.useState(0), [tried, setTried] = React.useState(false)
  const gaps: StepGaps[] = [{}, { missing: 1, empty: 1 }, { empty: 2 }, { missing: 2 }]
  return (
    <div className="w-full max-w-3xl rounded-2xl border bg-card p-4">
      <Wizard layout="rail" steps={["ຂໍ້ມູນສ່ວນຕົວ", "ທີ່ຢູ່ ແລະ ຕິດຕໍ່", "ເອກະສານ", "ຈຸດປະຈຳການ"]} step={step} onStep={setStep} gaps={gaps} tried={tried}
        onFinish={() => setTried(true)} nextLabel="ຕໍ່ໄປ" backLabel="ກັບຄືນ" finishLabel="ບັນທຶກ">
        <div className="grid gap-3">
          <p className="text-sm leading-normal text-muted-foreground">ພາກ {step + 1}: ກົດບັນທຶກໃນຂັ້ນສຸດທ້າຍ → ຊ່ອງບັງຄັບທີ່ຂາດກາຍເປັນສີແດງ "ຂາດ N".</p>
          <StepProgress step={step + 1} total={4} label="ໃນໂທລະສັບ" gaps={gaps[step]} tried={tried} />
        </div>
      </Wizard>
    </div>
  )
}

/** B19: the ຈະບັນທຶກ receipt. */
export function ReceiptDemo() {
  return (
    <div className="w-full max-w-sm rounded-2xl border bg-card p-4">
      <div className="mb-2 text-sm font-bold">ຈະບັນທຶກ</div>
      <Facts variant="receipt" label="ຈະບັນທຶກ" sections={[
        { title: "ວັນທີ", rows: [["ແຈ້ງ", "01/12/2026"], ["ມື້ສຸດທ້າຍ", "15/12/2026"], ["ເຮັດວຽກ", "4 ເດືອນ (122 ມື້)"]] },
        { title: "ປະເພດ", body: "ລາອອກຕາມລະບຽບ" },
        { title: "ຄ່າປັບ", lines: [["ເຄື່ອງແບບ", "300,000"], ["ບັດພະນັກງານ", "50,000"], ["ແຈ້ງບໍ່ຮອດ 15 ມື້", "200,000", true]], total: ["ລວມ", "350,000 ກີບ"] },
        { title: "ສິດຮັບຄືນ", body: <Badge variant="success">ຮັບຄືນໄດ້</Badge> },
        { title: "ເຫດຜົນ", rows: [["ບອກ", "ຍ້າຍບ່ອນຢູ່"], ["ແທ້", "—"]] },
      ]} />
    </div>
  )
}

/** B20: chosen-person card with status chip, meta and ປ່ຽນ. */
export function PersonCardDemo() {
  const [i, setI] = React.useState(0)
  const e = EMPS[i % EMPS.length]
  return (
    <div className="grid w-full max-w-lg gap-3">
      <UserChip variant="card" name={e.name} meta={<><b className="font-mono font-semibold text-foreground">{e.code}</b> · {e.site}</>} chip={stBadge(e)} onChange={() => setI((n) => n + 1)} changeLabel="ປ່ຽນຄົນ" />
      <UserChip variant="card" name="ແສງເດືອນ ພິລາວົງ" meta="G0601 · ອອກແລ້ວ 30/11/2026" chip={<Badge variant="danger">ອອກແລ້ວ</Badge>} danger />
    </div>
  )
}


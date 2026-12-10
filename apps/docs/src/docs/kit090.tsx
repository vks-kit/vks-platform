/**
 * 0.9 (K1) demos: the HR mockup's working options ported onto existing parts. Shared by the docs entries
 * (form / feedback / dates / actions) and the gallery (#/more → "0.9 · HR options").
 */
import * as React from "react"
import {
  Alert, Button, Combobox, ConfirmDialog, DatePicker, Dialog, DialogTrigger, Facts, Field, FormActions, FormDialogContent, Input, PhoneInput,
  ToggleGroup, ToggleGroupItem, Badge, isPhoneLa2, midOrEndChips, scrollToFirstError, todayISO, todayYesterday, toast, type Option,
} from "@vks-kit/ui"
import { Plus, UserPlus } from "@vks-kit/ui/icons"

/** B1 + B2: optional tag, error with id / role=alert / aria-describedby, scroll to the first error, one shake. */
export function FieldErrorDemo() {
  const [name, setName] = React.useState(""), [mail, setMail] = React.useState(""), [tried, setTried] = React.useState(0)
  const ref = React.useRef<HTMLDivElement>(null)
  const err = tried ? { name: name.trim() ? undefined : "ໃສ່ຊື່ກ່ອນ" } : {}
  const save = () => { setTried((n) => n + 1); if (!name.trim()) requestAnimationFrame(() => scrollToFirstError(ref.current ?? document)); else toast.success("ບັນທຶກແລ້ວ") }
  return (
    <div ref={ref} className="grid w-full max-w-md grid-cols-[minmax(0,1fr)] gap-4">
      <Field label="ຊື່ ແລະ ນາມສະກຸນ" htmlFor="k9-name" error={err.name}><Input key={tried} id="k9-name" value={name} onChange={(e) => setName(e.target.value)} invalid={!!err.name} /></Field>
      <Field label="ອີເມວ" htmlFor="k9-mail" optional hint="ສຳລັບສົ່ງໃບສັນຍາ"><Input id="k9-mail" type="email" value={mail} onChange={(e) => setMail(e.target.value)} /></Field>
      <Button className="justify-self-start" onClick={save}>ບັນທຶກ</Button>
    </div>
  )
}

/** B3: the box variant next to the bar, all four tones. */
export function AlertBoxDemo() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      <Alert variant="box" title="ໝາຍເຫດ">ພະນັກງານຈະເຫັນຂໍ້ຄວາມນີ້ໃນໃບສະໝັກ.</Alert>
      <Alert variant="box" tone="success">ເອກະສານຄົບ 3 / 3.</Alert>
      <Alert variant="box" tone="warning" title="ມື້ສຸດທ້າຍບໍ່ແມ່ນວັນທີ 15 / 30">ອາດເປັນອອກຜິດລະບຽບ · HR ເລືອກປະເພດເອງ.</Alert>
      <Alert variant="box" tone="danger" action={<Button size="sm" variant="outline">ໄປແກ້</Button>}>ມື້ສຸດທ້າຍກ່ອນວັນເລີ່ມວຽກ.</Alert>
    </div>
  )
}

/** B4: pills with a free-text "other" answer. */
export function OtherPillsDemo() {
  const [why, setWhy] = React.useState("move")
  return (
    <div className="grid w-full max-w-lg gap-2">
      <ToggleGroup type="single" variant="outline" value={why} onValueChange={setWhy} other={{ placeholder: "ພິມເຫດຜົນ…" }} aria-label="ເຫດຜົນລາອອກ">
        <ToggleGroupItem value="move">ຍ້າຍບ່ອນຢູ່</ToggleGroupItem>
        <ToggleGroupItem value="study">ໄປຮຽນ</ToggleGroupItem>
        <ToggleGroupItem value="pay">ເງິນເດືອນ</ToggleGroupItem>
      </ToggleGroup>
      <code className="text-xs text-muted-foreground">value = {JSON.stringify(why)}</code>
    </div>
  )
}

const isSunday = (iso: string) => new Date(iso + "T00:00:00").getDay() === 0
/** B5 + B6: Sundays blocked with the reason, past days blocked, quick chips. */
export function DateRulesDemo() {
  const today = todayISO()
  const [a, setA] = React.useState(""), [b, setB] = React.useState("")
  const rule = (d: string) => (d < today ? "ກາຍແລ້ວ · ເລືອກມື້ນີ້ ຫຼື ຫຼັງຈາກນີ້" : isSunday(d) && "ວັນອາທິດບໍ່ມີການສຳພາດ")
  return (
    <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)] gap-4">
      <Field label="ວັນສຳພາດ" htmlFor="k9-iv" hint="ວັນອາທິດ ແລະ ມື້ທີ່ກາຍແລ້ວເລືອກບໍ່ໄດ້"><DatePicker id="k9-iv" value={a} onChange={setA} isDisabled={rule} quickDates={todayYesterday(today).slice(0, 1)} /></Field>
      <Field label="ວັນເຮັດວຽກມື້ສຸດທ້າຍ" htmlFor="k9-last" hint="ວັນທີ 15 / 30 ຫຼັງແຈ້ງ 15 ມື້"><DatePicker id="k9-last" value={b} onChange={setB} quickDates={midOrEndChips(today, 3, 15)} quickDatesLabel="ວັນທີ 15 / 30 ຖັດໄປ" /></Field>
    </div>
  )
}

/** B7: summary body + focus on the safe button. */
export function ConfirmSummaryDemo() {
  const [o, setO] = React.useState(false)
  return <>
    <Button variant="outline" onClick={() => setO(true)}>ບັນທຶກລາອອກ…</Button>
    <ConfirmDialog open={o} onOpenChange={setO} title="ບັນທຶກລາອອກ?" description="ກວດຄືນກ່ອນບັນທຶກ." cancelLabel="ກັບໄປແກ້" confirmLabel="ບັນທຶກ"
      onConfirm={() => { toast.success("ບັນທຶກແລ້ວ"); setO(false) }}>
      <Facts rows={[["ພະນັກງານ", "ສົມພອນ ພົມມະວົງ · G0412"], ["ມື້ສຸດທ້າຍ", <span key="d">15/01/2027 <Badge variant="warning">ອອກກ່ອນກຳນົດ</Badge></span>], ["ບ່ອນວ່າງແຕ່", "16/01/2027"]]} />
    </ConfirmDialog>
  </>
}

/** B8: 020 or 030. */
export function Phone030Demo() {
  const [v, setV] = React.useState("")
  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Field label="ເບີໂທ" htmlFor="k9-tel" error={v && !isPhoneLa2(v) ? "ເບີໂທຕ້ອງເປັນ 020 XXXX XXXX ຫຼື 030 XXX XXXX" : undefined}>
        <PhoneInput allow030 id="k9-tel" value={v} onChange={setV} invalid={!!v && !isPhoneLa2(v)} />
      </Field>
      <code className="text-xs text-muted-foreground">value = {JSON.stringify(v)}</code>
    </div>
  )
}

/** B9: "+ ເພີ່ມບ້ານໃໝ່" pinned under the list. */
export function ComboFooterDemo() {
  const [opts, setOpts] = React.useState<Option[]>(["ໂພນໄຊ", "ສີສັງວອນ", "ໜອງບອນ", "ດົງໂດກ", "ທາດຂາວ", "ໂພນທັນ", "ສະພັງໝໍ້", "ຮ່ອງແກ"].map((s) => ({ value: s, label: s })))
  const [v, setV] = React.useState<string[]>([])
  return (
    <div className="w-full max-w-xs">
      <Combobox options={opts} value={v} onChange={setV} placeholder="ເລືອກບ້ານ"
        footerAction={{ icon: <Plus />, label: (q) => (q ? "ເພີ່ມບ້ານ “" + q + "”" : "ເພີ່ມບ້ານໃໝ່"), onSelect: (q) => { const n = q || "ບ້ານໃໝ່ " + (opts.length + 1); setOpts((o) => [...o, { value: n, label: n }]); setV([n]); toast.success("ເພີ່ມ " + n) } }} />
    </div>
  )
}

/** B10: segmented start choice under the title. */
export function HeadSlotDemo() {
  const [kind, setKind] = React.useState("new")
  return (
    <Dialog><DialogTrigger asChild><Button variant="outline"><UserPlus />ຮັບເຂົ້າວຽກ…</Button></DialogTrigger>
      <FormDialogContent title="ຮັບເຂົ້າວຽກ" size="md"
        belowTitle={<ToggleGroup type="single" variant="segmented" value={kind} onValueChange={(x) => x && setKind(x)} aria-label="ແບບການຮັບ" className="w-full sm:w-auto">
          <ToggleGroupItem value="new">ຄົນໃໝ່</ToggleGroupItem><ToggleGroupItem value="back">ຮັບກັບຄືນ</ToggleGroupItem></ToggleGroup>}
        footer={<FormActions primary={<Button variant="action">ບັນທຶກ</Button>} />}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={kind === "new" ? "ຊື່ຜູ້ສະໝັກ" : "ພະນັກງານເກົ່າ"} htmlFor="k9-who"><Input id="k9-who" /></Field>
          <Field label="ວັນເລີ່ມວຽກ" htmlFor="k9-start"><Input id="k9-start" placeholder="ວວ/ດດ/ປປປປ" /></Field>
        </div>
      </FormDialogContent>
    </Dialog>
  )
}

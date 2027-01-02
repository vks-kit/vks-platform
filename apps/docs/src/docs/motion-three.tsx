/** Draft: SweepReveal, ProgressButton, initInterruptible. Demos shared with the gallery; all names and numbers are made up. */
import * as React from "react"
import {
  Button, Field, Menu, MenuContent, MenuItem, MenuTrigger, ProgressButton, Sheet, SheetContent, SheetTitle, SkeletonList, Switch, SweepReveal, UserChip,
  initInterruptible, useEarlyUpload,
} from "@vks-kit/ui"
import { FileText, Upload } from "@vks-kit/ui/icons"

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const PEOPLE = [1, 2, 3, 4].map((n) => ({ name: "ພະນັກງານ 0" + n, sub: "ຈຸດຕົວຢ່າງ 0" + n }))

/** First load: skeleton, one sweep, content. Reload starts a new first load by changing the key. */
export function SweepRevealDemo() {
  const [n, setN] = React.useState(0), [data, setData] = React.useState<typeof PEOPLE | null>(null)
  React.useEffect(() => { let on = true; setData(null); wait(1200).then(() => { if (on) setData(PEOPLE) }); return () => { on = false } }, [n])
  return (
    <div className="grid w-full max-w-md gap-3">
      <Button variant="outline" className="justify-self-start" onClick={() => setN((x) => x + 1)} disabled={!data}>ເປີດຄືນໃໝ່</Button>
      <SweepReveal key={n} loading={!data} skeleton={<SkeletonList rows={4} />}>
        {() => <div className="divide-y rounded-xl border bg-card">{data?.map((r) => <div key={r.name} className="p-3"><UserChip name={r.name} sub={r.sub} /></div>)}</div>}
      </SweepReveal>
    </div>
  )
}

/** A real useEarlyUpload behind the button; the upload itself is pretended. The switch makes it break at 60 %. */
export function ProgressButtonDemo() {
  const [fail, setFail] = React.useState(false), broken = React.useRef(fail)
  broken.current = fail
  const up = useEarlyUpload(async (_file, { onProgress, signal }) => {
    for (let p = 0; p <= 100; p += 4) {
      if (signal.aborted) throw new Error("aborted")
      if (broken.current && p >= 60) throw new Error("no signal")
      onProgress(p); await wait(90)
    }
    return "file-id"
  })
  const file = up.items[0]
  const state = !file ? "idle" : file.status === "uploading" ? "busy" : file.status
  const start = () => { up.reset(); up.add(new File([new Uint8Array(1000)], "example.pdf", { type: "application/pdf" })) }
  return (
    <div className="grid w-full max-w-sm gap-4">
      <ProgressButton state={state} progress={file?.progress} onClick={start} onRetry={() => { setFail(false); broken.current = false; if (file) up.retry(file) }}><Upload />ອັບໂຫຼດເອກະສານ</ProgressButton>
      <ProgressButton variant="action" className="justify-self-start" state={state} progress={file?.progress} busyLabel="ກຳລັງສົ່ງ" doneLabel="ສົ່ງແລ້ວ" onClick={start}>ສົ່ງ</ProgressButton>
      <Field label="ໃຫ້ເນັດຂາດຢູ່ 60%"><Switch checked={fail} onCheckedChange={setFail} /></Field>
    </div>
  )
}

/** Opens a sheet and closes it again part of the way up, with the fix on or off, so the difference is easy to see. */
export function InterruptibleDemo() {
  const [smooth, setSmooth] = React.useState(true), [open, setOpen] = React.useState(false)
  React.useEffect(() => (smooth ? initInterruptible() : undefined), [smooth])
  const half = async () => { setOpen(true); await wait(140); setOpen(false) }
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Field label="ປ່ຽນທິດທາງກາງທາງ"><Switch checked={smooth} onCheckedChange={setSmooth} /></Field>
      <div className="flex flex-wrap gap-2">
        <Button onClick={half}>ເປີດແລ້ວປິດທັນທີ</Button>
        <Button variant="outline" onClick={() => setOpen(true)}>ເປີດ</Button>
        <Menu><MenuTrigger asChild><Button variant="outline">ເມນູ</Button></MenuTrigger>
          <MenuContent><MenuItem><FileText />ເອກະສານ</MenuItem><MenuItem><Upload />ອັບໂຫຼດ</MenuItem></MenuContent></Menu>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom"><SheetTitle>ແຜ່ນຕົວຢ່າງ</SheetTitle>
          <div className="grid gap-3 py-4">{PEOPLE.map((r) => <UserChip key={r.name} name={r.name} sub={r.sub} />)}</div></SheetContent>
      </Sheet>
    </div>
  )
}

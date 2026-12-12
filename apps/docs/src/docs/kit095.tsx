/**
 * 0.9.2 demos: the high-craft transitions (SwapText, IconSwap, Reveal, ShimmerText, CardStack, SearchBox clear,
 * NumberTicker pop, Select morph, Fab actions, squircle corners). Shared by the docs entries (kit095-docs) and the gallery.
 */
import * as React from "react"
import {
  Badge, Button, Card, CardContent, CardStack, CopyButton, Fab, Field, IconSwap, Input, NumberTicker, Reveal, SearchBox, Select, SelectContent,
  SelectItem, SelectTrigger, SelectValue, ShimmerText, SkeletonList, SubmitButton, SwapText, SyncStatus, UserChip, toast,
} from "@vks-kit/ui"
import { Moon, Phone, ScanLine, Siren, Sun, TriangleAlert } from "@vks-kit/ui/icons"

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** 1 · SubmitButton pendingLabel → doneLabel, each label sliding in. */
export function SwapSaveDemo() {
  const [error, save] = React.useActionState(async (_: string | null, form: FormData) => {
    await wait(1100)
    return String(form.get("name") ?? "").trim() ? null : "ໃສ່ຊື່ສະຖານທີ່ກ່ອນ"
  }, null)
  return (
    <form action={save} className="grid w-full max-w-sm gap-3">
      <Field label="ຊື່ສະຖານທີ່" error={error ?? undefined}><Input name="name" defaultValue="ທະນາຄານ BCEL" invalid={!!error} /></Field>
      <SubmitButton pendingLabel="ກຳລັງບັນທຶກ…" doneLabel={error ? undefined : "ບັນທຶກແລ້ວ"}>ບັນທຶກ</SubmitButton>
    </form>
  )
}

/** SwapText on its own + IconSwap (theme toggle) + the CopyButton tick. */
export function SwapBitsDemo() {
  const steps = ["ລໍຖ້າ", "ກຳລັງກວດ…", "ຜ່ານແລ້ວ"]
  const [i, setI] = React.useState(0), [dark, setDark] = React.useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" className="min-w-36" onClick={() => setI((x) => (x + 1) % steps.length)}><SwapText>{steps[i]}</SwapText></Button>
      <Button variant="outline" size="icon" aria-label={dark ? "ໂໝດແຈ້ງ" : "ໂໝດມືດ"} onClick={() => setDark((d) => !d)}><IconSwap state={dark}>{dark ? <Moon /> : <Sun />}</IconSwap></Button>
      <span className="inline-flex items-center gap-1 rounded-lg border bg-card pl-3 font-mono text-sm">G-2026-0142<CopyButton value="G-2026-0142" label="ສຳເນົາລະຫັດ" /></span>
    </div>
  )
}

const ROWS = [
  { name: "ສົມຊາຍ ວົງສະຫວັນ", sub: "Post A · ປະຕູໜ້າ · 06:00–18:00" },
  { name: "ນາງບົວ ພົມມະຈັນ", sub: "Post B · ລານຈອດລົດ · 06:00–18:00" },
  { name: "ທ້າວດາວ ສີສຸວັນ", sub: "Post C · ຫໍພັກ · 18:00–06:00" },
  { name: "ຄຳແພງ ໄຊຍະວົງ", sub: "Patrol · ຮອບນອກ · 18:00–06:00" },
]
/** 2 · skeleton → Reveal. */
export function RevealDemo() {
  const [loading, setLoading] = React.useState(false), [n, setN] = React.useState(0)
  const reload = async () => { setLoading(true); await wait(1100); setLoading(false); setN((x) => x + 1) }
  return (
    <div className="grid w-full max-w-md gap-3">
      <Button variant="outline" className="justify-self-start" onClick={reload} disabled={loading}>ໂຫຼດຄືນ</Button>
      {loading ? <SkeletonList rows={4} /> : (
        <Reveal key={n} className="divide-y rounded-xl border bg-card">{ROWS.map((r) => <div key={r.name} className="p-3"><UserChip name={r.name} sub={r.sub} /></div>)}</Reveal>
      )}
    </div>
  )
}

/** 5 · ShimmerText in SyncStatus while syncing. */
export function ShimmerDemo() {
  const [syncing, setSyncing] = React.useState(true)
  return (
    <div className="grid w-full max-w-md gap-3">
      <SyncStatus queued={12} syncing={syncing} lastSyncAt={Date.now() - 120000} onRetry={() => setSyncing(true)} />
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="warning"><ShimmerText>ກຳລັງສົ່ງ 12 ລາຍການ…</ShimmerText></Badge>
        <Button variant="outline" size="sm" onClick={() => setSyncing((s) => !s)}>{syncing ? "ຢຸດ" : "Sync"}</Button>
      </div>
    </div>
  )
}

/** 6 · SearchBox: the old words dissolve on ×. */
export function DissolveDemo() {
  const [q, setQ] = React.useState("ສົມຊາຍ ວົງສະຫວັນ")
  return <div className="grid w-full max-w-sm gap-2"><SearchBox value={q} onChange={setQ} /><Button variant="ghost" size="sm" className="justify-self-start" onClick={() => setQ("ສົມຊາຍ ວົງສະຫວັນ")}>ໃສ່ຄືນ</Button></div>
}

/** 7 · Select morph vs default. */
export function MorphDemo() {
  const opts = ["ປະຈຳການ", "ພັກວຽກ", "ລາພັກ", "ຂາດວຽກ"]
  const pick = (morph: boolean) => (
    <Select defaultValue="ປະຈຳການ">
      <SelectTrigger aria-label={morph ? "ສະຖານະ (morph)" : "ສະຖານະ"}><SelectValue /></SelectTrigger>
      <SelectContent morph={morph}>{opts.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  )
  return (
    <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
      <div className="grid gap-1.5"><span className="text-xs font-semibold text-muted-foreground">morph</span>{pick(true)}</div>
      <div className="grid gap-1.5"><span className="text-xs font-semibold text-muted-foreground">default</span>{pick(false)}</div>
    </div>
  )
}

/** 8 · NumberTicker mode="pop" next to the counting one. */
export function PopDemo() {
  const [v, setV] = React.useState(1284)
  return (
    <div className="flex flex-wrap items-end gap-8">
      <div><div className="text-xs text-muted-foreground">mode="pop"</div><NumberTicker mode="pop" value={v} className="text-4xl font-bold" /></div>
      <div><div className="text-xs text-muted-foreground">mode="count"</div><NumberTicker value={v} className="text-4xl font-bold" /></div>
      <Button variant="outline" onClick={() => setV(800 + Math.floor(Math.random() * 1200))}>ຄ່າໃໝ່</Button>
    </div>
  )
}

/** 10 · CardStack of incident alerts. */
export function StackDemo() {
  const alerts = [
    { t: "Post B · ປະຕູບໍ່ໄດ້ລັອກ", m: "22:14 · ດ່ວນ", tone: "text-destructive" },
    { t: "Patrol · ພາດຈຸດກວດ 3", m: "21:50", tone: "text-warning" },
    { t: "Post A · ຍາມມາຊ້າ 10 ນາທີ", m: "21:02", tone: "text-warning" },
  ]
  return (
    <div className="w-full max-w-sm pb-4">
      <CardStack label="3 ແຈ້ງເຕືອນ">
        {alerts.map((a) => (
          <Card key={a.t} className="shadow-md"><CardContent className="flex items-center gap-3 p-3">
            <TriangleAlert className={"size-5 shrink-0 " + a.tone} aria-hidden />
            <div className="min-w-0"><div className="truncate text-sm font-semibold leading-normal">{a.t}</div><div className="text-xs leading-normal text-muted-foreground">{a.m}</div></div>
          </CardContent></Card>
        ))}
      </CardStack>
      <p className="mt-2 text-xs leading-normal text-muted-foreground">Hover ຫຼື Tab ເພື່ອກາງອອກ · ແຕະເທິງມືຖື</p>
    </div>
  )
}

/** 11 · Fab with actions (shown in place here; in an app it floats above the bottom nav on phones). */
export function FabActionsDemo() {
  return (
    <div className="relative h-72 w-full max-w-xs">
      <Fab label="ເມນູ" className="absolute bottom-2 right-2 md:block" actions={[
        { label: "ສະແກນ", icon: <ScanLine />, onClick: () => toast("ສະແກນ") },
        { label: "ລາຍງານເຫດ", icon: <Siren />, onClick: () => toast("ລາຍງານເຫດ") },
        { label: "ໂທຫາຫົວໜ້າ", icon: <Phone />, onClick: () => toast("ໂທຫາຫົວໜ້າ") },
      ]} />
    </div>
  )
}

/** 4 · squircle corners + concentric radius. */
export function CornersDemo() {
  return (
    <div className="grid w-full max-w-md gap-4 sm:grid-cols-2">
      <div className="grid gap-2">
        <span className="text-xs font-semibold text-muted-foreground">r − p: 20 − 12 = 8 px</span>
        <div className="vks-squircle grid gap-2 rounded-[20px] vks-hero p-3" style={{ ["--r" as string]: "20px", ["--p" as string]: "12px" } as React.CSSProperties}>
          <div className="px-1"><div className="text-xs opacity-80">ກວດຄົບມື້ນີ້</div><div className="text-2xl font-bold">87%</div></div>
          <Button variant="gold" className="vks-inner-r">ເບິ່ງລາຍລະອຽດ</Button>
        </div>
      </div>
      <div className="grid gap-2">
        <span className="text-xs font-semibold text-muted-foreground">same radius inside (avoid)</span>
        <div className="grid gap-2 rounded-[20px] vks-hero p-3">
          <div className="px-1"><div className="text-xs opacity-80">ກວດຄົບມື້ນີ້</div><div className="text-2xl font-bold">87%</div></div>
          <Button variant="gold" className="rounded-[20px]">ເບິ່ງລາຍລະອຽດ</Button>
        </div>
      </div>
    </div>
  )
}

/**
 * 0.9.3 demos: the 12 ideas from the shared reels (TopProgress, SearchBox busy, BlurImage, useEarlyUpload, FitText,
 * BottomNav hideOnScroll, touch sizes, Tabs swipeable, FormActions danger left, input-label advice, text wrap, spacing).
 * Shared by the docs entries (kit096-docs) and the gallery.
 */
import * as React from "react"
import { createPortal } from "react-dom"
import {
  BlurImage, BottomNav, Button, Field, FileItem, FormActions, Input, KpiHero, KpiStrip, SearchBox, Skeleton, StatCard, Tabs, TabsContent,
  TabsList, TabsTrigger, TopProgress, useEarlyUpload, toast,
} from "@vks-kit/ui"
import { Camera, ClipboardList, House, Pencil, Trash2, UserRound, Wallet } from "@vks-kit/ui/icons"

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
/** Placeholder art filled with the live theme tokens (no raw colours in apps/). */
const tok = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim()
const scene = (a: string, b: string, w: number, h: number) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><path d="M0 46 L18 30 L30 40 L44 24 L64 44 V64 H0Z" fill="${b}" opacity=".8"/><circle cx="48" cy="14" r="6" fill="${a}" opacity=".9"/></svg>`)

/** 1 · TopProgress: a 3 s "server call" with and without the bar. */
export function TopProgressDemo() {
  const [busy, setBusy] = React.useState(false)
  const load = async () => { setBusy(true); await wait(3000); setBusy(false) }
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Button onClick={load} disabled={busy}>{busy ? "ກຳລັງໂຫລດ…" : "ໂຫລດລາຍງານ (3 ວິ)"}</Button>
      <div className="grid gap-2 rounded-xl border bg-card p-3">
        {busy ? [1, 2, 3].map((k) => <Skeleton key={k} className="h-9" />) : ["ສົມຊາຍ · ປະຕູໜ້າ", "ນາງບົວ · ລານຈອດລົດ", "ທ້າວດາວ · ຫໍພັກ"].map((t) => <div key={t} className="flex h-9 items-center text-sm">{t}</div>)}
      </div>
      <p className="text-xs leading-normal text-muted-foreground">Watch the very top of the window: a gold bar runs while the data loads.</p>
      <TopProgress active={busy} />
    </div>
  )
}

/** 2 · FitText on KpiHero / StatCard / KpiStrip at phone width. */
export function FitTextDemo() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      <div className="w-full max-w-[300px]"><KpiHero label="ລາຍຮັບເດືອນນີ້" value="125,000,000" unit="ກີບ" hint="+4% ຈາກເດືອນກ່ອນ" tone="success" icon={<Wallet />} /></div>
      <div className="w-full max-w-[220px]"><StatCard label="ຄ່າຈ້າງລວມ" value="₭ 1,284,500,000" icon={<Wallet />} /></div>
      <KpiStrip className="sm:col-span-2" items={[{ label: "ຄ້າງຈ່າຍ", value: "₭ 98,750,000" }, { label: "ຈ່າຍແລ້ວ", value: "₭ 412,600,000", tone: "success" }]} />
    </div>
  )
}

const NAMES = ["ສົມຊາຍ ວົງສະຫວັນ", "ສົມພອນ ແກ້ວມະນີ", "ນາງບົວ ພົມມະຈັນ", "ທ້າວດາວ ສີສຸວັນ", "ຄຳແພງ ໄຊຍະວົງ", "ສົມສັກ ພູມມະວົງ"]
/** 3 · SearchBox busy while a (fake) server search runs. */
export function SearchBusyDemo() {
  const [q, setQ] = React.useState(""), [busy, setBusy] = React.useState(false), [hits, setHits] = React.useState(NAMES)
  React.useEffect(() => {
    let live = true; setBusy(true)
    const t = setTimeout(() => { if (live) { setHits(NAMES.filter((n) => n.includes(q.trim()))); setBusy(false) } }, q ? 1100 : 0)
    return () => { live = false; clearTimeout(t) }
  }, [q])
  return (
    <div className="grid w-full max-w-sm gap-2">
      <SearchBox value={q} onChange={setQ} label="ຄົ້ນຫາພະນັກງານ" placeholder="ພິມ ສົມ…" busy={busy} busyLabel="ກຳລັງຄົ້ນຫາໃນ 412 ລາຍການ…" />
      <ul className="grid gap-1 text-sm">{hits.map((n) => <li key={n} className="rounded-lg bg-muted/50 px-3 py-2">{n}</li>)}{!busy && !hits.length && <li className="px-3 py-2 text-muted-foreground">ບໍ່ພົບ</li>}</ul>
    </div>
  )
}

/** 4 · BottomNav hideOnScroll: switch on a real one at the bottom of this page (portal: the docs card would trap position:fixed), then scroll. */
export function HideNavDemo() {
  const [on, setOn] = React.useState(false), [tab, setTab] = React.useState("home")
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Button variant={on ? "outline" : "default"} onClick={() => setOn(!on)}>{on ? "ປິດ bar ທົດລອງ" : "ເປີດ bar ທົດລອງ ແລ້ວເລື່ອນໜ້າ"}</Button>
      <p className="text-xs leading-normal text-muted-foreground">Scroll down: the bar slides away after 48 px. Scroll up a little: it comes back. Short pages and open sheets never hide it.</p>
      {on && createPortal(<BottomNav hideOnScroll active={tab} onNavigate={setTab} items={[{ id: "home", label: "ໜ້າຫຼັກ", icon: <House /> }, { id: "shift", label: "ກະ", icon: <ClipboardList /> }, { id: "me", label: "ຂ້ອຍ", icon: <UserRound /> }]} />, document.body)}
    </div>
  )
}

/** 5 · Small buttons: 44 px on any touch screen, 36 px only with a mouse on desktop. */
export function TouchSizeDemo() {
  const ref = React.useRef<HTMLButtonElement>(null)
  const [h, setH] = React.useState(0), [fine, setFine] = React.useState(false)
  React.useEffect(() => {
    const mq = matchMedia("(pointer: fine)")
    const m = () => { setFine(mq.matches); setH(ref.current?.offsetHeight ?? 0) }; m()
    window.addEventListener("resize", m); mq.addEventListener("change", m)
    return () => { window.removeEventListener("resize", m); mq.removeEventListener("change", m) }
  }, [])
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2"><Button ref={ref} size="sm" variant="outline"><Pencil />ແກ້ໄຂ</Button><Button size="sm">ອະນຸມັດ</Button></div>
      <p className="text-xs leading-normal text-muted-foreground tabular-nums">This screen: {fine ? "mouse" : "touch"} · button {h} px</p>
    </div>
  )
}

/** 6 · BlurImage: tiny blurred preview first, the photo fades in when it arrives. */
export function BlurImageDemo() {
  const [n, setN] = React.useState(0), [ready, setReady] = React.useState(false)
  React.useEffect(() => { setReady(false); const t = setTimeout(() => setReady(true), 1400); return () => clearTimeout(t) }, [n])
  const pics = [["--chart-1", "--chart-2"], ["--chart-3", "--chart-4"], ["--chart-5", "--chart-1"]].map(([a, b]) => ({ full: scene(tok(a), tok(b), 640, 640), tiny: scene(tok(a), tok(b), 8, 8) }))
  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="grid grid-cols-3 gap-1.5">{pics.map((p, k) => <BlurImage key={n + "-" + k} src={ready ? p.full : ""} preview={p.tiny} alt={"ຮູບ " + (k + 1)} className="aspect-square rounded-xl" />)}</div>
      <Button variant="outline" onClick={() => setN(n + 1)}>ໂຫລດໃໝ່ (ຊ້າ 1.4 ວິ)</Button>
    </div>
  )
}

/** 7 · useEarlyUpload: the photo uploads while the note is typed; Save only waits for what is left. */
export function EarlyUploadDemo() {
  const up = useEarlyUpload(async (_file, { onProgress, signal }) => {
    for (let p = 0; p <= 100; p += 10) { if (signal.aborted) throw new Error("aborted"); onProgress(p); await wait(350) }
    return "photo-id"
  })
  const pick = () => up.add(new File([new Uint8Array(820_000)], "patrol-" + (up.items.length + 1) + ".jpg", { type: "image/jpeg" }))
  const save = async () => { const t = performance.now(); await up.settle(); toast.success("ບັນທຶກແລ້ວ · ລໍຖ້າ " + Math.round((performance.now() - t) / 100) / 10 + " ວິ"); up.reset() }
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Button variant="outline" onClick={pick}><Camera />ຖ່າຍຮູບ</Button>
      {up.items.map((u) => <FileItem key={u.id} name={u.file.name} size={u.file.size} progress={u.progress} meta={u.status === "done" ? "ອັບໂຫລດແລ້ວ" : u.status === "error" ? "ບໍ່ສຳເລັດ" : undefined} onRemove={() => up.remove(u.id)} />)}
      <Field label="ບັນທຶກ"><Input placeholder="ປະຕູໜ້າ ປົກກະຕິ" /></Field>
      <Button onClick={save} disabled={!up.items.length}>{up.busy ? "ບັນທຶກ (ຮູບຍັງອັບໂຫລດ…)" : "ບັນທຶກ"}</Button>
    </div>
  )
}

/** 9 · FormActions: a destructive "more" action sits at the far left on desktop. */
export function DangerLeftDemo() {
  return (
    <div className="w-full rounded-xl border bg-popover px-4 py-3">
      <FormActions primary={<Button>ບັນທຶກ</Button>} secondary={[<Button key="c" variant="outline">ຍົກເລີກ</Button>]}
        more={[{ label: "ລຶບ", icon: <Trash2 />, destructive: true, onPress: () => toast("ລຶບ") }]} />
    </div>
  )
}

/** 10 · text-wrap: balance (headings) / pretty (paragraphs), Latin and Lao. */
export function TextWrapDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="w-[180px] max-w-full"><h3 className="text-xl font-bold leading-normal">Guard attendance this week for all sites</h3><p className="mt-1 text-xs text-muted-foreground">Heading: balanced lines</p></div>
      <div className="w-[200px] max-w-full"><h3 className="text-xl font-bold leading-normal">ລາຍງານການກວດກາ ປະຈຳອາທິດ ທຸກສະຖານທີ່</h3><p className="mt-1 text-xs text-muted-foreground">Lao heading: breaks stay at word edges</p></div>
    </div>
  )
}

/** 12 · Tabs swipeable: on a phone, swipe the panel left/right. */
export function SwipeTabsDemo() {
  return (
    <Tabs swipeable defaultValue="today" className="w-full max-w-sm">
      <TabsList className="w-full"><TabsTrigger value="today">ມື້ນີ້</TabsTrigger><TabsTrigger value="week">ອາທິດ</TabsTrigger><TabsTrigger value="month">ເດືອນ</TabsTrigger></TabsList>
      {[["today", "ກວດ 4/4 ຈຸດ · ປົກກະຕິ"], ["week", "28 ຄັ້ງ · ຕົງເວລາ 96%"], ["month", "121 ຄັ້ງ · ຂາດ 3"]].map(([v, t]) => (
        <TabsContent key={v} value={v}><div className="flex h-28 items-center justify-center rounded-xl border bg-card text-sm">{t}<span className="ml-2 text-xs text-muted-foreground">← ປັດ →</span></div></TabsContent>
      ))}
    </Tabs>
  )
}

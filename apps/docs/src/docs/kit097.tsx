/**
 * 0.9.3 (part 2) demos: the 9 gaps from Charles Liu + Design Motion (no-flash theme, toast line pause, hover dead zones,
 * anchor offset, calmer badge pop, table density, status icons, soft settings rows, useFieldCheck).
 * Shared by the docs entries (kit097-docs) and the gallery.
 */
import * as React from "react"
import {
  Badge, Button, DataTable, DensityPicker, Field, Input, SettingsRow, SettingsSection, Switch, Tabs, TabsContent, TabsList, TabsTrigger,
  checkFields, themeScript, toast, useFieldCheck, useTheme, type Column,
} from "@vks-kit/ui"
import { Bell, Moon } from "@vks-kit/ui/icons"

/** 1 · themeScript: what goes in index.html, and a reload test. */
export function NoFlashDemo() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="grid w-full max-w-md gap-3">
      <pre className="max-w-full overflow-x-auto rounded-xl bg-bar p-3 text-[11px] leading-relaxed text-bar-foreground">{"<script>" + themeScript() + "</script>"}</pre>
      <Button variant="outline" onClick={() => { setTheme(theme === "dark" ? "light" : "dark"); setTimeout(() => location.reload(), 150) }}>
        <Moon />{theme === "dark" ? "ກັບໂໝດແຈ້ງ ແລ້ວໂຫລດໃໝ່" : "ໂໝດມືດ ແລ້ວໂຫລດໃໝ່"}
      </Button>
      <p className="text-xs leading-normal text-muted-foreground">This page has the script: in dark mode a reload stays dark from the first frame.</p>
    </div>
  )
}

/** 2 · Toast countdown line pauses while the app is hidden. */
export function ToastPauseDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Button onClick={() => toast.error("ສົ່ງບໍ່ສຳເລັດ, ລອງໃໝ່")}>ສະແດງ toast</Button>
      <p className="text-xs leading-normal text-muted-foreground">Show it, switch to another tab or app for a few seconds, come back: the toast and its thin countdown line are both where you left them.</p>
    </div>
  )
}

/** 3 · Tabs underline: no dead zone between tabs (the sidebar has the same fix). */
export function DeadZoneDemo() {
  return (
    <Tabs defaultValue="a" className="w-full max-w-sm">
      <TabsList variant="underline"><TabsTrigger value="a">ມື້ນີ້</TabsTrigger><TabsTrigger value="b">ອາທິດ</TabsTrigger><TabsTrigger value="c">ເດືອນ</TabsTrigger></TabsList>
      <TabsContent value="a"><p className="text-xs leading-normal text-muted-foreground">Slide the mouse along the tabs: the pointer is always on a tab, never in a 4 px gap.</p></TabsContent>
      <TabsContent value="b"><p className="text-sm">ອາທິດ</p></TabsContent>
      <TabsContent value="c"><p className="text-sm">ເດືອນ</p></TabsContent>
    </Tabs>
  )
}

/** 4 · scroll-margin-top: jump to an id under the sticky docs header. */
export function AnchorDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Button variant="outline" onClick={() => document.getElementById("anchor-demo-target")?.scrollIntoView({ behavior: "smooth" })}>ໄປທີ່ “2 · ເຫດການ”</Button>
      <div className="h-40 rounded-xl border border-dashed p-3 text-xs text-muted-foreground">…</div>
      <h3 id="anchor-demo-target" className="text-lg font-bold leading-normal">2 · ເຫດການ</h3>
      <p className="text-sm leading-normal">The heading stops below the sticky header instead of under it.</p>
    </div>
  )
}

/** 5 · Badge pop: from 60%, no bounce. */
export function BadgePopDemo() {
  const [n, setN] = React.useState(3)
  return (
    <div className="flex items-center gap-4">
      <span className="relative inline-grid size-11 place-items-center rounded-full bg-muted [&_svg]:size-5"><Bell />
        <span key={n} className="vks-badge-pop absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-destructive px-1 text-center text-[11px] leading-5 text-destructive-foreground">{n}</span></span>
      <Button variant="outline" onClick={() => setN(n + 1)}>+1</Button>
    </div>
  )
}

type Guard = { id: string; name: string; site: string; shift: string; status: "on" | "late" | "off" }
const GUARDS: Guard[] = [
  { id: "G001", name: "ສົມຊາຍ ວົງສະຫວັນ", site: "BCEL ສຳນັກງານໃຫຍ່", shift: "06:00–18:00", status: "on" },
  { id: "G014", name: "ນາງບົວ ພົມມະຈັນ", site: "ໂຮງແຮມ ຂ", shift: "06:00–18:00", status: "late" },
  { id: "G027", name: "ທ້າວດາວ ສີສຸວັນ", site: "ຫໍພັກ ນັກສຶກສາ", shift: "18:00–06:00", status: "on" },
  { id: "G033", name: "ຄຳແພງ ໄຊຍະວົງ", site: "ປ້ອມ A", shift: "18:00–06:00", status: "off" },
]
const STATUS = { on: <Badge variant="success" icon>ຢູ່ປ້ອມແລ້ວ</Badge>, late: <Badge variant="warning" icon>ມາຊ້າ</Badge>, off: <Badge variant="neutral" icon>ພັກ</Badge> }
const COLS: Column<Guard>[] = [
  { key: "id", header: "ລະຫັດ", cell: (g) => <span className="font-mono">{g.id}</span> },
  { key: "name", header: "ຊື່", cell: (g) => <span className="whitespace-nowrap font-semibold">{g.name}</span>, primary: true },
  { key: "site", header: "ຈຸດ", cell: (g) => <span className="whitespace-nowrap">{g.site}</span> },
  { key: "shift", header: "ກະ", cell: (g) => <span className="whitespace-nowrap tabular-nums">{g.shift}</span> },
  { key: "status", header: "ສະຖານະ", cell: (g) => STATUS[g.status] },
]
/** 6 · DataTable density + DensityPicker (saved per person, per table). */
export function DensityDemo() {
  return (
    <div className="grid w-full min-w-0 gap-2">
      <div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold">ຍາມມື້ນີ້</span><DensityPicker densityKey="docs-guards" /></div>
      <DataTable mode="table" densityKey="docs-guards" columns={COLS} rows={GUARDS} rowKey={(g) => g.id} />
    </div>
  )
}

/** 7 · Badge icon: status readable without colour. */
export function BadgeIconDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="success" icon>ອະນຸມັດແລ້ວ</Badge><Badge variant="danger" icon>ຖືກປະຕິເສດ</Badge><Badge variant="warning" icon>ລໍຖ້າ</Badge>
      <Badge variant="info" icon>ສົ່ງແລ້ວ</Badge><Badge variant="gold" icon>VIP</Badge><Badge variant="neutral" icon>ປິດແລ້ວ</Badge>
    </div>
  )
}

/** 8 · SettingsSection: soft inset dividers. */
export function SoftSettingsDemo() {
  const [a, setA] = React.useState(true), [b, setB] = React.useState(true), [c, setC] = React.useState(false)
  return (
    <SettingsSection header="ການແຈ້ງເຕືອນ" sub="ເລືອກວ່າຈະໃຫ້ແຈ້ງແບບໃດ" className="w-full max-w-md">
      <SettingsRow label="ສຽງ" help="ເມື່ອມີເຫດດ່ວນ"><Switch checked={a} onCheckedChange={setA} aria-label="ສຽງ" /></SettingsRow>
      <SettingsRow label="ສັ່ນ"><Switch checked={b} onCheckedChange={setB} aria-label="ສັ່ນ" /></SettingsRow>
      <SettingsRow label="ອີເມວ" help="ສະຫຼຸບປະຈຳວັນ"><Switch checked={c} onCheckedChange={setC} aria-label="ອີເມວ" /></SettingsRow>
    </SettingsSection>
  )
}

/** 9 · useFieldCheck: no red while typing; after blur or Save it follows the value live. */
export function FieldCheckDemo() {
  const [phone, setPhone] = React.useState(""), [name, setName] = React.useState("")
  const p = useFieldCheck(phone, (v) => (v.replace(/\D/g, "").length < 10 ? "ເບີໂທຕ້ອງມີ 10 ຕົວເລກ (020 xxxx xxxx)" : undefined))
  const n = useFieldCheck(name, (v) => (!v.trim() ? "ໃສ່ຊື່ກ່ອນ" : undefined))
  return (
    <form className="grid w-full max-w-sm gap-3" onSubmit={(e) => { e.preventDefault(); if (checkFields(n, p)) { toast.success("ບັນທຶກແລ້ວ"); n.reset(); p.reset() } }}>
      <Field label="ຊື່" error={n.error}><Input value={name} onChange={(e) => setName(e.target.value)} onBlur={n.onBlur} invalid={!!n.error} /></Field>
      <Field label="ເບີໂທ" error={p.error}><Input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={p.onBlur} invalid={!!p.error} /></Field>
      <Button type="submit">ບັນທຶກ</Button>
    </form>
  )
}

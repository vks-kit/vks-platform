import * as React from "react"
import { createPortal } from "react-dom"
import { Bell, Building2, CalendarDays, ClipboardList, FileText, Home, MapPin, OctagonAlert, Pause, Phone, Play, ScanLine, Settings, Square, UserRound, Users } from "@vks-kit/ui/icons"
import { Avatar, Badge, Button, Chip, Switch, TabBar, toast, type NavItem } from "@vks-kit/ui"
import { useT } from "./kit"

/* TabBar demos. The bars are always in Lao, as in the apps; every name, place and number is made up. */
export type BarKind = "search" | "action" | "live" | "shrink" | "more"
const home: NavItem = { id: "home", label: "ໜ້າຫຼັກ", icon: <Home /> }, tasks: NavItem = { id: "tasks", label: "ວຽກ", icon: <ClipboardList />, badge: 3 }
const staff: NavItem = { id: "staff", label: "ພະນັກງານ", icon: <Users /> }, sites: NavItem = { id: "sites", label: "ຈຸດ", icon: <Building2 /> }
const roster: NavItem = { id: "roster", label: "ຕາຕະລາງກະ", short: "ຕາຕະລາງ", icon: <CalendarDays /> }, alerts: NavItem = { id: "alerts", label: "ແຈ້ງເຕືອນ", icon: <Bell />, badge: 2 }
const papers: NavItem = { id: "papers", label: "ເອກະສານ", icon: <FileText /> }, setup: NavItem = { id: "settings", label: "ຕັ້ງຄ່າ", icon: <Settings /> }, me: NavItem = { id: "me", label: "ຂ້ອຍ", icon: <UserRound /> }
const PAGES: Record<BarKind, { items: NavItem[]; start: string }> = {
  search: { items: [home, staff, me], start: "staff" },
  action: { items: [home, tasks, roster, me], start: "tasks" },
  live: { items: [home, tasks, sites, me], start: "home" },
  shrink: { items: [home, roster, staff, me], start: "roster" },
  more: { items: [home, tasks, staff, roster, sites, alerts, papers, setup], start: "home" },
}
const NAMES = ["ສົມຊາຍ", "ນາງບົວ", "ທ້າວດາວ", "ນາງຄຳ", "ທ້າວແສງ", "ນາງຈັນ", "ທ້າວບຸນ", "ນາງມະນີ"], POSTS = ["ປະຕູໜ້າ", "ບ່ອນຈອດລົດ", "ຄັງສິນຄ້າ", "ຫ້ອງຮັບແຂກ"]
const PEOPLE = Array.from({ length: 24 }, (_, i) => ({ id: i, name: NAMES[i % 8] + (i > 7 ? " " + (1 + Math.floor(i / 8)) : ""), post: POSTS[i % 4], code: "G" + String(i + 1).padStart(3, "0"), on: i % 5 !== 3 }))
const say = (s: string) => () => toast(s)

function Person({ p, onClick }: { p: (typeof PEOPLE)[number]; onClick?: () => void }) {
  return <button type="button" onClick={onClick} className="vks-press flex min-h-16 w-full min-w-0 items-center gap-3 rounded-2xl border bg-card px-3 py-2 text-left leading-relaxed">
    <Avatar name={p.name} size={40} className="shrink-0" />
    <span className="min-w-0 flex-1"><b className="block truncate text-sm">{p.name}</b><span className="block truncate text-xs text-muted-foreground">{p.code} · {p.post}</span></span>
    <Badge variant={p.on ? "success" : "neutral"}>{p.on ? "ເຂົ້າກະ" : "ພັກ"}</Badge>
  </button>
}

/** mm:ss since the round started. */
function useClock(running: boolean) {
  const [s, setS] = React.useState(724)
  React.useEffect(() => { if (!running) return; const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t) }, [running])
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0")
}

/** One whole phone page with one kind of bar. picker = a row of chips on top to go through all five. */
export function TabBarPage({ kind: first = "action", picker, scrollRef }: { kind?: BarKind; picker?: boolean; scrollRef?: React.RefObject<HTMLElement | null> }) {
  const t = useT()
  const [kind, setKind] = React.useState<BarKind>(first), [page, setPage] = React.useState(PAGES[first].start)
  const [fold, setFold] = React.useState(first === "shrink"), [q, setQ] = React.useState(""), [run, setRun] = React.useState<"on" | "paused" | "off">("on")
  const clock = useClock(kind === "live" && run === "on")
  const { items } = PAGES[kind], here = items.find((i) => i.id === page) ?? items[0]
  const top = () => (scrollRef?.current ?? window).scrollTo(0, 0)
  const pick = (k: BarKind) => { setKind(k); setPage(PAGES[k].start); setFold(k === "shrink"); setQ(""); setRun("on"); top() }
  const go = (id: string) => { setPage(id); top() }
  const found = q.trim() ? PEOPLE.filter((p) => (p.name + p.code + p.post).toLowerCase().includes(q.trim().toLowerCase())) : PEOPLE.slice(0, 5)
  const WHAT: [BarKind, string, string][] = [
    ["search", t("ຄົ້ນຫາ", "Search"), t("ຄົນເປີດແອັບມາ ໂດຍຮູ້ແລ້ວວ່າຊອກຫາຫຍັງ. ແຕະວົງມົນ ທາງຂວາ.", "People arrive knowing what they want. Tap the round button on the right.")],
    ["action", t("ປຸ່ມຫຼັກ", "Main action"), t("ມີວຽກໜຶ່ງ ທີ່ເຮັດຊ້ຳໆ. ແຕະປຸ່ມສີທອງ, ແລ້ວເລື່ອນໜ້າລົງ.", "One thing is done again and again. Tap the gold button, then scroll down.")],
    ["live", t("ກຳລັງເຮັດ", "Live"), t("ມີບາງຢ່າງກຳລັງແລ່ນຢູ່ ຕອນເບິ່ງໜ້າອື່ນ ເຊັ່ນ ຮອບລາດຕະເວນ.", "Something keeps running while people look at other pages, like a patrol round.")],
    ["shrink", t("ຫຍໍ້ລົງ", "Shrinking"), t("ໜ້າຍາວ. ເລື່ອນລົງ ແຖບຫຍໍ້ເປັນວົງມົນ, ເລື່ອນຂຶ້ນ ກໍກັບມາ.", "Long pages. Scroll down and the bar folds into a circle, scroll up and it is back.")],
    ["more", t("ເພີ່ມເຕີມ", "More"), t("ມີໜ້າຫຼາຍກວ່າ 4. ໜ້າທີ່ເລືອກ ຈະມາແທນບ່ອນສຸດທ້າຍ.", "More than four pages. The page you pick takes the last place.")],
  ]
  return <div className="mx-auto flex w-full max-w-lg flex-col gap-4 p-4 leading-relaxed" style={{ paddingBottom: "calc(var(--tab-bar-room, 7rem) + env(safe-area-inset-bottom))" }}>
    {picker && <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">{WHAT.map(([k, name]) => <Chip key={k} selected={k === kind} onClick={() => pick(k)} className="shrink-0">{name}</Chip>)}</div>}
    <p className="text-sm text-muted-foreground">{WHAT.find(([k]) => k === kind)![2]}</p>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {kind !== "shrink" && <label className="flex min-h-11 items-center gap-2.5 text-sm font-medium"><Switch checked={fold} onCheckedChange={setFold} />{t("ຫຍໍ້ລົງ ຕອນເລື່ອນນຳ", "Also fold while scrolling")}</label>}
      {kind === "live" && run === "off" && <Button size="sm" variant="outline" onClick={() => setRun("on")}><Play />{t("ເລີ່ມຮອບໃໝ່", "Start a round")}</Button>}
    </div>
    <h1 className="text-2xl font-bold">{here.label}</h1>
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">{PEOPLE.map((p) => <Person key={p.id} p={p} />)}</div>
    <TabBar items={items} active={page} onNavigate={go} shrink={fold} scrollRef={scrollRef}
      search={kind === "search" ? { placeholder: "ຄົ້ນຫາ ຊື່, ລະຫັດ, ຈຸດ", value: q, onChange: setQ,
        results: (close) => <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <p className="text-sm text-muted-foreground">{q.trim() ? "ພົບ " + found.length + " ຄົນ" : "ຫາກໍເປີດ"}</p>
          {found.slice(0, 20).map((p) => <Person key={p.id} p={p} onClick={() => { close(); toast(p.name) }} />)}
        </div> } : undefined}
      action={kind === "action" ? { label: "ສ້າງໃໝ່", extended: true, actions: [
        { label: "ສະແກນຈຸດ", icon: <ScanLine />, onClick: say("ສະແກນຈຸດ") }, { label: "ລາຍງານເຫດ", icon: <OctagonAlert />, onClick: say("ລາຍງານເຫດ") }, { label: "ໂທຫາຫົວໜ້າ", icon: <Phone />, onClick: say("ໂທຫາຫົວໜ້າ") },
      ] } : null}
      live={kind === "live" && run !== "off" ? { title: (run === "paused" ? "ພັກ " : "ລາດຕະເວນ ") + clock, note: "ປະຕູໜ້າ · 4/12 ຈຸດ", tone: run === "paused" ? "warning" : "success",
        action: { label: "ສະແກນ", onClick: say("ສະແກນຈຸດ") }, onOpen: say("ເປີດຮອບລາດຕະເວນ"),
        actions: [{ label: run === "paused" ? "ສືບຕໍ່" : "ພັກ", icon: run === "paused" ? <Play /> : <Pause />, onClick: () => setRun(run === "paused" ? "on" : "paused") }, { label: "ຈົບຮອບ", icon: <Square />, onClick: () => setRun("off") }] } : null} />
  </div>
}

/** The live bar with no tabs at all: a one-screen app, over a map. */
export function LiveAlonePage() {
  const t = useT(), clock = useClock(true)
  return <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-muted p-6 text-center leading-relaxed text-muted-foreground">
    <MapPin className="size-10" /><p className="text-sm">{t("ໜ້າດຽວ, ບໍ່ມີແທັບ. solid ເພາະຢູ່ເທິງແຜນທີ່.", "One screen, no tabs. solid because it sits on a map.")}</p>
    <TabBar items={[]} active="" onNavigate={() => {}} solid live={{ title: "ກຳລັງເດີນທາງ " + clock, note: "ໄປ ຄັງສິນຄ້າ", action: { label: "ຮອດແລ້ວ", onClick: say("ຮອດແລ້ວ") } }} />
  </div>
}

/** Gallery: the same page over the whole screen, scrolling in its own box (scrollRef). */
export function TabBarOverlayDemo() {
  const t = useT(), [on, setOn] = React.useState(false), box = React.useRef<HTMLDivElement>(null)
  return <>
    <Button variant="outline" onClick={() => setOn(true)}>{t("ເປີດໜ້າທົດລອງ", "Open the demo page")}</Button>
    {on && createPortal(<div ref={box} className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto max-w-lg px-4 pt-3"><Button size="sm" variant="ghost" onClick={() => setOn(false)}>{t("ປິດ", "Close")}</Button></div>
      <TabBarPage picker scrollRef={box} />
    </div>, document.body)}
  </>
}

/** #/frame/<id> pages for the phone previews. */
export const tabBarFrames: Record<string, React.FC> = {
  "tab-bar": () => <TabBarPage picker />, "tab-bar-search": () => <TabBarPage kind="search" />, "tab-bar-action": () => <TabBarPage kind="action" />, "tab-bar-live": () => <TabBarPage kind="live" />,
  "tab-bar-shrink": () => <TabBarPage kind="shrink" />, "tab-bar-more": () => <TabBarPage kind="more" />, "tab-bar-alone": LiveAlonePage,
}

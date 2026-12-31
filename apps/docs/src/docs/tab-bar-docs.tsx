import { PhoneFrame } from "./layout"
import type { Doc } from "./types"

const phone = (id: string, h = 500) => function TabBarPhone() { return <PhoneFrame frame={id} h={h} /> }

export const tabBarDocs: Doc[] = [
  {
    slug: "tab-bar", name: "Tab bar (floating)", group: "Layout & navigation", badge: "New", device: "mobile",
    desc: "The phone bar for new apps: one floating glass bar, five behaviours you turn on with props (search, main action, live, shrink, More). Read \"Which bar to pick\" before choosing. Apps on BottomNav keep it until they are moved on purpose.",
    file: "packages/ui/src/components/tab-bar.tsx", importLine: 'import { AppShell, TabBar, type TabBarProps } from "@vks-kit/ui"',
    usage: `Which bar to pick. Ask what people do most on this app, take one row, two at most:

- They arrive knowing what they want (a phone number, a guard, a site) → **search**
- They do one thing again and again (scan, add, report) → **action**
- Something keeps running while they look elsewhere (a patrol round, a shift, a trip) → **live**
- They read long lists or reports → **shrink**
- There are more than four pages → **More**, which comes by itself from the number of items

Good pairs: live + shrink, search + shrink, More + shrink, action + shrink. Not together: search + action + live. If you want three, one of them belongs on the page, not in the bar.`,
    demo: phone("tab-bar", 640),
    code: `// in an app: AppShell places it (phone only; the sidebar stays on desktop) and leaves room under the last row
<AppShell items={nav} active={page} onNavigate={setPage} title="VKS" phoneHeader={false}
  tabBar={{ shrink: true, action: { label: "ສະແກນ", icon: <ScanLine />, onClick: scan } }}>
  {content}
</AppShell>

// tabBar alone = the plain floating bar
<AppShell items={nav} active={page} onNavigate={setPage} tabBar>…</AppShell>`,
    examples: [
      { id: "search", title: "Search: people arrive knowing what they want", note: "The field grows out of the round button and the keyboard opens at once; the tabs fold into a circle that shows where they came from. The placeholder says what can be searched. Results sit at the bottom, near the thumb. Three tabs fit beside it; more than that and the rest open from More.", demo: phone("tab-bar-search"),
        code: `const [q, setQ] = useState("")
<TabBar items={nav} active={page} onNavigate={setPage}
  search={{ placeholder: "ຄົ້ນຫາ ຊື່, ລະຫັດ, ຈຸດ", value: q, onChange: setQ,
    results: (close) => <Results q={q} onPick={(p) => { close(); open(p) }} /> }} />` },
      { id: "action", title: "Main action: one thing done again and again", note: "One action = onClick. Two to five = actions, the most used first (it opens closest to the thumb), every one with a name. extended shows the label; it eases into the circle on the way down the page and back on the way up. Leave action out on pages where it makes no sense: it leaves by itself.", demo: phone("tab-bar-action"),
        code: `<TabBar items={nav} active={page} onNavigate={setPage}
  action={page === "me" ? null : { label: "ສ້າງໃໝ່", extended: true, actions: [
    { label: "ສະແກນຈຸດ", icon: <ScanLine />, onClick: scan },
    { label: "ລາຍງານເຫດ", icon: <OctagonAlert />, onClick: report },
  ] }} />` },
      { id: "live", title: "Live: something keeps running", note: "One line and one button; tapping the rest opens the full screen. Rare choices (pause, stop) sit behind the small arrow. Pass null when nothing runs: an empty live bar teaches people to ignore it.", demo: phone("tab-bar-live"),
        code: `<TabBar items={nav} active={page} onNavigate={setPage} shrink
  live={round ? { title: "ລາດຕະເວນ " + clock, note: round.site,
    action: { label: "ສະແກນ", onClick: scan }, onOpen: () => setPage("round"),
    actions: [{ label: "ພັກ", icon: <Pause />, onClick: pause }, { label: "ຈົບຮອບ", icon: <Square />, onClick: stop }] } : null} />` },
      { id: "shrink", title: "Shrinking: long lists", note: "Folds after 24 px down, opens after 24 px up or at the top. The first tap on the circle only opens the bar. Short pages never fold. If an inner box scrolls instead of the page, pass scrollRef.", demo: phone("tab-bar-shrink"),
        code: `<TabBar items={nav} active={page} onNavigate={setPage} shrink />` },
      { id: "more", title: "More: more pages than fit", note: "Past four pages, the first three stay and the rest open from the last place. The picked page takes that place, so people see where they are. Counts inside add up on the button. keep changes how many stay. Put the most used pages first in items.", demo: phone("tab-bar-more"),
        code: `<TabBar items={eightPages} active={page} onNavigate={setPage} />` },
      { id: "alone", title: "Live alone, over a map", note: "A one-screen app: items={[]}. solid turns the see-through glass off, so roads and photos do not show through the words.", demo: phone("tab-bar-alone", 380),
        code: `<TabBar items={[]} active="" onNavigate={() => {}} solid live={{ title: "ກຳລັງເດີນທາງ 12:04", note: "ໄປ ຄັງສິນຄ້າ", action: { label: "ຮອດແລ້ວ", onClick: arrive } }} />` },
    ],
    props: [
      { name: "items", type: "NavItem[]", desc: "All pages, most used first: { id, label, icon, badge?, short? }. short = a shorter label for the bar when the full one does not fit (\"ຕາຕະລາງ\" for \"ຕາຕະລາງກະ\"). [] = the live bar alone." },
      { name: "active / onNavigate", type: "string / (id) => void", desc: "Same as BottomNav." },
      { name: "search", type: "TabBarSearch", desc: "{ placeholder, value, onChange, results?, onSubmit?, onOpenChange? }. results covers the page while searching; without it the words filter the page itself. Closing clears the words." },
      { name: "action", type: "TabBarAction | null", desc: "{ label, icon?, onClick? | actions?, extended? }. label is always read out. Use this instead of a Fab." },
      { name: "live", type: "TabBarLive | null", desc: "{ title, note?, action?, onOpen?, actions?, tone? }." },
      { name: "shrink", type: "boolean", def: "false", desc: "Fold into one circle on the way down a long page." },
      { name: "keep / moreLabel", type: "number / string", def: "3 / \"ເພີ່ມເຕີມ\"", desc: "How many pages stay beside More, and its name." },
      { name: "solid", type: "boolean", def: "false", desc: "No see-through glass: over maps and photos." },
      { name: "scrollRef", type: "RefObject<HTMLElement>", desc: "The element that scrolls, when it is not the page." },
      { name: "className", type: "string", desc: "AppShell passes md:hidden, so the bar is for phones only." },
    ],
    notes: [
      "Room under the last row: the bar sets --tab-bar-room on the page. AppShell uses it; on your own page add paddingBottom: calc(var(--tab-bar-room, 7rem) + env(safe-area-inset-bottom)).",
      "One bar and one main button per screen: do not add a BottomNav or a Fab beside it.",
      "Only one thing is open at a time; a tap outside, a tab, Escape or a new page closes it. A tap on the page while something is open only closes it.",
      "Two to four words per bar, not per tab: keep Lao labels to one word, or give short.",
      "Motion: the glass animates its width when it folds (400 ms, the same curve both ways); everything else moves with transform and opacity. Lite phones get solid glass, reduced motion snaps, reduced transparency gets solid glass.",
      "Glass stays on the bar only. Do not put another glass surface under or over it.",
      "For the bar fixed to the bottom edge in the apps that already have it, see Bottom nav & FAB.",
    ],
  },
]

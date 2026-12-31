# Tab bar (floating)

> The phone bar for new apps: one floating glass bar, five behaviours you turn on with props (search, main action, live, shrink, More). Read "Which bar to pick" before choosing. Apps on BottomNav keep it until they are moved on purpose.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/tab-bar.tsx`
- Live docs: #/docs/tab-bar

```ts
import { AppShell, TabBar, type TabBarProps } from "@vks-kit/ui"
```

## When to use

- **AppShell**: One breakpoint, whole system pivots on it: 768 px (rule from vks-kit RESPONSIVE.md). Desktop = sidebar rail (collapsible, remembered). Mobile = bottom nav, max 5 items, the rest under "More"; phoneHeader={false} drops the top bar on a phone (when it would only repeat the nav); phoneProfile makes the profile page a bottom tab. Pages slide in the direction you moved in the nav and a thin gold bar sweeps across the top. Every page sits in a PageBoundary: a crash or a page file that will not load shows "reload", never a white screen. 0.6: desktopHeader={false} drops the top bar on desktop too; profile={{ id, name, sub }} builds the sidebar user button. New apps: tabBar swaps the phone's bottom nav for the floating TabBar (search, main action, live, shrink, More).
- **TabBar**: Use for the phone navigation of a new app: one floating glass bar with five behaviours you turn on with props. search = people arrive knowing what they want; action = one thing done again and again; live = something keeps running; shrink = long lists; more pages than fit = More, by itself. Combine two at most. For a bar fixed to the bottom edge, as in older apps, use BottomNav instead; for buttons that act on the current screen use BottomToolbar instead. In an app use AppShell tabBar, which places it.

## Usage

Which bar to pick. Ask what people do most on this app, take one row, two at most:

- They arrive knowing what they want (a phone number, a guard, a site) → **search**
- They do one thing again and again (scan, add, report) → **action**
- Something keeps running while they look elsewhere (a patrol round, a shift, a trip) → **live**
- They read long lists or reports → **shrink**
- There are more than four pages → **More**, which comes by itself from the number of items

Good pairs: live + shrink, search + shrink, More + shrink, action + shrink. Not together: search + action + live. If you want three, one of them belongs on the page, not in the bar.

## Example

```tsx
// in an app: AppShell places it (phone only; the sidebar stays on desktop) and leaves room under the last row
<AppShell items={nav} active={page} onNavigate={setPage} title="VKS" phoneHeader={false}
  tabBar={{ shrink: true, action: { label: "ສະແກນ", icon: <ScanLine />, onClick: scan } }}>
  {content}
</AppShell>

// tabBar alone = the plain floating bar
<AppShell items={nav} active={page} onNavigate={setPage} tabBar>…</AppShell>
```

### Search: people arrive knowing what they want

The field grows out of the round button and the keyboard opens at once; the tabs fold into a circle that shows where they came from. The placeholder says what can be searched. Results sit at the bottom, near the thumb. Three tabs fit beside it; more than that and the rest open from More.

```tsx
const [q, setQ] = useState("")
<TabBar items={nav} active={page} onNavigate={setPage}
  search={{ placeholder: "ຄົ້ນຫາ ຊື່, ລະຫັດ, ຈຸດ", value: q, onChange: setQ,
    results: (close) => <Results q={q} onPick={(p) => { close(); open(p) }} /> }} />
```

### Main action: one thing done again and again

One action = onClick. Two to five = actions, the most used first (it opens closest to the thumb), every one with a name. extended shows the label; it eases into the circle on the way down the page and back on the way up. Leave action out on pages where it makes no sense: it leaves by itself.

```tsx
<TabBar items={nav} active={page} onNavigate={setPage}
  action={page === "me" ? null : { label: "ສ້າງໃໝ່", extended: true, actions: [
    { label: "ສະແກນຈຸດ", icon: <ScanLine />, onClick: scan },
    { label: "ລາຍງານເຫດ", icon: <OctagonAlert />, onClick: report },
  ] }} />
```

### Live: something keeps running

One line and one button; tapping the rest opens the full screen. Rare choices (pause, stop) sit behind the small arrow. Pass null when nothing runs: an empty live bar teaches people to ignore it.

```tsx
<TabBar items={nav} active={page} onNavigate={setPage} shrink
  live={round ? { title: "ລາດຕະເວນ " + clock, note: round.site,
    action: { label: "ສະແກນ", onClick: scan }, onOpen: () => setPage("round"),
    actions: [{ label: "ພັກ", icon: <Pause />, onClick: pause }, { label: "ຈົບຮອບ", icon: <Square />, onClick: stop }] } : null} />
```

### Shrinking: long lists

Folds after 24 px down, opens after 24 px up or at the top. The first tap on the circle only opens the bar. Short pages never fold. If an inner box scrolls instead of the page, pass scrollRef.

```tsx
<TabBar items={nav} active={page} onNavigate={setPage} shrink />
```

### More: more pages than fit

Past four pages, the first three stay and the rest open from the last place. The picked page takes that place, so people see where they are. Counts inside add up on the button. keep changes how many stay. Put the most used pages first in items.

```tsx
<TabBar items={eightPages} active={page} onNavigate={setPage} />
```

### Live alone, over a map

A one-screen app: items={[]}. solid turns the see-through glass off, so roads and photos do not show through the words.

```tsx
<TabBar items={[]} active="" onNavigate={() => {}} solid live={{ title: "ກຳລັງເດີນທາງ 12:04", note: "ໄປ ຄັງສິນຄ້າ", action: { label: "ຮອດແລ້ວ", onClick: arrive } }} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| items | NavItem[] |  | All pages, most used first: { id, label, icon, badge?, short? }. short = a shorter label for the bar when the full one does not fit ("ຕາຕະລາງ" for "ຕາຕະລາງກະ"). [] = the live bar alone. |
| active / onNavigate | string / (id) => void |  | Same as BottomNav. |
| search | TabBarSearch |  | { placeholder, value, onChange, results?, onSubmit?, onOpenChange? }. results covers the page while searching; without it the words filter the page itself. Closing clears the words. |
| action | TabBarAction \| null |  | { label, icon?, onClick? \| actions?, extended? }. label is always read out. Use this instead of a Fab. |
| live | TabBarLive \| null |  | { title, note?, action?, onOpen?, actions?, tone? }. |
| shrink | boolean | false | Fold into one circle on the way down a long page. |
| keep / moreLabel | number / string | 3 / "ເພີ່ມເຕີມ" | How many pages stay beside More, and its name. |
| solid | boolean | false | No see-through glass: over maps and photos. |
| scrollRef | RefObject<HTMLElement> |  | The element that scrolls, when it is not the page. |
| className | string |  | AppShell passes md:hidden, so the bar is for phones only. |

## Notes

- Room under the last row: the bar sets --tab-bar-room on the page. AppShell uses it; on your own page add paddingBottom: calc(var(--tab-bar-room, 7rem) + env(safe-area-inset-bottom)).
- One bar and one main button per screen: do not add a BottomNav or a Fab beside it.
- Only one thing is open at a time; a tap outside, a tab, Escape or a new page closes it. A tap on the page while something is open only closes it.
- Two to four words per bar, not per tab: keep Lao labels to one word, or give short.
- Motion: the glass animates its width when it folds (400 ms, the same curve both ways); everything else moves with transform and opacity. Lite phones get solid glass, reduced motion snaps, reduced transparency gets solid glass.
- Glass stays on the bar only. Do not put another glass surface under or over it.
- For the bar fixed to the bottom edge in the apps that already have it, see Bottom nav & FAB.

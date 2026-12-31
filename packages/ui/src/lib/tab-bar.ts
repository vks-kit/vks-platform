/**
 * Pure helpers behind TabBar. No DOM, no React: unit-tested in test/tab-bar.test.tsx.
 */

/** TabBar shrink: state carried between scroll events. run = px travelled in the current direction (down is positive). */
export type Fold = { y: number; run: number; folded: boolean }

/**
 * Next state for a bar that folds into one circle while people read down a long page and opens again on the way up.
 * It needs `travel` px in one direction, so a resting thumb never flips it. room = how far the page can scroll:
 * short pages never fold, and the rubber band past either end is ignored.
 */
export function nextFold(prev: Fold, y: number, room: number, { travel = 24, after = 60, top = 8, minRoom = 160 } = {}): Fold {
  const at = Math.max(0, Math.min(y, Math.max(0, room)))
  if (room < minRoom || at <= top) return { y: at, run: 0, folded: false }
  const d = at - prev.y
  if (d === 0) return prev
  const run = (d > 0) === (prev.run > 0) ? prev.run + d : d
  if (run > travel && at > after) return { y: at, run, folded: true }
  if (run < -travel) return { y: at, run, folded: false }
  return { y: at, run, folded: prev.folded }
}

/**
 * Which pages stay in the bar and which open from More. Room is four places (three beside a search button), so the
 * Lao labels keep their space; when there are more pages than that, More takes the last place. keep = how many stay, your choice.
 */
export function splitTabs<T>(items: T[], keep?: number, search = false): { shown: T[]; rest: T[] } {
  const room = search ? 3 : 4
  const n = Math.max(1, Math.floor(keep ?? (items.length > room ? room - 1 : items.length)))
  return n >= items.length ? { shown: items, rest: [] } : { shown: items.slice(0, n), rest: items.slice(n) }
}

/**
 * What the More place shows. A page picked from More takes the place, so people see where they are. Counts inside More
 * add up on the button; while one of its pages is open, a dot says that something else in there is waiting.
 */
export function moreFace<T extends { id: string; badge?: number }>(rest: T[], active: string): { item: T | null; badge: number; dot: boolean } {
  const item = rest.find((i) => i.id === active) ?? null
  const waiting = rest.reduce((n, i) => n + (i === item ? 0 : i.badge ?? 0), 0)
  if (!item) return { item, badge: waiting, dot: false }
  return { item, badge: item.badge ?? 0, dot: !item.badge && waiting > 0 }
}

/** Heights in px, shared by the bar and the room it asks the page to keep free under the last row. */
export function tabBarSize({ slots, search, live, action }: { slots: number; search?: boolean; live?: boolean; action?: boolean }): { bar: number; room: number } {
  const bar = slots === 0 || slots > 4 || search ? 62 : 72
  const liveOnly = slots === 0
  return { bar, room: 12 + (liveOnly && !live ? 0 : bar) + (live && !liveOnly ? 62 : 0) + (action ? 68 : 0) + 24 }
}

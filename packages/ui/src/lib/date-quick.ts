/**
 * 0.9: quick-date helpers for DatePicker quickDates (ມື້ນີ້ / ມື້ວານ / the next 15th · 30th). Pure, unit-tested
 * (packages/ui/test/kit-0-9.test.tsx). Dates are 'YYYY-MM-DD' like everywhere in the kit.
 */
import { parseISO, todayISO, toISO, daysIn } from "./date"
import { addDays } from "./date-range"

export type QuickDate = { label: string; date: string }

/** Full Lao weekday names, Monday first (the short LAO_WEEKDAYS head the calendar columns). */
export const LAO_WEEKDAYS_LONG = ["ຈັນ", "ອັງຄານ", "ພຸດ", "ພະຫັດ", "ສຸກ", "ເສົາ", "ອາທິດ"]

/** "ສຸກ · 15/01": weekday + dd/mm, the label of a quick-date chip. */
export function quickLabel(iso: string): string {
  const p = parseISO(iso); if (!p) return iso
  const wd = (new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay() + 6) % 7
  return LAO_WEEKDAYS_LONG[wd] + " · " + String(p.d).padStart(2, "0") + "/" + String(p.m + 1).padStart(2, "0")
}

/** ມື້ນີ້ and ມື້ວານ chips. */
export function todayYesterday(today: string = todayISO()): QuickDate[] {
  return [{ label: "ມື້ນີ້", date: today }, { label: "ມື້ວານ", date: addDays(today, -1) }]
}

/** True on the 15th and on the 30th (or the last day of a shorter month: 28 / 29 February). */
export function isMidOrEnd(iso: string): boolean {
  const p = parseISO(iso); if (!p) return false
  return p.d === 15 || p.d === Math.min(30, daysIn(p.y, p.m))
}

/**
 * The next `count` 15th / 30th dates on or after `from` + `afterDays` (e.g. a notice period: the last working day of
 * a resignation falls on the 15th or the 30th, at least 15 days after the notice). Returns ISO dates.
 */
export function nextMidOrEnd(from: string = todayISO(), count = 3, afterDays = 0): string[] {
  const base = addDays(from, afterDays), b = parseISO(base)!
  const out: string[] = []
  let y = b.y, m = b.m
  while (out.length < count) {
    for (const d of [15, Math.min(30, daysIn(y, m))]) { const iso = toISO(y, m, d); if (iso >= base && out.length < count) out.push(iso) }
    m++; if (m > 11) { m = 0; y++ }
  }
  return out
}

/** nextMidOrEnd() as ready chips labelled "ສຸກ · 15/01". */
export const midOrEndChips = (from?: string, count = 3, afterDays = 0): QuickDate[] =>
  nextMidOrEnd(from, count, afterDays).map((date) => ({ label: quickLabel(date), date }))

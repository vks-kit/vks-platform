/** 0.9 (K2) B18 demo: HR ຮັບສະໝັກ board on Kanban (lazy entry). Used by the docs (heavy-demos) and the gallery. */
import * as React from "react"
import { Button, ConfirmDialog, toast } from "@vks-kit/ui"
import { Kanban, type KanbanCard, type KanbanMove } from "@vks-kit/ui/kanban"
import { Clock, Phone } from "@vks-kit/ui/icons"

const COLS = [{ id: "interview", title: "ລໍຖ້າສຳພາດ", tone: "primary" as const }, { id: "interviewed", title: "ສຳພາດ", tone: "primary" as const }, { id: "training", title: "ຝຶກອົບຮົມ", tone: "warning" as const }, { id: "hired", title: "ບັນຈຸແລ້ວ", tone: "success" as const }]
const START: KanbanCard[] = [
  { id: "a1", column: "interview", group: "today", title: "ສົມພອນ ພົມມະວົງ", meta: "09:00 · 020 5512 3456", tone: "primary", chips: [{ label: "ນັດມື້ນີ້", tone: "info", icon: <Clock /> }, { label: "ສູນໂທ", tone: "neutral" }, { label: "ຂາດບັດ", tone: "warning" }] },
  { id: "a2", column: "interview", group: "today", title: "ນາງ ບົວລະພາ ແກ້ວມະນີ", meta: "10:30 · 030 551 2345", tone: "destructive", chips: [{ label: "ກາຍເວລານັດ", tone: "danger" }] },
  { id: "a3", column: "interview", group: "tomorrow", title: "ທ້າວ ດາວເຮືອງ ສີສຸວັນ", meta: "08:30", chips: [{ label: "ຜູ້ສະໝັກເກົ່າ", tone: "neutral" }] },
  { id: "a4", column: "interview", group: "later", title: "ແສງເດືອນ ພິລາວົງ", meta: "ພະຫັດ 17/12 · 14:00" },
  { id: "a5", column: "interviewed", title: "ຄຳແພງ ວົງສາ", meta: "ສຳພາດ 08/12 · ຜ່ານ", tone: "primary", chips: [{ label: "ລໍຖ້າຝຶກ", tone: "info" }] },
  { id: "a6", column: "training", title: "ພອນສະຫວັນ ໄຊຍະ", meta: "ຝຶກ 3/5 ມື້", tone: "warning", chips: [{ label: "ເລີ່ມ 15/12", tone: "warning" }] },
  { id: "a7", column: "hired", title: "ວັນນາ ສີລາ", meta: "G0699 · ເລີ່ມ 08/12", tone: "gold", chips: [{ label: "ບັນຈຸແລ້ວ", tone: "gold" }] },
]
const NEXT: Record<string, string> = { interview: "interviewed", interviewed: "training", training: "hired" }

export function HrBoard() {
  const [cards, setCards] = React.useState(START)
  const [ask, setAsk] = React.useState<(KanbanMove & { done: (ok: boolean) => void }) | null>(null)
  const onMove = (m: KanbanMove) => new Promise<boolean>((done) => setAsk({ ...m, done }))
  const step = (c: KanbanCard) => { const to = NEXT[c.column]; if (!to) return; void onMove({ id: c.id, from: c.column, to, card: c }).then((ok) => ok && setCards((cs) => cs.map((x) => (x.id === c.id ? { ...x, column: to, group: undefined } : x)))) }
  const withActions = cards.map((c) => ({ ...c, actions: NEXT[c.column] ? <>
    <Button size="sm" variant="outline" className="h-10 px-2 md:h-10" aria-label={"ໂທ " + c.title} onClick={() => toast("ໂທ " + c.title)}><Phone />ໂທ</Button>
    <Button size="sm" className="h-10 px-2 md:h-10" onClick={() => step(c)}>{COLS.find((x) => x.id === NEXT[c.column])!.title}</Button>
  </> : undefined }))
  const title = (id?: string) => COLS.find((c) => c.id === id)?.title
  return <div className="w-full min-w-0">
    <Kanban columns={COLS} cards={withActions} phoneTap="open" onOpen={(c) => toast("ເປີດ " + c.title)}
      groups={[{ id: "today", title: "ມື້ນີ້", accent: true }, { id: "tomorrow", title: "ມື້ອື່ນ" }, { id: "later", title: "ຕໍ່ໄປ" }]}
      onMove={onMove} onChange={(next) => setCards(next.map(({ actions: _a, ...c }) => c))} emptyLabel="ບໍ່ມີ" />
    <ConfirmDialog open={!!ask} onOpenChange={(o) => { if (!o && ask) { ask.done(false); setAsk(null) } }} title={"ຍ້າຍໄປ " + (title(ask?.to) ?? "") + "?"}
      description={ask ? ask.card.title + " · " + title(ask.from) + " → " + title(ask.to) : ""} cancelLabel="ຍົກເລີກ" confirmLabel="ຍ້າຍ"
      onConfirm={() => { ask?.done(true); setAsk(null) }} />
  </div>
}

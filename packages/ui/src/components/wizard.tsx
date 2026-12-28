import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "../lib/cn"
import { Button } from "./button"

/** 0.9: what is still empty in one step / section: required fields missing and optional fields still empty. */
export type StepGaps = { missing?: number; empty?: number }
export type GapTone = "danger" | "warning" | "success"
/**
 * 0.9 rail chip rule (HR uiGapRail): required missing after a save try → red "ຂາດ N"; anything empty → amber "ຍັງວ່າງ N"
 * (before a try the missing ones count as empty, nobody is scolded early); nothing empty → green "✓ ຄົບ". Pure, unit tested.
 */
export function gapState(g: StepGaps | undefined, tried = false): { tone: GapTone; text: string; done: boolean } {
  const r = g?.missing ?? 0, a = g?.empty ?? 0
  if (r && tried) return { tone: "danger", text: "ຂາດ " + r, done: false }
  if (r + a) return { tone: "warning", text: "ຍັງວ່າງ " + (r + a), done: false }
  return { tone: "success", text: "✓ ຄົບ", done: true }
}
const GAP_CHIP: Record<GapTone, string> = { danger: "bg-destructive/12 text-destructive-text", warning: "bg-warning/16 text-warning-text", success: "bg-success/13 text-success-text" }
/** The small state chip used by the rail and by StepProgress. */
function GapChip({ g, tried, className }: { g?: StepGaps; tried?: boolean; className?: string }) {
  const s = gapState(g, tried)
  return <span data-slot="gap-chip" data-tone={s.tone} className={cn("inline-flex w-max max-w-full items-center whitespace-nowrap rounded-full px-2 text-xs font-bold leading-relaxed", GAP_CHIP[s.tone], className)}>{s.text}</span>
}

/**
 * Use around the content of a step, page or month that you change yourself (a hand-built step window): going forward
 * slides it in from the right, going back from the left. For dots, Back and Next as well use Wizard instead.
 */
export function StepSlide({ step, children, className }: { step: number; children: React.ReactNode; className?: string }) {
  const [at, setAt] = React.useState({ step, back: false })   // the direction belongs to the step, not to the last render
  if (at.step !== step) setAt({ step, back: step < at.step })
  const back = at.step === step ? at.back : step < at.step
  return <div data-slot="step-slide" className={cn("overflow-hidden", className)}><div key={step} className={back ? "vks-step-prev" : "vks-step-next"}>{children}</div></div>
}

/**
 * Step dots + current step content + Back/Next. Controlled: you own "step".
 * The connector fills as you advance, the current dot pops with a halo, done dots turn into a drawn tick,
 * and the content slides in from the side you are moving towards.
 */
export function Wizard({ steps, step, onStep, onFinish, canNext = true, finishLabel = "Done", nextLabel = "Next", backLabel = "Back", busy, children, className, gaps, tried, layout = "dots", railTitle = "ພາກສ່ວນ" }: {
  steps: string[]; step: number; onStep: (n: number) => void; onFinish: () => void; canNext?: boolean
  finishLabel?: string; nextLabel?: string; backLabel?: string; busy?: boolean; children: React.ReactNode; className?: string
  /** 0.9: per step what is still empty; each step then shows ✓ ຄົບ / ຍັງວ່າງ N / ຂາດ N (see gapState) and a done step shows ✓. */
  gaps?: (StepGaps | undefined)[]
  /** 0.9: the user already pressed save / next once: missing required turns red "ຂາດ N". */
  tried?: boolean
  /** 0.9: "rail" = from md a section rail on the left (number · name · state chip, tap = go there) with the total at the bottom; phone keeps the dots. */
  layout?: "dots" | "rail"
  /** rail: small heading over the list. Default "ພາກສ່ວນ". */ railTitle?: string
}) {
  const last = step === steps.length - 1
  if (layout === "rail") return <WizardRail {...{ steps, step, onStep, onFinish, canNext, finishLabel, nextLabel, backLabel, busy, children, className, gaps, tried, railTitle }} />
  const pct = steps.length > 1 ? step / (steps.length - 1) : 1
  return (
    <div className={cn("space-y-5", className)}>
      <div className="relative">
        {/* track sits behind the dots, inset by half a column on each side so it runs dot-centre to dot-centre */}
        <div className="absolute top-4 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-muted" style={{ left: 50 / steps.length + "%", right: 50 / steps.length + "%" }}>
          <div className="vks-fill-x h-full rounded-full bg-success" style={{ transform: `scaleX(${pct})` }} />
        </div>
        <ol className="relative flex items-start" aria-label="steps">
          {steps.map((s, i) => {
            const done = i < step, cur = i === step
            return (
              <li key={s} className="flex flex-1 flex-col items-center gap-1.5" aria-current={cur ? "step" : undefined}>
                <span className={cn("relative flex size-8 items-center justify-center rounded-full text-sm font-bold ring-4 ring-background transition-[background-color,color] duration-300",
                  done ? "bg-success text-success-foreground" : cur ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  {cur && <span key={step} className="vks-pulse absolute inset-0 rounded-full bg-primary/30" />}
                  {done
                    ? <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><path className="vks-check-draw" d="M5.5 12.5l4.2 4.2 8.8-9.4" /></svg>
                    : <span key={cur ? "c" + step : "n"} className={cn("relative", cur && "vks-pop")}>{i + 1}</span>}
                </span>
                <span className={cn("px-1 text-center text-xs font-semibold leading-normal transition-colors duration-300", cur ? "text-foreground" : "text-muted-foreground")}>{s}</span>
                {gaps && <GapChip g={gaps[i]} tried={tried} />}
              </li>
            )
          })}
        </ol>
      </div>
      <StepSlide step={step}>{children}</StepSlide>
      <div className="flex justify-between gap-2">
        <Button variant="outline" disabled={step === 0 || busy} onClick={() => onStep(step - 1)}>{backLabel}</Button>
        <Button variant={last ? "action" : "default"} disabled={!canNext} loading={busy} onClick={() => (last ? onFinish() : onStep(step + 1))}>{last ? finishLabel : nextLabel}</Button>
      </div>
    </div>
  )
}

function WizardRail({ steps, step, onStep, onFinish, canNext, finishLabel, nextLabel, backLabel, busy, children, className, gaps, tried, railTitle }: {
  steps: string[]; step: number; onStep: (n: number) => void; onFinish: () => void; canNext: boolean; finishLabel: string; nextLabel: string; backLabel: string
  busy?: boolean; children: React.ReactNode; className?: string; gaps?: (StepGaps | undefined)[]; tried?: boolean; railTitle: string
}) {
  const last = step === steps.length - 1
  const states = steps.map((_, i) => gapState(gaps?.[i], tried))
  const left = (gaps ?? []).reduce((n, g) => n + (g?.missing ?? 0) + (g?.empty ?? 0), 0)
  const done = states.filter((s) => s.done).length
  return (
    <div className={cn("grid min-w-0 gap-5 md:grid-cols-[14.5rem_minmax(0,1fr)] md:gap-6", className)}>
      <nav aria-label={railTitle} className="hidden min-w-0 flex-col gap-1 rounded-2xl bg-muted/55 px-3 py-4 md:flex">
        <div className="px-2.5 pb-2 text-xs font-bold tracking-[.02em] text-muted-foreground">{railTitle}</div>
        <ol className="flex flex-col gap-1">
          {steps.map((s, i) => { const cur = i === step, ok = !!gaps && states[i].done
            return <li key={s}><button type="button" aria-current={cur ? "step" : undefined} onClick={() => onStep(i)}
              className={cn("vks-press grid min-h-12 w-full grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-2.5 gap-y-0.5 rounded-xl px-2.5 py-2 text-left text-sm font-semibold leading-normal transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                cur && "bg-card shadow-[inset_3px_0_0_var(--primary),0_1px_3px_color-mix(in_oklab,var(--primary)_12%,transparent)]")}>
              <span className={cn("relative row-span-2 grid size-8 place-items-center rounded-full text-sm font-bold tabular-nums ring-4 ring-background",
                ok ? "bg-success text-success-foreground" : cur ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{ok ? "✓" : i + 1}</span>
              <span className="min-w-0 truncate">{s}</span>
              {gaps && <GapChip g={gaps[i]} tried={tried} />}
            </button></li> })}
        </ol>
        {gaps && <div className="mt-auto px-2.5 pt-3 text-xs leading-relaxed text-muted-foreground">
          <span>{left ? "ຍັງວ່າງ " + left + " ຊ່ອງ" : "ຄົບທຸກຊ່ອງ · ບັນທຶກໄດ້"}</span>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/8"><div className="vks-fill-x h-full rounded-full bg-gold" style={{ transform: "scaleX(" + (steps.length ? done / steps.length : 0) + ")" }} /></div>
        </div>}
      </nav>
      <div className="min-w-0 space-y-5">
        <StepProgress className="md:hidden" step={step + 1} total={steps.length} label={steps[step]} gaps={gaps?.[step]} tried={tried} />
        <StepSlide step={step}>{children}</StepSlide>
        <div className="flex justify-between gap-2">
          <Button variant="outline" disabled={step === 0 || busy} onClick={() => onStep(step - 1)}>{backLabel}</Button>
          <Button variant={last ? "action" : "default"} disabled={!canNext} loading={busy} onClick={() => (last ? onFinish() : onStep(step + 1))}>{last ? finishLabel : nextLabel}</Button>
        </div>
      </div>
    </div>
  )
}

/** Thin progress for long single-page forms or uploads: "Step 2 of 5" + filling bar. 0.9: gaps adds the ✓ ຄົບ / ຍັງວ່າງ N chip after the label. */
export function StepProgress({ step, total, label, className, gaps, tried }: { step: number; total: number; label?: string; className?: string
  /** 0.9: what is still empty in this step (chip after the label). */ gaps?: StepGaps
  /** 0.9: after a save / next try missing turns red. */ tried?: boolean }) {
  return (
    <div className={cn("space-y-1.5", className)} aria-live={gaps ? "polite" : undefined}>
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground"><span className="flex min-w-0 items-center gap-2"><span className="truncate">{label}</span>{gaps && <GapChip g={gaps} tried={tried} />}</span><span className="tabular-nums">{step} / {total}</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="vks-fill-x h-full rounded-full bg-success" style={{ transform: `scaleX(${Math.min(1, step / total)})` }} /></div>
    </div>
  )
}

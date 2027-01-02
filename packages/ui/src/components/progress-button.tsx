import * as React from "react"
import { Check, Loader2, RotateCw } from "lucide-react"
import { cn } from "../lib/cn"
import { Button, type ButtonProps } from "./button"

export type ProgressState = "idle" | "busy" | "done" | "error"

/** 0 to 100, or undefined when the real progress is not known. */
const pct = (v?: number) => (v === undefined || Number.isNaN(v) ? undefined : Math.min(100, Math.max(0, Math.round(v))))

/**
 * Use for one button that sends a file or a long job and knows how far it is (photo, document, export): after the tap the
 * button itself fills up as the progress bar, then shows a tick, or turns red and offers another try. The width never changes.
 * Give it the real progress; without a number it shows a spinner, never a made-up bar. For saving a form use SubmitButton
 * instead; for a list of several files use FileItem rows instead.
 */
export function ProgressButton({ state = "idle", progress, children, busyLabel = "ກຳລັງອັບໂຫຼດ", doneLabel = "ອັບໂຫຼດແລ້ວ", errorLabel = "ລອງໃໝ່", onRetry, onClick, variant = "default", className, disabled, ...p }: Omit<ButtonProps, "asChild" | "loading" | "spinner" | "variant"> & {
  /** idle = the normal button · busy = it is the progress bar · done = tick · error = red, a tap tries again. */
  state?: ProgressState
  /** Real progress 0-100 (useEarlyUpload items[].progress, xhr.upload onprogress). Leave out when unknown. */
  progress?: number
  busyLabel?: React.ReactNode
  doneLabel?: React.ReactNode
  errorLabel?: React.ReactNode
  /** Tap in the error state. Default: onClick again. */
  onRetry?: () => void
  variant?: "default" | "action"
}) {
  const value = pct(progress), busy = state === "busy", known = busy && value !== undefined
  const faces: [ProgressState, React.ReactNode][] = [
    ["idle", children],
    ["busy", <>{busyLabel}<span className="vks-pbtn-pct">{known ? value + "%" : busy && <Loader2 className="vks-spin ml-auto" aria-hidden />}</span></>],
    ["done", <><Check aria-hidden />{doneLabel}</>],
    ["error", <><RotateCw aria-hidden />{errorLabel}</>],
  ]
  return (
    <>
      <Button type="button" variant={variant} disabled={disabled} {...p}
        aria-disabled={busy || undefined} aria-busy={busy || undefined} data-progress={state}
        onClick={(e) => { if (busy) { e.preventDefault(); return } if (state === "error" && onRetry) onRetry(); else onClick?.(e) }}
        className={cn("vks-pbtn", className)}>
        {known && <span aria-hidden className="vks-pbtn-fill" style={{ transform: `scaleX(${value! / 100})` }} />}
        <span className="vks-pbtn-faces">{faces.map(([s, face]) => <span key={s} aria-hidden={s !== state || undefined} data-on={s === state || undefined} className="vks-pbtn-face">{face}</span>)}</span>
      </Button>
      {known && <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={typeof busyLabel === "string" ? busyLabel : "ກຳລັງອັບໂຫຼດ"} className="sr-only" />}
      <span role="status" className="sr-only">{state === "done" ? doneLabel : state === "error" ? errorLabel : null}</span>
    </>
  )
}

import * as React from "react"
import { Toaster as Sonner, toast as sonner } from "sonner"
import { Check, X, TriangleAlert, Info, LoaderCircle } from "lucide-react"
import { haptics } from "@vks-kit/core"
import { useTheme } from "../lib/theme"
import { progressShare } from "../lib/kit093"

type PromiseArg = Parameters<typeof sonner.promise>[0]

/** 0.9.3: options of toast.progress. Call again with the same id as work moves on. */
export type ProgressToast = {
  /** Same id on every call so one toast updates in place (e.g. the upload batch id). */
  id: string | number
  done: number
  /** Leave out while the total is unknown: the toast just spins. */
  total?: number
  /** Title once done reaches total, e.g. "ສົ່ງຮູບແລ້ວ". Default: the same title. */
  doneTitle?: React.ReactNode
  /** Extra line above the bar, e.g. the site name. */
  description?: React.ReactNode
}

function ProgressLine({ done, total, description }: { done: number; total?: number; description?: React.ReactNode }) {
  const { ratio, text } = progressShare(done, total)
  return (
    <span className="block leading-normal">
      {description && <span className="block">{description}</span>}
      {ratio !== null && <>
        <span className="block tabular-nums">{text}</span>
        <span className="vks-tprog" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.round(ratio * (total ?? 0))}><span style={{ transform: "scaleX(" + ratio + ")" }} /></span>
      </>}
    </span>
  )
}

/** Same as sonner's toast, plus a buzz on success / error (and when a toast.promise settles) so a guard feels it without looking. */
export const toast = Object.assign(((...a: Parameters<typeof sonner>) => sonner(...a)) as typeof sonner, sonner, {
  success: ((m: Parameters<typeof sonner.success>[0], o?: Parameters<typeof sonner.success>[1]) => { haptics.success(); return sonner.success(m, o) }) as typeof sonner.success,
  error: ((m: Parameters<typeof sonner.error>[0], o?: Parameters<typeof sonner.error>[1]) => { haptics.error(); return sonner.error(m, o) }) as typeof sonner.error,
  warning: ((m: Parameters<typeof sonner.warning>[0], o?: Parameters<typeof sonner.warning>[1]) => { haptics.error(); return sonner.warning(m, o) }) as typeof sonner.warning,
  promise: (<T,>(p: PromiseArg, data?: Parameters<typeof sonner.promise>[1]) => {
    const run = (typeof p === "function" ? (p as () => Promise<T>)() : p) as Promise<T>
    run.then(() => haptics.success(), () => haptics.error())
    return sonner.promise(run, data)
  }) as typeof sonner.promise,
  /**
   * 0.9.3: one toast that shows how far a batch has got ("3 / 8" + a thin bar), updated in place by calling again with the
   * same id, and that turns into the success toast (with its buzz) when done reaches total. For one promise use toast.promise.
   */
  progress: (title: React.ReactNode, o: ProgressToast) => {
    const { ratio } = progressShare(o.done, o.total)
    if (ratio === 1) { haptics.success(); return sonner.success(o.doneTitle ?? title, { id: o.id, description: o.description, duration: DURATION }) }
    return sonner.loading(title, { id: o.id, duration: Infinity, description: <ProgressLine done={o.done} total={o.total} description={o.description} /> })
  },
})

/** Toast lifetime in ms; the drain bar under each toast runs for exactly this long. */
const DURATION = 4000
const badge = (icon: React.ReactNode, bar = true) => <><span className="vks-tb">{icon}</span>{bar && <span className="vks-tbar" aria-hidden />}</>
const icons = {
  success: badge(<Check strokeWidth={3} />), error: badge(<X strokeWidth={3} />), warning: badge(<TriangleAlert strokeWidth={2.5} />),
  info: badge(<Info strokeWidth={2.5} />), loading: badge(<LoaderCircle strokeWidth={2.5} className="animate-spin" />, false),
}

/** Use once at the app root so toast() messages can appear (follows the theme). Then call toast.success / toast.error / toast.promise anywhere. For an inline persistent message use Alert instead; for an iOS push-style banner use Banner instead. */
export function Toaster() {
  const { theme } = useTheme()
  // 0.9.3: Sonner already pauses a toast while the app is in the background; pause the kit's countdown line with it
  React.useEffect(() => {
    const sync = () => document.documentElement.toggleAttribute("data-page-hidden", document.hidden)
    sync(); document.addEventListener("visibilitychange", sync)
    return () => { document.removeEventListener("visibilitychange", sync); document.documentElement.removeAttribute("data-page-hidden") }
  }, [])
  return (
    <Sonner theme={theme} position="top-center" offset="max(1rem, env(safe-area-inset-top))" mobileOffset="max(0.75rem, env(safe-area-inset-top))" closeButton
      duration={DURATION} icons={icons} toastOptions={{ className: "vks-toast" }}
      style={{ fontFamily: "var(--font-sans)", "--vks-toast-dur": DURATION + "ms", "--normal-bg": "var(--popover)", "--normal-text": "var(--popover-foreground)", "--normal-border": "var(--border)", "--success-bg": "var(--popover)", "--success-text": "var(--popover-foreground)", "--success-border": "var(--border)", "--error-bg": "var(--popover)", "--error-text": "var(--popover-foreground)", "--error-border": "var(--border)", "--warning-bg": "var(--popover)", "--warning-text": "var(--popover-foreground)", "--warning-border": "var(--border)", "--info-bg": "var(--popover)", "--info-text": "var(--popover-foreground)", "--info-border": "var(--border)" } as React.CSSProperties} />
  )
}

export interface GuardHit { rule: "direct-import" | "deep-import" | "raw-colour"; where: string; text: string; fix: string }
export function walk(dir: string, out?: string[]): string[]
export function scan(dir: string, opts?: { allow?: string[] }): GuardHit[]
export interface GuardAdvice { rule: "confirm-label" | "input-label" | "spacing-scale"; where: string; text: string; fix: string }
export function advise(dir: string, opts?: { allow?: string[] }): GuardAdvice[]
export function nearestSpacing(prefix: string, px: number): string

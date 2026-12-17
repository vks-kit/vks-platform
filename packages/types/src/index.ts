import { z } from "zod"

/** Shared by browser AND Worker API: one definition, checked on both sides. */
export const Role = z.enum(["guard", "inspector", "supervisor", "office", "hr", "manager", "admin"])
export type Role = z.infer<typeof Role>

/** HRM V4 is the master staff list. Every other app keeps a read-only copy of this shape. */
export const Staff = z.object({
  id: z.string().min(1),                  // employee ID, also the guard sign-in
  name: z.string().min(1),
  role: Role,
  site: z.string().nullable(),
  active: z.boolean(),
})
export type Staff = z.infer<typeof Staff>

export const ScanInput = z.object({
  guardId: z.string().min(1),
  pointId: z.string().min(1),
  scannedAt: z.iso.datetime(),            // phone clock; server also stamps its own time
  clientId: z.string().min(8),            // unique per scan: makes retries safe (no duplicates)
  photoKey: z.string().optional(),        // R2 key when a photo was taken
  note: z.string().max(500).optional(),
})
export type ScanInput = z.infer<typeof ScanInput>

export const ApiError = z.object({ ok: z.literal(false), error: z.string(), code: z.string().optional() })
export const ok = <T extends z.ZodType>(data: T) => z.object({ ok: z.literal(true), data })

/* 0.9.3: the text helpers live in ./text (zod-free subpath "@vks-kit/types/text"); re-exported here unchanged. */
export { cleanText, normalizeLao } from "./text"

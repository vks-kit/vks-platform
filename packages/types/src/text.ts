/* Text helpers with no zod: import from "@vks-kit/types/text" in browser code that only needs these
   (the main entry builds zod schemas at load, which keeps ~80 KB of zod in any bundle that imports it). */

/** Free-text sanitising rule from CLAUDE.md: strip control chars, cap length. */
export function cleanText(s: string, max = 500): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[\u200B-\u200D\uFEFF]/g, "").trim().slice(0, max)
}
/** Lao: compose sara-am (U+0ECD + U+0EB2 -> U+0EB3) so text compares equal everywhere. */
export const normalizeLao = (s: string) => s.normalize("NFC").replace(/\u0ECD\u0EB2/g, "\u0EB3")

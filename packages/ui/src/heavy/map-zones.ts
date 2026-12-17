/* buildZones lives here (no Leaflet) so it is unit-tested in node; map.tsx re-exports it. */
/**
 * 0.9.3: turn point groups into GTA-style territories. Each group's points become a smooth blob (soft union of
 * circles of radius ~radiusM); nearby points merge into one territory, far ones stay separate islands.
 * Returns rings ready for MapView zones and a label point inside the biggest part.
 */
const ZCACHE = new Map<string, { id: string; rings: [number, number][][]; labelAt: [number, number] }>()
export function buildZones(groups: { id: string; points: [number, number][] }[], opts: { radiusM?: number; cellM?: number } = {}): { id: string; rings: [number, number][][]; labelAt: [number, number] }[] {
  /* 0.9.3: memoised per group (id + point set + options): tapping filters reuses shapes instead of recomputing the field */
  const key = (g: { id: string; points: [number, number][] }) => g.id + "|" + (opts.radiusM ?? 650) + "|" + (opts.cellM ?? 90) + "|" + g.points.map((p) => p[0].toFixed(5) + "," + p[1].toFixed(5)).sort().join(";")
  const miss = groups.filter((g) => g.points.length && !ZCACHE.has(key(g)))
  if (miss.length) buildZonesRaw(miss, opts).forEach((z) => { const g = miss.find((x) => x.id === z.id)!; ZCACHE.set(key(g), z) })
  if (ZCACHE.size > 400) ZCACHE.clear()
  return groups.filter((g) => g.points.length).map((g) => ZCACHE.get(key(g))!).filter(Boolean)
}
function buildZonesRaw(groups: { id: string; points: [number, number][] }[], { radiusM = 650, cellM = 90 }: { radiusM?: number; cellM?: number } = {}): { id: string; rings: [number, number][][]; labelAt: [number, number] }[] {
  const all = groups.flatMap((g) => g.points); if (!all.length) return []
  const lat0 = all.reduce((s, p) => s + p[0], 0) / all.length, ky = 111320, kx = 111320 * Math.cos((lat0 * Math.PI) / 180)
  const pad = radiusM * 2.2
  const minLat = Math.min(...all.map((p) => p[0])) - pad / ky, maxLat = Math.max(...all.map((p) => p[0])) + pad / ky
  const minLng = Math.min(...all.map((p) => p[1])) - pad / kx, maxLng = Math.max(...all.map((p) => p[1])) + pad / kx
  const nx = Math.min(420, Math.ceil(((maxLng - minLng) * kx) / cellM) + 1), ny = Math.min(420, Math.ceil(((maxLat - minLat) * ky) / cellM) + 1)
  const dx = (maxLng - minLng) / (nx - 1), dy = (maxLat - minLat) / (ny - 1)
  const s2 = radiusM * radiusM
  return groups.filter((g) => g.points.length).map((g) => {
    // field: sum of gaussians; threshold 0.5 ~ a circle of radiusM around a lone point, and bridges between close points
    const f = new Float32Array(nx * ny); let best = 0, bi = 0
    const reach = Math.ceil((radiusM * 2.4) / cellM)
    /* 0.9.3 perf: the field is 0 outside this group's own window (its points' cells +/- reach), so marching squares only
       walks that window instead of the whole grid shared by all groups. Same rings, same order. */
    let wx0 = nx, wx1 = 0, wy0 = ny, wy1 = 0
    for (const [la, ln] of g.points) {
      const cx = Math.round((ln - minLng) / dx), cy = Math.round((la - minLat) / dy)
      wx0 = Math.min(wx0, cx - reach); wx1 = Math.max(wx1, cx + reach); wy0 = Math.min(wy0, cy - reach); wy1 = Math.max(wy1, cy + reach)
      for (let y = Math.max(0, cy - reach); y <= Math.min(ny - 1, cy + reach); y++)
        for (let x = Math.max(0, cx - reach); x <= Math.min(nx - 1, cx + reach); x++) {
          const ex = (minLng + x * dx - ln) * kx, ey = (minLat + y * dy - la) * ky
          const i = y * nx + x; f[i] += Math.exp((-(ex * ex + ey * ey) / s2) * 0.6931)
          if (f[i] > best) { best = f[i]; bi = i }
        }
    }
    const T = 0.5, at = (x: number, y: number) => f[y * nx + x]
    // marching squares with linear interpolation -> segments keyed by edge id, then chained into rings
    const pt = (x: number, y: number): [number, number] => [minLat + y * dy, minLng + x * dx]
    const edgeP = (e: string): [number, number] => {
      const [k, xs, ys] = e.split(":"); const x = +xs, y = +ys
      if (k === "h") { const a = at(x, y), b = at(x + 1, y); const t = (T - a) / (b - a); return pt(x + t, y) }
      const a = at(x, y), b = at(x, y + 1); const t = (T - a) / (b - a); return pt(x, y + t)
    }
    const next = new Map<string, string>()
    for (let y = Math.max(0, wy0 - 1); y < Math.min(ny - 1, wy1 + 1); y++) for (let x = Math.max(0, wx0 - 1); x < Math.min(nx - 1, wx1 + 1); x++) {
      const c = (at(x, y) > T ? 8 : 0) | (at(x + 1, y) > T ? 4 : 0) | (at(x + 1, y + 1) > T ? 2 : 0) | (at(x, y + 1) > T ? 1 : 0)
      if (c === 0 || c === 15) continue
      const B = "h:" + x + ":" + y, R = "v:" + (x + 1) + ":" + y, Tp = "h:" + x + ":" + (y + 1), Lf = "v:" + x + ":" + y
      const segs: Record<number, [string, string][]> = { 1: [[Lf, Tp]], 2: [[Tp, R]], 3: [[Lf, R]], 4: [[R, B]], 5: [[Lf, B], [R, Tp]], 6: [[Tp, B]], 7: [[Lf, B]], 8: [[B, Lf]], 9: [[B, Tp]], 10: [[B, R], [Tp, Lf]], 11: [[B, R]], 12: [[R, Lf]], 13: [[R, Tp]], 14: [[Tp, Lf]] }
      for (const [a, b] of segs[c]) next.set(a, b)
    }
    const rings: [number, number][][] = [], seen = new Set<string>()
    for (const start of next.keys()) {
      if (seen.has(start)) continue
      const ring: [number, number][] = []; let e: string | undefined = start
      while (e && !seen.has(e)) { seen.add(e); ring.push(edgeP(e)); e = next.get(e) }
      if (ring.length > 4) rings.push(ring)
    }
    return { id: g.id, rings, labelAt: pt(bi % nx, Math.floor(bi / nx)) }
  })
}

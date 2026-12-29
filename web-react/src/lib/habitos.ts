import { addDays } from './dates'
import { type HabitoLog, type HabitoResumen } from './types'

export interface Habito { name: string; unit?: string; total: number; days: Set<string>; todayIds: number[] }

// Junta los registros por nombre. El servidor devuelve una fila por nombre y unidad, así
// que un mismo hábito con y sin unidad vendría repetido.
export function groupHabitos(resumen: HabitoResumen[], items: HabitoLog[], today: string): Habito[] {
  const map = new Map<string, Habito>()
  for (const r of resumen) {
    const h = map.get(r.name) ?? { name: r.name, total: 0, days: new Set<string>(), todayIds: [] }
    if (r.unit) { h.unit ??= r.unit; if (h.unit === r.unit) h.total += r.total ?? 0 }
    map.set(r.name, h)
  }
  for (const log of items) {
    const h = map.get(log.name)
    if (!h) continue
    const day = log.logged_at.slice(0, 10)
    h.days.add(day)
    if (day === today) h.todayIds.push(log.id)
  }
  return [...map.values()]
}

/** Días seguidos hasta hoy. Si hoy falta, la racha de ayer sigue viva. */
export function currentStreak(days: Set<string>, today: string): number {
  let d = days.has(today) ? today : addDays(today, -1)
  let n = 0
  while (days.has(d)) { n++; d = addDays(d, -1) }
  return n
}

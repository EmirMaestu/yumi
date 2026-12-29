import { dayKey, daysUntil, capitalizeFirst, fmtTime, nowLocalInput, parseLocal } from './dates'
import { type Evento, type Recordatorio } from './types'

export type Recur = 'none' | 'daily' | 'weekly' | 'monthly'
export const RECUR_OPTS: { value: Recur; label: string }[] = [
  { value: 'none', label: 'No se repite' },
  { value: 'daily', label: 'Todos los días' },
  { value: 'weekly', label: 'Cada semana' },
  { value: 'monthly', label: 'Cada mes' },
]
export const recurrenceLabel = (rec?: string | null) => (rec ? RECUR_OPTS.find((o) => o.value === rec)?.label : undefined)

export type AgendaItem =
  | { kind: 'evento'; data: Evento; at: string }
  | { kind: 'recordatorio'; data: Recordatorio; at: string }

function occurrence(base: Date, rec: string, n: number): Date {
  const d = new Date(base)
  if (rec === 'daily') d.setDate(base.getDate() + n)
  else if (rec === 'weekly') d.setDate(base.getDate() + n * 7)
  else {
    // El 31 en un mes de 30 cae el último día, y al siguiente vuelve al 31.
    d.setDate(1)
    d.setMonth(base.getMonth() + n)
    d.setDate(Math.min(base.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  }
  return d
}

// Fechas en las que aparece un evento. Si se repite, las próximas (hasta maxCount y
// dentro del horizonte), de hoy en adelante.
export function eventOccurrences(e: Pick<Evento, 'starts_at' | 'recurrence'>, now = new Date(), maxCount = 8, horizonDays = 120): string[] {
  const base = parseLocal(e.starts_at)
  if (!e.recurrence) return [nowLocalInput(base)]
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const horizon = new Date(today)
  horizon.setDate(horizon.getDate() + horizonDays)
  // Salteamos las repeticiones viejas de una vez.
  const elapsed = Math.max(0, (today.getTime() - base.getTime()) / 86_400_000)
  const step = e.recurrence === 'daily' ? 1 : e.recurrence === 'weekly' ? 7 : 31
  let n = Math.max(0, Math.floor(elapsed / step) - 1)
  const out: string[] = []
  for (; out.length < maxCount; n++) {
    const d = occurrence(base, e.recurrence, n)
    if (d > horizon) break
    if (d >= today) out.push(nowLocalInput(d))
  }
  return out.length ? out : [nowLocalInput(base)]
}

export function dayLabel(key: string): string {
  const n = daysUntil(key)
  if (n === 0) return 'Hoy'
  if (n === 1) return 'Mañana'
  if (n === -1) return 'Ayer'
  const d = parseLocal(key)
  const year = d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' as const } : {}
  return capitalizeFirst(new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', ...year }).format(d))
}

/** Cuánto antes del evento suena el aviso: "1 h antes". */
export function reminderOffsetLabel(remindAt: string, startsAt: string): string {
  const min = Math.round((parseLocal(startsAt).getTime() - parseLocal(remindAt).getTime()) / 60_000)
  if (min <= 0) return `a las ${fmtTime(remindAt)}`
  if (min < 60) return `${min} min antes`
  if (min < 1440) return `${Math.round(min / 60)} h antes`
  const d = Math.round(min / 1440)
  return `${d} día${d > 1 ? 's' : ''} antes`
}

/** Próxima hora en punto, para no proponer una hora que ya pasó. */
export function nextHour(now = new Date()): string {
  const d = new Date(now)
  d.setHours(d.getHours() + 1, 0, 0, 0)
  return nowLocalInput(d)
}

export function groupByDay(items: AgendaItem[]): [string, AgendaItem[]][] {
  const groups = new Map<string, AgendaItem[]>()
  for (const it of [...items].sort((a, b) => a.at.localeCompare(b.at))) {
    const k = dayKey(parseLocal(it.at))
    groups.set(k, [...(groups.get(k) ?? []), it])
  }
  return [...groups.entries()]
}

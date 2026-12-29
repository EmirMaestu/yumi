// Fechas del backend → fechas locales, sin corrimientos de zona horaria.
// `new Date('2026-12-29')` es medianoche UTC (en Argentina, el día anterior a las 21):
// por eso toda fecha que llega del servidor pasa por parseLocal().
const pad = (n: number) => String(n).padStart(2, '0')

/** 'YYYY-MM-DD', 'YYYY-MM-DDTHH:MM' o 'YYYY-MM-DD HH:MM:SS' como hora local. */
export function parseLocal(value: string): Date {
  const [day, time = '00:00'] = value.trim().replace(' ', 'T').split('T')
  return new Date(`${day}T${time.length >= 5 ? time.slice(0, 8) : '00:00'}`)
}

/** Marcas de `datetime('now')` de SQLite (created_at, completed_at): vienen en UTC. */
export function parseUtc(value: string): Date {
  return new Date(`${value.trim().replace(' ', 'T').slice(0, 19)}Z`)
}

/** Clave local de día: 'YYYY-MM-DD'. */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Suma días a una clave de día. */
export function addDays(key: string, days: number): string {
  const d = parseLocal(key)
  d.setDate(d.getDate() + days)
  return dayKey(d)
}

/** Días de calendario desde hoy: 0 hoy, 1 mañana, -1 ayer. */
export function daysUntil(value: string, today: Date = new Date()): number {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000)
}

/** Valor para <input type="datetime-local"> con la hora local de ahora. */
export function nowLocalInput(d: Date = new Date()): string {
  return `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 'dd/mm'. */
export function fmtDayMonth(value: string | Date): string {
  const d = typeof value === 'string' ? parseLocal(value) : value
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`
}

/** 'dd/mm/aaaa'. */
export function fmtFullDate(value: string | Date): string {
  const d = typeof value === 'string' ? parseLocal(value) : value
  return `${fmtDayMonth(d)}/${d.getFullYear()}`
}

/** Hora de 24 h: '21:00'. */
export function fmtTime(value: string | Date): string {
  const d = typeof value === 'string' ? parseLocal(value) : value
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Mayúscula solo en la primera letra ("martes, 29 de diciembre" → "Martes, 29 de diciembre"). */
export function capitalizeFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

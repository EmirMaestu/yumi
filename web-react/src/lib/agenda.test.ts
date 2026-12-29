import { expect, test } from 'vitest'
import { eventOccurrences, reminderOffsetLabel, nextHour } from './agenda'

const now = new Date(2026, 11, 29, 15, 20)

test('un evento simple aparece una vez, en su hora', () => {
  expect(eventOccurrences({ starts_at: '2026-12-30T21:00' }, now)).toEqual(['2026-12-30T21:00'])
})

test('uno semanal viejo se proyecta desde hoy', () => {
  const o = eventOccurrences({ starts_at: '2024-01-02T19:00', recurrence: 'weekly' }, now, 3)
  expect(o).toEqual(['2026-12-29T19:00', '2027-01-05T19:00', '2027-01-12T19:00'])
})

test('uno diario de hace más de un año también', () => {
  expect(eventOccurrences({ starts_at: '2024-01-02T08:00', recurrence: 'daily' }, now, 2)).toEqual(['2026-12-29T08:00', '2026-12-30T08:00'])
})

test('uno mensual del día 31 no se corre en los meses cortos', () => {
  const o = eventOccurrences({ starts_at: '2026-10-31T10:00', recurrence: 'monthly' }, now, 4)
  expect(o).toEqual(['2026-12-31T10:00', '2027-01-31T10:00', '2027-02-28T10:00', '2027-03-31T10:00'])
})

test('cuánto antes avisa', () => {
  expect(reminderOffsetLabel('2026-12-30 20:00', '2026-12-30T21:00')).toBe('1 h antes')
  expect(reminderOffsetLabel('2026-12-28T21:00', '2026-12-30T21:00')).toBe('2 días antes')
})

test('la hora propuesta es la próxima en punto', () => {
  expect(nextHour(new Date(2026, 11, 31, 23, 40))).toBe('2027-01-01T00:00')
})

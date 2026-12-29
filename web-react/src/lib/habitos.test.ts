import { expect, test } from 'vitest'
import { currentStreak, groupHabitos } from './habitos'

const log = (id: number, name: string, logged_at: string) => ({ id, name, logged_at, user_id: 1 })

test('el mismo hábito con y sin unidad es uno solo', () => {
  const h = groupHabitos(
    [{ name: 'Agua', cnt: 2, total: 5, unit: 'vasos' }, { name: 'Agua', cnt: 1, total: 0, unit: null }],
    [log(1, 'Agua', '2026-12-29 08:00:00'), log(2, 'Agua', '2026-12-29 20:00:00'), log(3, 'Agua', '2026-12-28 20:00:00')], '2026-12-29')
  expect(h).toHaveLength(1)
  expect(h[0]).toMatchObject({ unit: 'vasos', total: 5, todayIds: [1, 2] })
})

test('la racha sigue viva si hoy todavía no se marcó', () => {
  expect(currentStreak(new Set(['2026-12-28', '2026-12-27']), '2026-12-29')).toBe(2)
  expect(currentStreak(new Set(['2026-12-27']), '2026-12-29')).toBe(0)
})

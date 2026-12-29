import { describe, it, expect } from 'vitest'
import { addDays, capitalizeFirst, dayKey, daysUntil, fmtDayMonth, fmtFullDate, fmtTime, nowLocalInput, parseLocal, parseUtc } from './dates'

describe('dates', () => {
  it('una fecha sola es ese día en hora local, no el anterior', () => {
    expect(dayKey(parseLocal('2026-12-29'))).toBe('2026-12-29')
    expect(fmtDayMonth('2026-12-29')).toBe('29/12')
    expect(fmtFullDate('2026-12-29')).toBe('29/12/2026')
  })
  it('acepta los formatos del backend y muestra hora de 24 h', () => {
    expect(fmtTime('2026-12-29T21:00')).toBe('21:00')
    expect(fmtTime('2026-12-29 09:05:00')).toBe('09:05')
  })
  it('cuenta días de calendario aunque sea tarde', () => {
    const casiMedianoche = new Date(2026, 11, 29, 23, 50)
    expect(daysUntil('2026-12-29', casiMedianoche)).toBe(0)
    expect(daysUntil('2026-12-30T00:10', casiMedianoche)).toBe(1)
    expect(daysUntil('2026-12-26', casiMedianoche)).toBe(-3)
  })
  it('suma días cruzando de año', () => expect(addDays('2026-12-30', 3)).toBe('2027-01-02'))
  it('arma el valor de datetime-local con la hora local', () => {
    expect(nowLocalInput(new Date(2026, 0, 5, 8, 3))).toBe('2026-01-05T08:03')
  })
  it('lee las marcas UTC de SQLite', () => {
    expect(parseUtc('2026-12-29 12:00:00').toISOString()).toBe('2026-12-29T12:00:00.000Z')
  })
  it('capitaliza solo la primera letra', () => {
    expect(capitalizeFirst('martes, 29 de diciembre')).toBe('Martes, 29 de diciembre')
  })
})

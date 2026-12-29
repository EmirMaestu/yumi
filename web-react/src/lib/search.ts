const plain = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** ¿Alguno de los textos contiene la búsqueda? Sin importar tildes ni mayúsculas. */
export function matches(q: string, ...fields: (string | null | undefined)[]): boolean {
  const nq = plain(q.trim())
  return fields.some((f) => !!f && plain(f).includes(nq))
}

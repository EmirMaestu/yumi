import { describe, it, expect } from 'vitest'
import { ICONS } from '../generated/icons'
import { CATEGORY_ICONS, iconForEmoji } from './emoji'

describe('iconForEmoji', () => {
  it('encuentra el ícono con o sin variante, tono de piel o unión', () => {
    expect(iconForEmoji('🛒')).toBe('ti-shopping-cart')
    expect(iconForEmoji('🍽')).toBe('ti-tools-kitchen-2')
    expect(iconForEmoji('🍽️')).toBe('ti-tools-kitchen-2')
    expect(iconForEmoji('💪🏽')).toBe('ti-barbell')
    expect(iconForEmoji('👨‍👩‍👧')).toBe('ti-users')
  })
  it('sin emoji o con uno desconocido no inventa', () => {
    for (const x of [undefined, null, '', 'abc', '🇦🇷', '1']) expect(iconForEmoji(x)).toBeUndefined()
  })
  // Los que ponen el bot y el alta de cada hogar (main.py, crud_v2.py, web.py), y otros que ya están en uso.
  it('cubre todos los que se guardan solos, cada uno con un dibujo', () => {
    for (const e of '🛒 🍽️ 🚗 💡 📺 💊 🎮 👕 🏠 💼 📚 💳 💸 📦 💰 📈 💵 🎁 🔧 🥬 🧳 ✏️ 🎉 📝 🏦 🏛️ 🔁 🐾 🪪'.split(' ')) expect(ICONS[iconForEmoji(e) ?? ''], e).toBeTruthy()
  })
  it('las opciones de categoría tienen íconos distintos entre sí', () => {
    expect(new Set(CATEGORY_ICONS.map((o) => iconForEmoji(o.emoji))).size).toBe(CATEGORY_ICONS.length)
  })
})

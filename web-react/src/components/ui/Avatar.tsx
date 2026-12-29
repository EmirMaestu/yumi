import { iconForEmoji } from '../../lib/emoji'
import Icon from './Icon'

// Color de texto legible sobre el color que eligió cada persona o categoría.
function inkOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
  return lum > 150 ? '#163300' : '#ffffff'
}
const isHex = (c?: string | null): c is string => !!c && /^#[0-9a-f]{6}$/i.test(c)

export function Avatar({ name, color, size = 'md' }: { name?: string | null; color?: string | null; size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' }) {
  return (
    <span className={`pui-avatar${size === 'md' ? '' : ` pui-avatar--${size}`}`} title={name ?? undefined}
      style={isHex(color) ? { background: color, color: inkOn(color) } : undefined}>
      {(name?.trim()[0] ?? '·').toUpperCase()}
    </span>
  )
}

// Redondel con ícono, o con el parecido al emoji guardado y el color de la categoría.
export function IconTile({ icon, emoji, color, tone, size = 'md' }: {
  icon?: string; emoji?: string | null; color?: string | null; tone?: 'neutral' | 'accent' | 'danger' | 'warn'; size?: 'sm' | 'md' | 'lg'
}) {
  const name = iconForEmoji(emoji) ?? icon
  return (
    <span className={`pui-avatar y-tile y-tile--${tone ?? 'neutral'}${size === 'md' ? '' : ` pui-avatar--${size}`}`} aria-hidden
      style={isHex(color) ? { background: `color-mix(in srgb, ${color} 18%, transparent)` } : undefined}>
      {name && <Icon name={name} />}
    </span>
  )
}

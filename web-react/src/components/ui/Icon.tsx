import { ICONS } from '../../generated/icons'

// Ícono de trazo (Tabler, 24 px). El nombre va literal ("ti-plus") porque
// scripts/build-icons.mjs junta los que se usan buscando esos literales en src/.
export default function Icon({ name, size, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg className={`y-icon${className ? ` ${className}` : ''}`} style={size ? { width: size, height: size } : undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {(ICONS[name] ?? []).map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

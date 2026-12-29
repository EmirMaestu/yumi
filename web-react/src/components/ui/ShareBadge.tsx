import Badge from './Badge'

// Visibilidad. shared=1: todo el hogar; si no, cuántas personas.
export default function ShareBadge({ shared, count }: { shared?: number; count?: number }) {
  const label = shared ? 'Todos' : count && count > 0 ? `${count} ${count === 1 ? 'persona' : 'personas'}` : null
  return label ? <Badge icon="ti-users">{label}</Badge> : null
}

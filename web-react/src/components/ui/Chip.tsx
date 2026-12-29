import { type ReactNode } from 'react'

export function Chip({ active, onClick, children }: { active?: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="pui-chip" aria-pressed={!!active} onClick={onClick}>{children}</button>
}

// Fila de chips. scroll = una sola línea que se desliza (filtros); si no, baja de renglón.
export function ChipRow({ label, scroll, children }: { label?: string; scroll?: boolean; children: ReactNode }) {
  return <div role="group" aria-label={label} className={`pui-chips${scroll ? ' pui-chips--scroll' : ''}`}>{children}</div>
}

import { type ReactNode } from 'react'
import { Chip, ChipRow } from '../ui/Chip'

// Elegir una opción entre pocas, a la vista.
export default function ChipField<T extends string>({ label, value, onChange, options, children }: {
  label: string; value: T | null; onChange: (v: T) => void; options: { value: T; label: string }[]; children?: ReactNode
}) {
  return (
    <div className="pui-field">
      <span className="pui-field__label">{label}</span>
      <ChipRow label={label}>
        {options.map((o) => <Chip key={o.value} active={value === o.value} onClick={() => onChange(o.value)}>{o.label}</Chip>)}
      </ChipRow>
      {children}
    </div>
  )
}

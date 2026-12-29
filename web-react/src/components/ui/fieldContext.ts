import { createContext, useContext } from 'react'

export interface FieldCtx { id: string; invalid: boolean; describedBy?: string }
export const FieldContext = createContext<FieldCtx | null>(null)

// Lo que cada control necesita para quedar atado a su etiqueta y a su error.
export function useFieldProps() {
  const f = useContext(FieldContext)
  return f ? { id: f.id, 'aria-invalid': f.invalid || undefined, 'aria-describedby': f.describedBy } : {}
}

import { type ReactNode, useId } from 'react'
import Icon from '../ui/Icon'
import { FieldContext } from '../ui/fieldContext'

// Campo de formulario: etiqueta siempre visible, ayuda y error debajo.
export default function Field({ label, hint, error, optional, children }: { label: string; hint?: ReactNode; error?: string; optional?: boolean; children: ReactNode }) {
  const id = useId()
  const msgId = `${id}-msg`
  return (
    <div className="pui-field">
      <label htmlFor={id} className="pui-field__label">{label}{optional && <span className="pui-field__opt">Opcional</span>}</label>
      <FieldContext.Provider value={{ id, invalid: !!error, describedBy: error || hint ? msgId : undefined }}>{children}</FieldContext.Provider>
      {error
        ? <span id={msgId} className="pui-field__error" role="alert"><Icon name="ti-alert-circle" /><span>{error}</span></span>
        : hint ? <span id={msgId} className="pui-field__hint">{hint}</span> : null}
    </div>
  )
}

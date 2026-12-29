import { useRef, useState } from 'react'
import * as RS from '@radix-ui/react-select'
import { radixPopperOpened, radixPopperClosed } from './radixOpenState'
import { useFieldProps } from './fieldContext'

export interface Opt { value: string; label: string }

// Select (Radix). Radix portalea el desplegable fuera del Dialog; para que tocar una
// opción no cierre la hoja, los guards están en Sheet.tsx.
//
// iOS "se reabre al tocar el trigger abierto": Radix lo cierra (pointerdown afuera) y
// el mismo tap lo vuelve a abrir. Ignoramos un "abrir" que llega apenas tras "cerrar".
export default function Select({ value, onValueChange, options, placeholder, ariaLabel, variant = 'field' }: {
  value?: string; onValueChange: (v: string) => void; options: Opt[]; placeholder?: string; ariaLabel?: string; variant?: 'field' | 'pill'
}) {
  const [open, setOpen] = useState(false)
  const closedAt = useRef(0)
  const field = useFieldProps()

  function handleOpenChange(next: boolean) {
    if (next && Date.now() - closedAt.current < 350) return
    if (!next) closedAt.current = Date.now()
    setOpen(next)
    if (next) radixPopperOpened(); else radixPopperClosed()
  }

  return (
    <RS.Root value={value ?? ''} onValueChange={(v) => { if (v) onValueChange(v) }} open={open} onOpenChange={handleOpenChange}>
      <RS.Trigger {...field} aria-label={ariaLabel} className={variant === 'pill' ? 'pui-select y-pillselect' : 'pui-input pui-select'}>
        <span className="pui-truncate"><RS.Value placeholder={placeholder} /></span>
      </RS.Trigger>
      <RS.Portal>
        {/* Alto fijo: --radix-select-content-available-height da negativo en una hoja baja. */}
        <RS.Content position="popper" sideOffset={6} collisionPadding={12} className="pui-menu y-selectpop" onCloseAutoFocus={(e) => e.preventDefault()}>
          <RS.Viewport>
            {options.map((o) => (
              <RS.Item key={o.value} value={o.value} className="pui-option">
                <RS.ItemText>{o.label}</RS.ItemText>
              </RS.Item>
            ))}
          </RS.Viewport>
        </RS.Content>
      </RS.Portal>
    </RS.Root>
  )
}

import { type ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { isRadixPopperOpen } from './radixOpenState'
import IconButton from './IconButton'

// Diálogo único de la app: hoja desde abajo en el celular, ventana centrada en
// escritorio (lo resuelve el CSS).
export default function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  // Con un Select abierto, el toque "afuera" cierra ese desplegable, no el diálogo.
  const guard = (e: Event) => {
    const t = e.target as HTMLElement | null
    if (isRadixPopperOpen() || (t && t.closest('[data-radix-popper-content-wrapper],[data-radix-select-viewport],[role="listbox"]'))) e.preventDefault()
  }
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="pui-scrim" />
        <Dialog.Content className="pui-modal" aria-describedby={undefined} onOpenAutoFocus={(e) => e.preventDefault()} onPointerDownOutside={guard} onInteractOutside={guard}>
          <span className="pui-modal__grip" />
          <div className="pui-modal__head">
            <Dialog.Title className="pui-modal__title">{title}</Dialog.Title>
            <Dialog.Close asChild><IconButton icon="ti-x" label="Cerrar" tone="soft" /></Dialog.Close>
          </div>
          <div className="pui-modal__body">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

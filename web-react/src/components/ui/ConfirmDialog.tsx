import * as AlertDialog from '@radix-ui/react-alert-dialog'

export default function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = 'Borrar', tone = 'danger', onConfirm }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description: string; confirmLabel?: string; tone?: 'danger' | 'primary'; onConfirm: () => void
}) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="pui-scrim y-scrim--top" />
        <AlertDialog.Content className="pui-modal pui-modal--sm">
          <span className="pui-modal__grip" />
          <div className="pui-modal__head"><AlertDialog.Title className="pui-modal__title">{title}</AlertDialog.Title></div>
          <AlertDialog.Description className="pui-modal__body pui-muted y-confirm">{description}</AlertDialog.Description>
          <div className="pui-modal__foot">
            <AlertDialog.Cancel className="pui-btn pui-btn--outline">Cancelar</AlertDialog.Cancel>
            <AlertDialog.Action onClick={onConfirm} className={`pui-btn pui-btn--${tone}`}>{confirmLabel}</AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

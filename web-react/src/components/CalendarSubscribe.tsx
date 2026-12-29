import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost } from '../lib/api'
import { notifyOk } from '../lib/notify'
import { IconTile } from './ui/Avatar'
import { Row } from './ui/List'
import { Section } from './ui/Page'
import Button from './ui/Button'
import CopyField from './ui/CopyField'
import ConfirmDialog from './ui/ConfirmDialog'
import Sheet from './ui/Sheet'
import { ErrorState } from './ui/EmptyState'

// Ver la agenda de Yumi dentro de Apple o Google Calendar (fila de Tu cuenta).
export default function CalendarSubscribe() {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const qc = useQueryClient()
  const link = useQuery({ queryKey: ['cal-url'], enabled: open, queryFn: () => apiGet<{ url: string }>('/api/cal/url') })
  const regenerate = useMutation({
    mutationFn: () => apiPost<{ url: string }>('/api/cal/regenerate'),
    onSuccess: (r) => { qc.setQueryData(['cal-url'], r); notifyOk('Enlace nuevo listo') },
  })
  const url = link.data?.url

  return (
    <>
      <Row leading={<IconTile icon="ti-calendar" />} title="Verla en tu calendario" sub="Tu agenda de Yumi en Apple o Google" onClick={() => setOpen(true)} chevron />
      <Sheet open={open} onClose={() => setOpen(false)} title="Tu agenda en otro calendario">
        {link.isError ? <ErrorState onRetry={() => link.refetch()} /> : !url ? <span className="pui-skel pui-skel--card" /> : (
          <div className="pui-stack">
            <p className="pui-muted">Eventos y recordatorios, solo para mirar. Se actualizan solos cada varias horas.</p>
            <Section title="iPhone y Mac">
              <p className="y-muted">Tocá el botón desde ese dispositivo y confirmá “Suscribirse”.</p>
              <div className="pui-actions y-gap"><Button variant="primary" icon="ti-calendar-plus" href={url.replace(/^https?:/i, 'webcal:')}>Suscribirme</Button></div>
            </Section>
            <Section title="Google Calendar y Android">
              <ol className="y-steps">
                <li>En una computadora, entrá a calendar.google.com con tu cuenta.</li>
                <li>Al lado de “Otros calendarios”, tocá el signo más y elegí “Desde una URL”.</li>
                <li>Pegá el enlace de abajo. Tarda unas horas en aparecer en el celular.</li>
              </ol>
            </Section>
            <Section title="Tu enlace">
              <CopyField text={url} />
              <p className="y-muted y-gap">Es privado: quien lo tenga ve tu agenda. <button type="button" className="pui-link y-linkbtn" onClick={() => setConfirm(true)}>Generar otro</button></p>
            </Section>
          </div>
        )}
      </Sheet>
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} tone="primary" title="¿Generar un enlace nuevo?" confirmLabel="Generar enlace"
        description="El calendario que ya tengas suscripto deja de actualizarse hasta que uses el nuevo." onConfirm={() => { regenerate.mutate(); setConfirm(false) }} />
    </>
  )
}

import { useState } from 'react'
import { type Evento, type Recordatorio } from '../../lib/types'
import { dayLabel, nextHour } from '../../lib/agenda'
import { fmtTime, nowLocalInput, parseLocal } from '../../lib/dates'
import { cleanReminderText } from '../../lib/format'
import Field from '../form/Field'
import TextInput from '../form/TextInput'
import PrimaryButton from '../form/PrimaryButton'
import Select from '../ui/Select'

export interface RecordatorioPayload { text: string; remind_at: string; event_id: number | null }

export default function RecordatorioForm({ initial, events, loading, onSubmit }: { initial?: Recordatorio; events: Evento[]; loading?: boolean; onSubmit: (b: RecordatorioPayload) => void }) {
  const [text, setText] = useState(initial ? cleanReminderText(initial.text) : '')
  const [at, setAt] = useState(() => (initial ? nowLocalInput(parseLocal(initial.remind_at)) : nextHour()))
  const [eventId, setEventId] = useState(initial?.event_id ? String(initial.event_id) : 'none')
  const [errors, setErrors] = useState<{ text?: string; at?: string }>({})

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs = { text: text.trim() ? undefined : 'Contanos de qué avisarte', at: at ? undefined : 'Elegí día y hora' }
    setErrors(errs)
    if (!errs.text && !errs.at) onSubmit({ text: text.trim(), remind_at: at, event_id: eventId === 'none' ? null : Number(eventId) })
  }

  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      <Field label="Qué te recordamos" error={errors.text}>
        <TextInput value={text} placeholder="Llamar al banco" onChange={(e) => { setText(e.target.value); setErrors((x) => ({ ...x, text: undefined })) }} />
      </Field>
      <Field label="Cuándo" error={errors.at}>
        <TextInput type="datetime-local" value={at} onChange={(e) => { setAt(e.target.value); setErrors((x) => ({ ...x, at: undefined })) }} />
      </Field>
      {events.length > 0 && (
        <Field label="Vincular a un evento" optional>
          <Select value={eventId} onValueChange={setEventId} ariaLabel="Evento"
            options={[{ value: 'none', label: 'Ninguno' }, ...events.map((e) => ({ value: String(e.id), label: `${e.title}, ${dayLabel(e.starts_at.slice(0, 10)).toLowerCase()} ${fmtTime(e.starts_at)}` }))]} />
        </Field>
      )}
      <PrimaryButton type="submit" loading={loading}>{initial ? 'Guardar cambios' : 'Crear recordatorio'}</PrimaryButton>
    </form>
  )
}

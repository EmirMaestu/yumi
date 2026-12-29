import { useState } from 'react'
import { type Evento } from '../../lib/types'
import { RECUR_OPTS, nextHour, type Recur } from '../../lib/agenda'
import { addDays, dayKey, nowLocalInput, parseLocal } from '../../lib/dates'
import Field from '../form/Field'
import TextInput, { TextArea } from '../form/TextInput'
import ChipField from '../form/ChipField'
import PrimaryButton from '../form/PrimaryButton'
import Select from '../ui/Select'
import Switch from '../ui/Switch'

export interface EventoPayload {
  title: string
  starts_at: string
  location: string | null
  notes: string | null
  recurrence: string | null
  reminder_offsets?: number[]
  share?: boolean
}
type Reminder = 'none' | '60' | '1440'
const REMINDERS: { value: Reminder; label: string }[] = [
  { value: '60', label: '1 h antes' },
  { value: '1440', label: '1 día antes' },
  { value: 'none', label: 'Sin aviso' },
]

export default function EventoForm({ initial, partnerLabel, loading, onSubmit }: { initial?: Evento; partnerLabel?: string | null; loading?: boolean; onSubmit: (b: EventoPayload) => void }) {
  const [start] = useState(() => (initial ? nowLocalInput(parseLocal(initial.starts_at)) : nextHour()))
  const [title, setTitle] = useState(initial?.title ?? '')
  const [date, setDate] = useState(start.slice(0, 10))
  const [time, setTime] = useState(start.slice(11, 16))
  const [picking, setPicking] = useState(!!initial)
  const [location, setLocation] = useState(initial?.location ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [recur, setRecur] = useState<Recur>((initial?.recurrence as Recur) || 'none')
  const [reminder, setReminder] = useState<Reminder>('60')
  const [share, setShare] = useState(false)
  const [errors, setErrors] = useState<{ title?: string; when?: string }>({})

  const today = dayKey()
  const saturday = addDays(today, (6 - parseLocal(today).getDay() + 7) % 7 || 7)
  const quick = [
    { value: today, label: 'Hoy' },
    { value: addDays(today, 1), label: 'Mañana' },
    ...(saturday === addDays(today, 1) ? [] : [{ value: saturday, label: 'Sábado' }]),
  ]
  const isQuick = quick.some((q) => q.value === date)
  const showDate = picking || !isQuick

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs = { title: title.trim() ? undefined : 'Poné un título', when: date && time ? undefined : 'Elegí día y hora' }
    setErrors(errs)
    if (errs.title || errs.when) return
    onSubmit({
      title: title.trim(),
      starts_at: `${date}T${time}`,
      location: location.trim() || null,
      notes: notes.trim() || null,
      recurrence: recur === 'none' ? null : recur,
      ...(initial ? {} : { reminder_offsets: reminder === 'none' ? [] : [Number(reminder)], share }),
    })
  }

  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      <Field label="Qué" error={errors.title}>
        <TextInput value={title} placeholder="Turno con el dentista" onChange={(e) => { setTitle(e.target.value); setErrors((x) => ({ ...x, title: undefined })) }} />
      </Field>
      <ChipField label="Cuándo" value={showDate ? 'pick' : date} onChange={(v) => { if (v === 'pick') setPicking(true); else { setDate(v); setPicking(false) } }}
        options={[...quick, { value: 'pick', label: 'Otro día' }]} />
      <div className="y-form__pair">
        {showDate && <Field label="Día" error={errors.when}><TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>}
        <Field label="Hora" error={showDate ? undefined : errors.when}><TextInput type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
      </div>
      <Field label="Dónde" optional><TextInput value={location} onChange={(e) => setLocation(e.target.value)} /></Field>
      {!initial && <ChipField label="Aviso" value={reminder} onChange={setReminder} options={REMINDERS} />}
      <Field label="Repetir"><Select value={recur} onValueChange={(v) => setRecur(v as Recur)} options={RECUR_OPTS} ariaLabel="Repetir" /></Field>
      <Field label="Notas" optional><TextArea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      {!initial && partnerLabel && (
        <div className="y-switchrow"><span>Compartir con {partnerLabel}</span><Switch checked={share} onChange={setShare} label={`Compartir con ${partnerLabel}`} /></div>
      )}
      <PrimaryButton type="submit" loading={loading}>{initial ? 'Guardar cambios' : 'Crear evento'}</PrimaryButton>
    </form>
  )
}

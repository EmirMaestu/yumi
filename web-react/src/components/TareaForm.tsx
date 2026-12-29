import { useState } from 'react'
import { type Tarea } from '../lib/types'
import Field from './form/Field'
import TextInput from './form/TextInput'
import ChipField from './form/ChipField'
import PrimaryButton from './form/PrimaryButton'

export interface TareaPayload { text: string; priority: Tarea['priority']; due_at: string | null }
const PRIORITY: { value: Tarea['priority']; label: string }[] = [{ value: 'alta', label: 'Alta' }, { value: 'media', label: 'Media' }, { value: 'baja', label: 'Baja' }]

export default function TareaForm({ initial, loading, onSubmit }: { initial?: Tarea; loading?: boolean; onSubmit: (b: TareaPayload) => void }) {
  const [text, setText] = useState(initial?.text ?? '')
  const [priority, setPriority] = useState<Tarea['priority']>(initial?.priority ?? 'media')
  const [due, setDue] = useState(initial?.due_at?.slice(0, 10) ?? '')
  const [error, setError] = useState('')
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) { setError('Escribí qué hay que hacer'); return }
    onSubmit({ text: text.trim(), priority, due_at: due || null })
  }
  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      <Field label="Qué hay que hacer" error={error}><TextInput value={text} placeholder="Llamar al electricista" onChange={(e) => { setText(e.target.value); setError('') }} /></Field>
      <Field label="Para cuándo" optional><TextInput type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
      <ChipField label="Prioridad" value={priority} onChange={setPriority} options={PRIORITY} />
      <PrimaryButton type="submit" loading={loading}>{initial ? 'Guardar cambios' : 'Crear tarea'}</PrimaryButton>
    </form>
  )
}

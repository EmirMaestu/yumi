import { useState } from 'react'
import { type Nota } from '../lib/types'
import Field from './form/Field'
import TextInput, { TextArea } from './form/TextInput'
import PrimaryButton from './form/PrimaryButton'

export interface NotaPayload { text: string; description: string; tags: string[] }

export default function NotaForm({ initial, loading, onSubmit }: { initial?: Nota; loading?: boolean; onSubmit: (b: NotaPayload) => void }) {
  const [text, setText] = useState(initial?.text ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [tags, setTags] = useState(initial?.tags.join(', ') ?? '')
  const [error, setError] = useState('')
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) { setError('Ponele un título'); return }
    onSubmit({ text: text.trim(), description: description.trim(), tags: [...new Set(tags.split(',').map((t) => t.trim()).filter(Boolean))] })
  }
  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      <Field label="Título" error={error}><TextInput value={text} placeholder="Clave del wifi" onChange={(e) => { setText(e.target.value); setError('') }} /></Field>
      <Field label="Detalle" optional><TextArea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
      <Field label="Etiquetas" optional hint="Separalas con comas"><TextInput value={tags} placeholder="casa, claves" onChange={(e) => setTags(e.target.value)} /></Field>
      <PrimaryButton type="submit" loading={loading}>{initial ? 'Guardar cambios' : 'Crear nota'}</PrimaryButton>
    </form>
  )
}

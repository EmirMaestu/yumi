import { useState } from 'react'
import { useHabitos, useHabitosMutations } from '../hooks/useHabitos'
import { addDays, dayKey, parseLocal } from '../lib/dates'
import { currentStreak, groupHabitos } from '../lib/habitos'
import { parseAmount } from '../lib/parseAmount'
import { Page, PageHeader, Section } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { Chip, ChipRow } from '../components/ui/Chip'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import Check from '../components/ui/Check'
import ActionMenu from '../components/ui/ActionMenu'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import PrimaryButton from '../components/form/PrimaryButton'
import { MovimientosSkeleton } from '../components/ui/skeletons'

const WEEKDAY = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá']
const SUGGESTIONS = ['Agua', 'Ejercicio', 'Lectura', 'Caminar', 'Meditación', 'Dormir bien', 'Sin azúcar', 'Vitaminas']

interface RegistroPayload { name: string; value: number | null; unit: string | null; note: string | null }

function RegistroForm({ initialName = '', known, onSubmit }: { initialName?: string; known: string[]; onSubmit: (b: RegistroPayload) => void }) {
  const [name, setName] = useState(initialName)
  const [value, setValue] = useState('')
  const [unit, setUnit] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<{ name?: string; value?: string }>({})
  const suggestions = [...new Set([...known, ...SUGGESTIONS])].slice(0, 10)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const v = value.trim() ? parseAmount(value) : null
    const errs = { name: name.trim() ? undefined : 'Elegí o escribí un hábito', value: v != null && !Number.isFinite(v) ? 'Poné un número' : undefined }
    setErrors(errs)
    if (errs.name || errs.value) return
    // Mismo nombre con otra mayúscula es el mismo hábito.
    const same = known.find((k) => k.toLowerCase() === name.trim().toLowerCase())
    onSubmit({ name: same ?? name.trim(), value: v, unit: unit.trim() || null, note: note.trim() || null })
  }

  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      <Field label="Hábito" error={errors.name}><TextInput value={name} placeholder="Ejercicio" onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })) }} /></Field>
      <ChipRow label="Sugeridos">{suggestions.map((s) => <Chip key={s} active={name === s} onClick={() => { setName(s); setErrors({}) }}>{s}</Chip>)}</ChipRow>
      <div className="y-form__pair">
        <Field label="Cuánto" optional error={errors.value}><TextInput inputMode="decimal" value={value} placeholder="30" onChange={(e) => setValue(e.target.value)} /></Field>
        <Field label="Unidad" optional><TextInput value={unit} placeholder="minutos" onChange={(e) => setUnit(e.target.value)} /></Field>
      </div>
      <Field label="Nota" optional><TextInput value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      <PrimaryButton type="submit">Registrar hoy</PrimaryButton>
    </form>
  )
}

function RenameForm({ initial, onSubmit, loading }: { initial: string; onSubmit: (v: string) => void; loading: boolean }) {
  const [name, setName] = useState(initial)
  const [error, setError] = useState('')
  return (
    <form className="pui-form" noValidate onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSubmit(name.trim()); else setError('Ponele un nombre') }}>
      <Field label="Nombre" error={error}><TextInput value={name} onChange={(e) => { setName(e.target.value); setError('') }} /></Field>
      <PrimaryButton type="submit" loading={loading}>Guardar nombre</PrimaryButton>
    </form>
  )
}

export default function Habitos() {
  const { data, isLoading, isError, refetch } = useHabitos(30) // 30 días: alcanza para las rachas
  const { create, removeMany, renameAll, removeAll } = useHabitosMutations()
  const [register, setRegister] = useState<string | null>(null) // '' = hábito nuevo
  const [renameTarget, setRenameTarget] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  if (isLoading) return <MovimientosSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const today = dayKey()
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const habitos = groupHabitos(data?.resumen ?? [], data?.items ?? [], today)
  const doneToday = habitos.filter((h) => h.todayIds.length > 0).length

  return (
    <Page>
      <PageHeader title="Hábitos" subtitle={habitos.length > 0 && (doneToday === habitos.length ? 'Todo hecho por hoy' : `${doneToday} de ${habitos.length} hoy`)}
        actions={habitos.length > 0 && <Button icon="ti-plus" onClick={() => setRegister('')}>Nuevo</Button>} />

      {habitos.length === 0
        ? (
          <EmptyState icon="ti-flame" title="Sin hábitos todavía" action={<Button variant="primary" onClick={() => setRegister('')}>Empezar uno</Button>}>
            Marcalo cada día y mirá crecer la racha.
          </EmptyState>
        )
        : (
          <>
            <Section title="Últimos 7 días">
              <Card>
                <ol className="y-week">
                  {week.map((d) => {
                    const n = habitos.filter((h) => h.days.has(d)).length
                    const state = n === 0 ? 'none' : n === habitos.length ? 'all' : 'some'
                    return (
                      <li key={d} aria-current={d === today ? 'date' : undefined}>
                        <span>{d === today ? 'Hoy' : WEEKDAY[parseLocal(d).getDay()]}</span>
                        <strong data-state={state} aria-label={`${n} de ${habitos.length} hábitos`}>{state === 'all' ? <Icon name="ti-check" /> : n}</strong>
                      </li>
                    )
                  })}
                </ol>
              </Card>
            </Section>

            <Section title="Hoy">
              <List>
                {habitos.map((h) => {
                  const done = h.todayIds.length > 0
                  const streak = currentStreak(h.days, today)
                  return (
                    <Row key={h.name} title={h.name}
                      before={<Check checked={done} label={done ? `Destildar ${h.name}` : `Tildar ${h.name}`} onToggle={() => { if (done) removeMany.mutate(h.todayIds); else create.mutate({ name: h.name }) }} />}
                      sub={h.total > 0 && h.unit ? `${h.total.toLocaleString('es-AR')} ${h.unit === 'vez' && h.total !== 1 ? 'veces' : h.unit} en 30 días` : undefined}
                      valueSub={streak > 0 ? <span className="y-streak"><Icon name="ti-flame" />{streak} día{streak === 1 ? '' : 's'}</span> : 'Sin racha'}
                      trailing={<ActionMenu label={h.name} actions={[
                        { icon: 'ti-plus', label: 'Registrar con detalle', onSelect: () => setRegister(h.name) },
                        { icon: 'ti-edit', label: 'Cambiar nombre', onSelect: () => setRenameTarget(h.name) },
                        { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteTarget(h.name) },
                      ]} />} />
                  )
                })}
              </List>
            </Section>
          </>
        )}

      <Sheet open={register !== null} onClose={() => setRegister(null)} title={register ? `Registrar ${register}` : 'Nuevo hábito'}>
        {register !== null && <RegistroForm initialName={register} known={habitos.map((h) => h.name)} onSubmit={(b) => { create.mutate(b); setRegister(null) }} />}
      </Sheet>
      <Sheet open={renameTarget !== null} onClose={() => setRenameTarget(null)} title="Cambiar nombre">
        {renameTarget !== null && <RenameForm initial={renameTarget} loading={renameAll.isPending} onSubmit={(newName) => renameAll.mutate({ name: renameTarget, newName }, { onSettled: () => setRenameTarget(null) })} />}
      </Sheet>
      <ConfirmDialog open={deleteTarget !== null} onOpenChange={(o) => { if (!o) setDeleteTarget(null) }}
        title={`¿Borrar ${deleteTarget ?? ''}?`} description="Se borran todos sus registros, y con ellos la racha."
        onConfirm={() => { if (deleteTarget) removeAll.mutate(deleteTarget); setDeleteTarget(null) }} />
    </Page>
  )
}

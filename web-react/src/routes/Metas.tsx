import { useState } from 'react'
import { useSavingsGoals, useSavingsGoalMutations, type SavingsGoal } from '../hooks/useSavingsGoals'
import { parseAmount } from '../lib/parseAmount'
import { fmtFullDate } from '../lib/dates'
import { Money, useMoney } from '../lib/privacy'
import { Page, PageHeader } from '../components/ui/Page'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import Progress from '../components/ui/Progress'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ActionMenu from '../components/ui/ActionMenu'
import Select from '../components/ui/Select'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import PrimaryButton from '../components/form/PrimaryButton'
import { MovimientosSkeleton } from '../components/ui/skeletons'
import { CURRENCY_OPTS, type Currency } from '../lib/currencies'

interface GoalBody { name: string; target_amount: number; currency: string; deadline?: string | null }

function GoalForm({ initial, onSubmit }: { initial?: SavingsGoal | null; onSubmit: (b: GoalBody) => void }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [target, setTarget] = useState(initial ? String(initial.target_amount).replace('.', ',') : '')
  const [currency, setCurrency] = useState(initial?.currency ?? 'ARS')
  const [deadline, setDeadline] = useState(initial?.deadline?.slice(0, 10) ?? '')
  const [errors, setErrors] = useState<{ name?: string; target?: string }>({})
  function submit(e: React.FormEvent) {
    e.preventDefault()
    const t = parseAmount(target)
    const errs = { name: name.trim() ? undefined : 'Ponele un nombre', target: t > 0 ? undefined : 'Poné un monto válido' }
    setErrors(errs)
    if (!errs.name && !errs.target) onSubmit({ name: name.trim(), target_amount: t, currency, deadline: deadline || null })
  }
  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      <Field label="Para qué están juntando" error={errors.name}><TextInput value={name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })) }} placeholder="Viaje a Bariloche" /></Field>
      <Field label="Cuánto" error={errors.target}><TextInput big inputMode="decimal" value={target} onChange={(e) => { setTarget(e.target.value); setErrors((x) => ({ ...x, target: undefined })) }} placeholder="0" /></Field>
      <div className="y-form__pair">
        <Field label="Moneda"><Select value={currency} onValueChange={setCurrency} options={CURRENCY_OPTS} ariaLabel="Moneda" /></Field>
        <Field label="Para cuándo" optional><TextInput type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
      </div>
      <PrimaryButton type="submit">{initial ? 'Guardar cambios' : 'Crear meta'}</PrimaryButton>
    </form>
  )
}

function ContributeForm({ goal, onSubmit }: { goal: SavingsGoal; onSubmit: (amount: number) => void }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const money = useMoney()
  function submit(e: React.FormEvent) {
    e.preventDefault()
    const a = parseAmount(amount)
    if (!(a > 0)) { setError('Poné un monto válido'); return }
    onSubmit(a)
  }
  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      <Field label={`Monto en ${goal.currency}`} error={error} hint={`Llevan ${money(goal.current_amount, goal.currency as Currency)}. Es un registro: no mueve plata de tus cuentas.`}>
        <TextInput big inputMode="decimal" value={amount} onChange={(e) => { setAmount(e.target.value); setError('') }} placeholder="0" />
      </Field>
      <PrimaryButton type="submit">Sumar a la meta</PrimaryButton>
    </form>
  )
}

export default function Metas() {
  const { data, isLoading, isError, refetch } = useSavingsGoals()
  const { create, update, remove } = useSavingsGoalMutations()
  const [form, setForm] = useState<'new' | SavingsGoal | null>(null)
  const [contribute, setContribute] = useState<SavingsGoal | null>(null)
  const [deleteGoal, setDeleteGoal] = useState<SavingsGoal | null>(null)

  if (isLoading) return <MovimientosSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />
  const goals = data ?? []
  const editing = form && form !== 'new' ? form : null

  return (
    <Page>
      <PageHeader title="Metas" back="/finanzas" subtitle={goals.length > 0 && 'Un registro de lo que van juntando. No mueve plata de tus cuentas.'}
        actions={goals.length > 0 && <Button icon="ti-plus" onClick={() => setForm('new')}>Nueva</Button>} />

      {goals.length === 0 && (
        <EmptyState icon="ti-flag" title="Pónganse una meta" action={<Button variant="primary" onClick={() => setForm('new')}>Crear meta</Button>}>
          Un viaje, un fondo de emergencia, lo que quieran. Acá ven cuánto falta.
        </EmptyState>
      )}

      <div className="y-cardgrid">
        {goals.map((g) => {
          const pct = g.target_amount > 0 ? (g.current_amount / g.target_amount) * 100 : 0
          const cur = g.currency as Currency
          const left = g.target_amount - g.current_amount
          return (
            <Card key={g.id} className="y-goal">
              <div className="y-paycard__head">
                <h2>{g.name}</h2>
                <ActionMenu label={g.name} actions={[
                  { icon: 'ti-edit', label: 'Editar', onSelect: () => setForm(g) },
                  { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteGoal(g) },
                ]} />
              </div>
              <span className="pui-money pui-money--lg"><Money value={g.current_amount} currency={cur} /></span>
              <p className="y-muted">de <Money value={g.target_amount} currency={cur} />{g.deadline ? `, para el ${fmtFullDate(g.deadline)}` : ''}</p>
              <Progress value={pct} label={`Avance de ${g.name}`} />
              <div className="y-goal__foot">
                <span className="y-muted y-named">{left > 0 ? <>{Math.round(pct)}%, faltan <Money value={left} currency={cur} /></> : <><Icon name="ti-confetti" />Meta cumplida</>}</span>
                <Button size="sm" icon="ti-plus" onClick={() => setContribute(g)}>Sumar plata</Button>
              </div>
            </Card>
          )
        })}
      </div>

      <Sheet open={form !== null} onClose={() => setForm(null)} title={editing ? 'Editar meta' : 'Nueva meta'}>
        {form !== null && <GoalForm key={editing?.id ?? 'new'} initial={editing} onSubmit={(b) => { if (editing) update.mutate({ id: editing.id, ...b }); else create.mutate(b); setForm(null) }} />}
      </Sheet>
      <Sheet open={contribute !== null} onClose={() => setContribute(null)} title={contribute ? `Sumar a ${contribute.name}` : ''}>
        {contribute && <ContributeForm goal={contribute} onSubmit={(a) => { update.mutate({ id: contribute.id, current_amount: contribute.current_amount + a }); setContribute(null) }} />}
      </Sheet>
      <ConfirmDialog open={deleteGoal !== null} onOpenChange={(o) => { if (!o) setDeleteGoal(null) }}
        title={`¿Borrar ${deleteGoal?.name ?? 'esta meta'}?`} description="Se borra el registro de lo que juntaron. Tus cuentas no cambian."
        onConfirm={() => { if (deleteGoal) remove.mutate(deleteGoal.id); setDeleteGoal(null) }} />
    </Page>
  )
}

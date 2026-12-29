import { useState } from 'react'
import { useBudgets, useBudgetMutations, budgetPct, budgetTone, type Budget } from '../hooks/useBudgets'
import { useCategories } from '../hooks/useCategories'
import { parseAmount } from '../lib/parseAmount'
import { Money, useMoney } from '../lib/privacy'
import { capitalizeFirst } from '../lib/dates'
import { Page, PageHeader } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { IconTile } from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Progress from '../components/ui/Progress'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ActionMenu from '../components/ui/ActionMenu'
import Select from '../components/ui/Select'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import PrimaryButton from '../components/form/PrimaryButton'
import { MovimientosSkeleton } from '../components/ui/skeletons'

function BudgetForm({ initial, categoryOpts, onSubmit }: { initial?: Budget | null; categoryOpts: { value: string; label: string }[]; onSubmit: (categoryId: number, amount: number) => void }) {
  const [categoryId, setCategoryId] = useState<string | undefined>(initial ? String(initial.category_id) : undefined)
  const [amount, setAmount] = useState(initial ? String(initial.amount).replace('.', ',') : '')
  const [errors, setErrors] = useState<{ cat?: string; amount?: string }>({})

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const monto = parseAmount(amount)
    const errs = { cat: categoryId ? undefined : 'Elegí una categoría', amount: monto > 0 ? undefined : 'Poné un monto válido' }
    setErrors(errs)
    if (!errs.cat && !errs.amount) onSubmit(Number(categoryId), monto)
  }

  return (
    <form onSubmit={submit} className="pui-form" noValidate>
      {!initial && (
        <Field label="Categoría" error={errors.cat}>
          <Select value={categoryId} onValueChange={(v) => { setCategoryId(v); setErrors((x) => ({ ...x, cat: undefined })) }} options={categoryOpts} placeholder="Elegí una categoría" ariaLabel="Categoría" />
        </Field>
      )}
      <Field label="Tope por mes" error={errors.amount} hint="Te avisamos cuando llegues al 80%">
        <TextInput big inputMode="decimal" value={amount} placeholder="0" onChange={(e) => { setAmount(e.target.value); setErrors((x) => ({ ...x, amount: undefined })) }} />
      </Field>
      <PrimaryButton type="submit">Guardar presupuesto</PrimaryButton>
    </form>
  )
}

export default function Presupuestos() {
  const { data, isLoading, isError, refetch } = useBudgets()
  const categories = useCategories()
  const { upsert, remove } = useBudgetMutations()
  const money = useMoney()
  const [form, setForm] = useState<'new' | Budget | null>(null)
  const [deleteBudget, setDeleteBudget] = useState<Budget | null>(null)

  if (isLoading) return <MovimientosSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const budgets = [...(data ?? [])].sort((a, b) => budgetPct(b) - budgetPct(a))
  const taken = new Set(budgets.map((b) => b.category_id))
  const categoryOpts = (categories.data ?? []).filter((c) => !taken.has(c.id)).map((c) => ({ value: String(c.id), label: c.name }))
  const editing = form && form !== 'new' ? form : null

  const now = new Date()
  const monthName = capitalizeFirst(now.toLocaleDateString('es-AR', { month: 'long' }))
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate()
  const nOver = budgets.filter((b) => budgetPct(b) >= 100).length
  const nNear = budgets.filter((b) => budgetPct(b) >= 80).length - nOver
  const status = nOver > 0 ? `${nOver} pasado${nOver === 1 ? '' : 's'} del tope` : nNear > 0 ? `${nNear} cerca del tope` : 'venís bien'
  const newButton = <Button icon="ti-plus" onClick={() => setForm('new')}>Nuevo</Button>

  return (
    <Page>
      <PageHeader title="Presupuestos" back="/finanzas" subtitle={budgets.length > 0 && `${monthName}: ${status}${daysLeft > 0 ? `, faltan ${daysLeft} día${daysLeft === 1 ? '' : 's'}` : ''}`} actions={budgets.length > 0 && newButton} />

      {budgets.length === 0
        ? (
          <EmptyState icon="ti-target" title="Poné un tope a una categoría" action={<Button variant="primary" onClick={() => setForm('new')}>Crear presupuesto</Button>}>
            Elegí cuánto querés gastar por mes y Yumi te avisa al 80%, antes de pasarte.
          </EmptyState>
        )
        : (
          <List>
            {budgets.map((b) => {
              const pct = budgetPct(b)
              const tone = budgetTone(pct)
              return (
                <Row key={b.id} leading={<IconTile emoji={b.icon} icon="ti-tag" color={b.color} />} title={b.name}
                  sub={<span className={tone === 'danger' ? 'is-negative' : undefined}>{pct >= 100 ? `Te pasaste por ${money(b.spent - b.amount)}` : `Te quedan ${money(b.amount - b.spent)}`}</span>}
                  value={<Money value={b.spent} />} valueSub={<>de <Money value={b.amount} /></>}
                  trailing={<ActionMenu label={b.name} actions={[
                    { icon: 'ti-edit', label: 'Cambiar tope', onSelect: () => setForm(b) },
                    { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteBudget(b) },
                  ]} />}>
                  <Progress value={pct} tone={tone} label={`Uso del presupuesto de ${b.name}`} />
                </Row>
              )
            })}
          </List>
        )}

      <Sheet open={form !== null} onClose={() => setForm(null)} title={editing ? `Tope de ${editing.name}` : 'Nuevo presupuesto'}>
        {form !== null && <BudgetForm key={editing?.id ?? 'new'} initial={editing} categoryOpts={categoryOpts} onSubmit={(cid, amount) => { upsert.mutate({ category_id: cid, amount }); setForm(null) }} />}
      </Sheet>
      <ConfirmDialog open={deleteBudget !== null} onOpenChange={(o) => { if (!o) setDeleteBudget(null) }}
        title={`¿Borrar el presupuesto de ${deleteBudget?.name ?? ''}?`} description="Tus movimientos quedan como están. Solo dejás de tener un tope."
        onConfirm={() => { if (deleteBudget) remove.mutate(deleteBudget.id); setDeleteBudget(null) }} />
    </Page>
  )
}

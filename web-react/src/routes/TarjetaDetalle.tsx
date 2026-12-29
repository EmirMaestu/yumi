import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAccountsWithBalances, useAccountMutations } from '../hooks/useAccounts'
import { useVencimientos } from '../hooks/useVencimientos'
import { useRecurring, useRecurringMutations } from '../hooks/useRecurring'
import { useTransactions } from '../hooks/useTransactions'
import { type Recurring } from '../lib/types'
import { enCuotas as calcEnCuotas, deudaTotal, cuotaActual, aPagarCard, cicloEnCurso, cicloArs, recurrenteMensual } from '../lib/cards'
import { formatDayHeader } from '../lib/format'
import { daysUntil, fmtDayMonth } from '../lib/dates'
import { Money } from '../lib/privacy'
import { Page, PageHeader, Section } from '../components/ui/Page'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import Progress from '../components/ui/Progress'
import { IconTile } from '../components/ui/Avatar'
import { List, Row } from '../components/ui/List'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ActionMenu from '../components/ui/ActionMenu'
import { ListSkeleton, TarjetaDetalleSkeleton } from '../components/ui/skeletons'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import PrimaryButton from '../components/form/PrimaryButton'
import AccountForm from '../components/AccountForm'
import PayCardModal from '../components/PayCardModal'
import TxRow from '../components/TxRow'

interface CuotaForm {
  description: string
  amount: number
  total_installments: number
  installments_fired: number
  day_of_month: number
}

// fixed = pago fijo mensual: no tiene cantidad de cuotas.
function CuotaModal({ open, onClose, initial, title, fixed, onSubmit }: {
  open: boolean; onClose: () => void; initial?: Partial<CuotaForm>; title: string; fixed?: boolean; onSubmit: (data: CuotaForm) => void
}) {
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<CuotaForm>({
    defaultValues: { description: '', total_installments: 3, installments_fired: 0, day_of_month: 1, ...initial },
  })
  const total = watch('total_installments')
  const close = () => { onClose(); reset() }
  return (
    <Sheet open={open} onClose={close} title={title}>
      <form onSubmit={handleSubmit((d) => { onSubmit(d); reset() })} className="pui-form" noValidate>
        <Field label={fixed ? 'Descripción' : 'Qué compraste'} error={errors.description && 'Falta la descripción'}><TextInput {...register('description', { required: true })} placeholder="Heladera" /></Field>
        <Field label={fixed ? 'Monto por mes' : 'Monto de cada cuota'} error={errors.amount && 'Poné un monto mayor a cero'}>
          <TextInput big type="number" inputMode="decimal" step="0.01" placeholder="0" {...register('amount', { valueAsNumber: true, required: true, validate: (v) => v > 0 })} />
        </Field>
        {!fixed && <div className="y-form__pair">
          <Field label="Total de cuotas" error={errors.total_installments && 'Al menos 1'}><TextInput type="number" inputMode="numeric" min={1} {...register('total_installments', { valueAsNumber: true, required: true, min: 1 })} /></Field>
          <Field label="Ya pagadas" error={errors.installments_fired && `Entre 0 y ${total || 'el total'}`}><TextInput type="number" inputMode="numeric" min={0} {...register('installments_fired', { valueAsNumber: true, required: true, min: 0, max: total })} /></Field>
        </div>}
        <Field label="Día del mes en que se cobra" error={errors.day_of_month && 'Entre 1 y 31'}><TextInput type="number" inputMode="numeric" min={1} max={31} {...register('day_of_month', { valueAsNumber: true, required: true, min: 1, max: 31 })} /></Field>
        <PrimaryButton type="submit">Guardar</PrimaryButton>
      </form>
    </Sheet>
  )
}

function MovimientosTarjeta({ accId }: { accId: number }) {
  const { data: page, isLoading, isError, refetch } = useTransactions({ account_id: accId })
  const items = page?.items ?? []
  return (
    <Section title="Movimientos de la tarjeta" action={<Button variant="ghost" size="sm" to={`/movimientos?account_id=${accId}`}>Ver todos</Button>}>
      {isLoading ? <ListSkeleton rows={3} />
        : isError ? <ErrorState onRetry={() => refetch()} />
          : items.length === 0 ? <EmptyState>Sin movimientos este mes en esta tarjeta.</EmptyState>
            : <List>{items.map((t) => <TxRow key={t.id} tx={t} extra={formatDayHeader(t.occurred_at)} />)}</List>}
    </Section>
  )
}

export default function TarjetaDetalle() {
  const { id } = useParams()
  const accId = Number(id)
  const navigate = useNavigate()

  const accounts = useAccountsWithBalances()
  const vencimientos = useVencimientos()
  const recurring = useRecurring(true)
  const { remove: removeAccount } = useAccountMutations()
  const { create, update, remove } = useRecurringMutations()

  const [editAccountOpen, setEditAccountOpen] = useState(false)
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false)
  const [addCuotaOpen, setAddCuotaOpen] = useState(false)
  const [editCuota, setEditCuota] = useState<Recurring | null>(null)
  const [deleteCuota, setDeleteCuota] = useState<Recurring | null>(null)
  const [payOpen, setPayOpen] = useState(false)

  if (accounts.isLoading || vencimientos.isLoading || recurring.isLoading) return <TarjetaDetalleSkeleton />
  if (accounts.isError) return <ErrorState onRetry={() => accounts.refetch()} />

  const account = accounts.data?.find((a) => a.id === accId)
  if (!account) {
    return <Page><PageHeader title="Tarjeta" back="/tarjetas" /><EmptyState icon="ti-credit-card" title="No encontramos esta tarjeta" action={<Button to="/tarjetas">Ver tus tarjetas</Button>} /></Page>
  }

  const venc = vencimientos.data?.find((v) => v.account_id === accId)
  // Los planes terminados quedan inactivos: ya no hay nada que mostrar de ellos.
  const cuotas = (recurring.data ?? []).filter((r) => r.account_id === accId && !(r.total_installments && (r.installments_fired ?? 0) >= r.total_installments))
  const deuda = deudaTotal(accId, account, recurring.data)
  const aPagarAhora = aPagarCard(venc)                          // ciclo cerrado: lo que vence
  const enCursoMes = cicloEnCurso(accId, venc, recurring.data)  // próximo resumen: compras del ciclo + una cuota de cada plan
  const limite = account.credit_limit ?? 0
  const usoPct = limite > 0 ? Math.min(100, Math.round((deuda / limite) * 100)) : 0
  const vencido = venc?.next_due ? daysUntil(venc.next_due) < 0 : false

  return (
    <Page wide>
      <PageHeader title={account.name} back="/tarjetas" actions={
        <ActionMenu label={account.name} actions={[
          { icon: 'ti-edit', label: 'Editar tarjeta', onSelect: () => setEditAccountOpen(true) },
          { icon: 'ti-trash', label: 'Borrar tarjeta', danger: true, onSelect: () => setDeleteAccountOpen(true) },
        ]} />
      } />

      <div className="y-cols">
        <div className="pui-stack">
          <Card className="y-cardstack">
            <span className="pui-stat__label">Resumen a pagar</span>
            {aPagarAhora > 0 ? (
              <>
                <span className="pui-money pui-money--hero"><Money value={aPagarAhora} /></span>
                {venc?.next_due && <p className={vencido ? 'is-negative' : 'y-muted'}>{vencido ? 'Venció' : 'Vence'} el {fmtDayMonth(venc.next_due)}</p>}
              </>
            ) : <p className="y-paycard__clear"><Icon name="ti-confetti" />No tenés resumen pendiente</p>}
            <Button variant={aPagarAhora > 0 ? 'primary' : 'secondary'} size="lg" block onClick={() => setPayOpen(true)}>Registrar pago</Button>
          </Card>

          <Card className="y-cardstack">
            <span className="pui-stat__label">{`Próximo resumen${venc?.next_closing ? ` (cierra ${fmtDayMonth(venc.next_closing)})` : ''}`}</span>
            <span className="pui-money pui-money--lg"><Money value={enCursoMes} /></span>
            <p className="y-muted">Consumos <Money value={cicloArs(venc?.ciclo_abierto)} /> · Cuotas del mes <Money value={recurrenteMensual(accId, recurring.data)} /></p>
            <hr className="pui-divider" />
            <p className="y-muted">Deuda total: <Money value={deuda} /> · En cuotas: <Money value={calcEnCuotas(accId, recurring.data)} /></p>
            {limite > 0 && (
              <>
                <Progress value={usoPct} tone={usoPct >= 100 ? 'danger' : usoPct >= 80 ? 'warn' : 'accent'} label="Uso del límite de crédito" />
                <p className="y-muted">Usaste el {usoPct}% de tu límite de <Money value={limite} /></p>
              </>
            )}
          </Card>
        </div>

        <div className="pui-stack">
          <Section title="Cuotas y fijos" action={<Button size="sm" icon="ti-plus" onClick={() => setAddCuotaOpen(true)}>Agregar cuota</Button>}>
            {cuotas.length === 0 ? <EmptyState>Sin cuotas ni pagos fijos en esta tarjeta.</EmptyState> : (
              <List>
                {cuotas.map((r) => {
                  const paused = r.active === 0
                  const total = r.total_installments ?? 0
                  const fired = r.installments_fired ?? 0
                  const left = Math.max(0, total - fired)
                  return (
                    <Row key={r.id} dimmed={paused} leading={<IconTile icon={total ? 'ti-receipt' : 'ti-repeat'} />} title={r.description}
                      sub={<>{total ? `Cuota ${cuotaActual(r)} de ${total}` : `Fijo mensual${r.next_occurrence ? `, próximo ${fmtDayMonth(r.next_occurrence)}` : ''}`}{paused && <Badge>Pausada</Badge>}</>}
                      value={<Money value={r.amount} currency={r.currency} />}
                      trailing={<ActionMenu label={r.description} actions={[
                        { icon: paused ? 'ti-player-play' : 'ti-player-pause', label: paused ? 'Reactivar' : 'Pausar', onSelect: () => update.mutate({ id: r.id, active: paused ? 1 : 0 }) },
                        { icon: 'ti-edit', label: 'Editar', onSelect: () => setEditCuota(r) },
                        { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteCuota(r) },
                      ]} />}>
                      {total > 0 && (
                        <>
                          <Progress value={(fired / total) * 100} label={`Cuotas pagadas de ${r.description}`} />
                          <span className="pui-row__sub">Te falta: <Money value={r.amount * left} currency={r.currency} /> ({`${left} cuota${left === 1 ? '' : 's'}`})</span>
                        </>
                      )}
                      {paused && <span className="pui-row__sub">No se cobra este mes, pero sigue en tu deuda total.</span>}
                    </Row>
                  )
                })}
              </List>
            )}
          </Section>
          <MovimientosTarjeta accId={accId} />
        </div>
      </div>

      {payOpen && <PayCardModal card={{ id: account.id, name: account.name }} defaultAmount={aPagarAhora} open onClose={() => setPayOpen(false)} />}
      <AccountForm account={account} open={editAccountOpen} onClose={() => setEditAccountOpen(false)} defaultType="credito" />
      <ConfirmDialog open={deleteAccountOpen} onOpenChange={(o) => { if (!o) setDeleteAccountOpen(false) }}
        title={`¿Borrar ${account.name}?`} description="Si tiene movimientos, queda archivada y la podés restaurar desde Cuentas."
        onConfirm={() => { removeAccount.mutate(account.id); setDeleteAccountOpen(false); navigate('/tarjetas') }} />
      <CuotaModal open={addCuotaOpen} onClose={() => setAddCuotaOpen(false)} title="Nueva cuota"
        onSubmit={(d) => { create.mutate({ ...d, account_id: accId, currency: 'ARS' }); setAddCuotaOpen(false) }} />
      <CuotaModal key={editCuota ? `c-${editCuota.id}` : 'c-edit'} open={editCuota !== null} onClose={() => setEditCuota(null)} title={editCuota && !editCuota.total_installments ? 'Editar pago fijo' : 'Editar cuota'} fixed={!!editCuota && !editCuota.total_installments}
        initial={editCuota ? {
          description: editCuota.description, amount: editCuota.amount, total_installments: editCuota.total_installments ?? 1,
          installments_fired: editCuota.installments_fired ?? 0, day_of_month: editCuota.day_of_month ?? 1,
        } : undefined}
        onSubmit={(d) => {
          if (editCuota) update.mutate({ id: editCuota.id, description: d.description, amount: d.amount, day_of_month: d.day_of_month,
            ...(editCuota.total_installments ? { total_installments: d.total_installments, installments_fired: d.installments_fired } : {}) })
          setEditCuota(null)
        }} />
      <ConfirmDialog open={deleteCuota !== null} onOpenChange={(o) => { if (!o) setDeleteCuota(null) }}
        title={`¿Borrar ${deleteCuota?.description ?? 'esta cuota'}?`} description="Deja de contarse en tus próximos resúmenes."
        onConfirm={() => { if (deleteCuota) remove.mutate(deleteCuota.id); setDeleteCuota(null) }} />
    </Page>
  )
}

import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import * as Checkbox from '@radix-ui/react-checkbox'
import { useTransactionsInfinite, useTxMutations, type TxFilters } from '../hooks/useTransactions'
import { useAccounts } from '../hooks/useAccounts'
import { useCategories } from '../hooks/useCategories'
import { formatMonthLabel, formatDayHeader } from '../lib/format'
import { capitalizeFirst } from '../lib/dates'
import { iconForEmoji } from '../lib/emoji'
import { Money } from '../lib/privacy'
import { type Transaction } from '../lib/types'
import { ListSkeleton } from '../components/ui/skeletons'
import { Page, PageHeader, Section } from '../components/ui/Page'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import ActionMenu from '../components/ui/ActionMenu'
import SearchField from '../components/ui/SearchField'
import StatNumber from '../components/ui/StatNumber'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import { Chip, ChipRow } from '../components/ui/Chip'
import { List } from '../components/ui/List'
import Select from '../components/ui/Select'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Field from '../components/form/Field'
import PrimaryButton from '../components/form/PrimaryButton'
import EditTxModal from '../components/EditTxModal'
import TxDetailSheet from '../components/TxDetailSheet'
import TxRow from '../components/TxRow'

type TypeFilter = 'gasto' | 'ingreso' | undefined
interface Month { year: number; month: number }

function currentMonth(): Month {
  const n = new Date()
  return { year: n.getFullYear(), month: n.getMonth() + 1 }
}
const numParam = (v: string | null) => (v && Number(v) ? Number(v) : undefined)

export default function Movimientos() {
  const [sp] = useSearchParams()
  const [period, setPeriod] = useState<Month>(currentMonth)
  const [account_id, setAccountId] = useState<number | undefined>(() => numParam(sp.get('account_id')))
  const [category_id, setCategoryId] = useState<number | undefined>(() => numParam(sp.get('category_id')))
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [type, setType] = useState<TypeFilter>(() => { const t = sp.get('type'); return t === 'ingreso' || t === 'gasto' ? t : undefined })
  const [filtersOpen, setFiltersOpen] = useState(false)

  const filters: TxFilters = useMemo(
    () => ({ account_id, category_id, type, q: q.trim() || undefined, year: period.year, month: period.month }),
    [period, account_id, category_id, type, q],
  )

  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useTransactionsInfinite(filters)
  const accounts = useAccounts()
  const categories = useCategories()
  const { remove, bulkDelete, bulkMove, bulkUpdate } = useTxMutations()

  const items = useMemo(() => data?.pages.flatMap((p) => p.items) ?? [], [data])
  const total = data?.pages[0]?.total ?? 0
  const sums = data?.pages[0]?.sums ?? []
  const sumBy = (t: 'gasto' | 'ingreso') =>
    sums.filter((s) => s.kind === 'normal' && s.type === t && s.currency === 'ARS').reduce((a, s) => a + s.total, 0)

  // Agrupación por día, preservando el orden desc.
  const groups = useMemo(() => {
    const out: { day: string; items: Transaction[] }[] = []
    for (const t of items) {
      const day = t.occurred_at.slice(0, 10)
      const last = out[out.length - 1]
      if (last && last.day === day) last.items.push(t)
      else out.push({ day, items: [t] })
    }
    return out
  }, [items])
  const daySubtotal = (rows: Transaction[]) =>
    rows.filter((t) => (t.kind ?? 'normal') === 'normal' && t.type === 'gasto' && t.currency === 'ARS').reduce((a, t) => a + t.amount, 0)

  // Selección + diálogos
  const [selectMode, setSelectMode] = useState(false)
  const [sel, setSel] = useState<Set<number>>(new Set())
  const toggleSel = (id: number) => setSel((prev) => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id); else next.add(id)
    return next
  })
  const endSelect = () => { setSelectMode(false); setSel(new Set()) }
  const [moveOpen, setMoveOpen] = useState(false)
  const [moveAccountId, setMoveAccountId] = useState<string | undefined>()
  const [catOpen, setCatOpen] = useState(false)
  const [catId, setCatId] = useState<string | undefined>()
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [editTx, setEditTx] = useState<Transaction | null>(null)
  const [detailTx, setDetailTx] = useState<Transaction | null>(null)

  const activeFilterCount = (type ? 1 : 0) + (account_id ? 1 : 0) + (category_id ? 1 : 0)
  const clearFilters = () => { setType(undefined); setAccountId(undefined); setCategoryId(undefined) }
  const now = currentMonth()
  const atCurrentMonth = period.year === now.year && period.month === now.month
  const stepMonth = (delta: number) => setPeriod((p) => {
    const d = new Date(p.year, p.month - 1 + delta, 1)
    return { year: d.getFullYear(), month: d.getMonth() + 1 }
  })
  const nSel = `${sel.size} movimiento${sel.size === 1 ? '' : 's'}`

  return (
    <Page>
      <PageHeader title="Movimientos" back="/finanzas" actions={
        <ActionMenu label="movimientos" actions={[
          { icon: 'ti-checks', label: selectMode ? 'Dejar de seleccionar' : 'Seleccionar varios', onSelect: () => (selectMode ? endSelect() : setSelectMode(true)) },
          { icon: 'ti-download', label: 'Exportar el mes (CSV)', onSelect: () => { location.assign(`/api/export.csv?year=${period.year}&month=${period.month}`) } },
        ]} />
      } />

      <div className="pui-period y-monthnav">
        <IconButton icon="ti-chevron-left" label="Mes anterior" onClick={() => stepMonth(-1)} />
        <strong className="pui-period__label" aria-live="polite">{capitalizeFirst(formatMonthLabel(period.year, period.month))}</strong>
        <IconButton icon="ti-chevron-right" label="Mes siguiente" disabled={atCurrentMonth} onClick={() => stepMonth(1)} />
      </div>

      <div className="pui-stats">
        <StatNumber label="Salidas"><Money value={sumBy('gasto')} /></StatNumber>
        <StatNumber label="Entradas" tone="positive"><Money value={sumBy('ingreso')} /></StatNumber>
      </div>

      <div className="pui-toolbar">
        <SearchField value={q} onChange={setQ} placeholder="Descripción o monto" label="Buscar en los movimientos del mes" />
        <Button icon="ti-adjustments-horizontal" onClick={() => setFiltersOpen(true)}>Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</Button>
      </div>

      {selectMode && (
        <div className="y-selbar">
          <strong>{sel.size === 0 ? 'Elegí movimientos' : `${sel.size} seleccionado${sel.size === 1 ? '' : 's'}`}</strong>
          <div>
            <Button size="sm" disabled={!sel.size} onClick={() => setMoveOpen(true)}>Mover</Button>
            <Button size="sm" disabled={!sel.size} onClick={() => setCatOpen(true)}>Categoría</Button>
            <Button size="sm" variant="danger-soft" disabled={!sel.size} onClick={() => setBulkDeleteOpen(true)}>Borrar</Button>
            <Button size="sm" variant="ghost" onClick={endSelect}>Listo</Button>
          </div>
        </div>
      )}

      {isLoading && <ListSkeleton />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && items.length === 0 && (
        activeFilterCount > 0 || q
          ? <EmptyState icon="ti-search" title="Sin movimientos para este filtro" action={<Button size="sm" onClick={() => { clearFilters(); setQ('') }}>Quitar filtros</Button>} />
          : <EmptyState icon="ti-receipt" title="No hay movimientos este mes">Cargá uno con Agregar o mandáselo al bot.</EmptyState>
      )}

      {groups.map((g) => (
        <Section key={g.day} title={formatDayHeader(g.day)} action={daySubtotal(g.items) > 0 ? <span className="y-muted pui-num"><Money value={daySubtotal(g.items)} /></span> : undefined}>
          <List>
            {g.items.map((t) => (
              <TxRow key={t.id} tx={t} extra={t.acc_name ?? undefined}
                onClick={() => (selectMode ? toggleSel(t.id) : setDetailTx(t))}
                before={selectMode && (
                  <Checkbox.Root className="pui-check y-check" checked={sel.has(t.id)} onCheckedChange={() => toggleSel(t.id)} aria-label={`Seleccionar ${t.description}`} />
                )} />
            ))}
          </List>
        </Section>
      ))}

      {!isLoading && items.length > 0 && (
        <div className="y-more">
          {hasNextPage && <Button loading={isFetchingNextPage} onClick={() => fetchNextPage()}>Cargar más</Button>}
          <span className="y-muted">{`Mostrando ${items.length} de ${total}`}</span>
        </div>
      )}

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtros">
        <div className="pui-stack">
          <FilterGroup label="Tipo">
            <Chip active={!type} onClick={() => setType(undefined)}>Todos</Chip>
            <Chip active={type === 'gasto'} onClick={() => setType('gasto')}>Gastos</Chip>
            <Chip active={type === 'ingreso'} onClick={() => setType('ingreso')}>Ingresos</Chip>
          </FilterGroup>
          <FilterGroup label="Cuenta">
            <Chip active={!account_id} onClick={() => setAccountId(undefined)}>Todas</Chip>
            {(accounts.data ?? []).map((a) => <Chip key={a.id} active={account_id === a.id} onClick={() => setAccountId(account_id === a.id ? undefined : a.id)}>{a.name}</Chip>)}
          </FilterGroup>
          <FilterGroup label="Categoría">
            <Chip active={!category_id} onClick={() => setCategoryId(undefined)}>Todas</Chip>
            {(categories.data ?? []).map((c) => <Chip key={c.id} active={category_id === c.id} onClick={() => setCategoryId(category_id === c.id ? undefined : c.id)}><Icon name={iconForEmoji(c.icon) ?? 'ti-tag'} />{c.name}</Chip>)}
          </FilterGroup>
          <div className="y-actions">
            <Button size="lg" variant="outline" disabled={activeFilterCount === 0} onClick={clearFilters}>Limpiar</Button>
            <Button size="lg" variant="primary" onClick={() => setFiltersOpen(false)}>{`Ver ${total} movimiento${total === 1 ? '' : 's'}`}</Button>
          </div>
        </div>
      </Sheet>

      <Sheet open={moveOpen} onClose={() => setMoveOpen(false)} title="Mover a otra cuenta">
        <div className="pui-form">
          <Field label="Cuenta de destino">
            <Select value={moveAccountId} onValueChange={setMoveAccountId} options={(accounts.data ?? []).map((a) => ({ value: String(a.id), label: a.name }))} placeholder="Elegí una cuenta" ariaLabel="Cuenta de destino" />
          </Field>
          <PrimaryButton disabled={!moveAccountId} onClick={() => { bulkMove.mutate({ ids: [...sel], account_id: Number(moveAccountId) }); endSelect(); setMoveOpen(false) }}>Mover {nSel}</PrimaryButton>
        </div>
      </Sheet>

      <Sheet open={catOpen} onClose={() => setCatOpen(false)} title="Cambiar categoría">
        <div className="pui-form">
          <Field label="Categoría nueva">
            <Select value={catId} onValueChange={setCatId} options={(categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))} placeholder="Elegí una categoría" ariaLabel="Categoría nueva" />
          </Field>
          <PrimaryButton disabled={!catId} onClick={() => { bulkUpdate.mutate({ ids: [...sel], category_id: Number(catId) }); endSelect(); setCatOpen(false) }}>Cambiar {nSel}</PrimaryButton>
        </div>
      </Sheet>

      <ConfirmDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen} title={`¿Borrar ${nSel}?`} description="Los saldos de las cuentas se recalculan. Esto no se puede deshacer."
        onConfirm={() => { bulkDelete.mutate([...sel]); endSelect(); setBulkDeleteOpen(false) }} />
      <EditTxModal key={editTx ? `tx-${editTx.id}` : 'tx-edit'} tx={editTx} open={editTx !== null} onClose={() => setEditTx(null)} />
      <TxDetailSheet tx={detailTx} open={detailTx !== null} onClose={() => setDetailTx(null)} onEdit={setEditTx} onDelete={(t) => remove.mutate(t.id)} />
    </Page>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="pui-field"><span className="pui-field__label">{label}</span><ChipRow label={label}>{children}</ChipRow></div>
}

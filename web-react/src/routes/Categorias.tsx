import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useCategories, useCategoryMutations } from '../hooks/useCategories'
import { useOverview } from '../hooks/useOverview'
import { type Category } from '../lib/types'
import { PALETTE } from '../lib/palette'
import { CATEGORY_ICONS, iconForEmoji } from '../lib/emoji'
import { Money } from '../lib/privacy'
import { Page, PageHeader } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { IconTile } from '../components/ui/Avatar'
import Icon from '../components/ui/Icon'
import Button from '../components/ui/Button'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import { CategoriasSkeleton } from '../components/ui/skeletons'

function CategoryForm({ initial, monthSpend, onSubmit, onDelete }: {
  initial?: Category; monthSpend: number; onSubmit: (data: { name: string; color?: string; icon?: string }) => void; onDelete?: () => void
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<{ name: string }>({ defaultValues: { name: initial?.name ?? '' } })
  const [color, setColor] = useState<string>(initial?.color ?? PALETTE[0])
  const [icon, setIcon] = useState<string>(initial?.icon ?? '')

  // El que ya tenía va primero si no está entre los de siempre: guardar sin tocarlo no lo cambia.
  const saved = initial?.icon
  const savedIcon = iconForEmoji(saved)
  const options = saved && savedIcon && !CATEGORY_ICONS.some((o) => iconForEmoji(o.emoji) === savedIcon) ? [{ emoji: saved, label: 'El de ahora' }, ...CATEGORY_ICONS] : CATEGORY_ICONS

  return (
    <form onSubmit={handleSubmit((d) => onSubmit({ name: d.name.trim(), color, icon: icon || undefined }))} className="pui-form" noValidate>
      <div className="pui-form">
        <IconTile size="lg" emoji={icon} icon="ti-tag" color={color} />
        <Field label="Nombre" error={errors.name?.message}><TextInput {...register('name', { validate: (v) => !!v.trim() || 'Ponele un nombre' })} placeholder="Supermercado" /></Field>
      </div>
      <div className="pui-field">
        <span className="pui-field__label">Color</span>
        <div className="y-swatches" role="group" aria-label="Color">
          {PALETTE.map((c, i) => (
            <button key={c} type="button" aria-label={`Color ${i + 1}`} aria-pressed={color === c} style={{ background: c }} onClick={() => setColor(c)}>{color === c && <Icon name="ti-check" />}</button>
          ))}
        </div>
      </div>
      <div className="pui-field">
        <span className="pui-field__label">Ícono <span className="pui-field__opt">Opcional</span></span>
        <div className="y-iconpick" role="group" aria-label="Ícono">
          {options.map(({ emoji, label }) => {
            const name = iconForEmoji(emoji) ?? 'ti-tag'
            const on = iconForEmoji(icon) === name
            return <button key={emoji} type="button" aria-label={label} title={label} aria-pressed={on} onClick={() => setIcon(on ? '' : emoji)}><Icon name={name} /></button>
          })}
        </div>
      </div>
      {initial && <p className="y-footnote">{monthSpend > 0 ? <>Este mes gastaste <Money value={monthSpend} /> en esta categoría.</> : 'Sin gastos este mes en esta categoría.'}</p>}
      <div className="y-actions">
        {onDelete && <Button size="lg" variant="danger-soft" onClick={onDelete}>Borrar</Button>}
        <Button size="lg" variant="primary" type="submit">Guardar</Button>
      </div>
    </form>
  )
}

export default function Categorias() {
  const { data, isLoading, isError, refetch } = useCategories()
  const { data: overview } = useOverview()
  const { create, update, remove } = useCategoryMutations()
  const [mode, setMode] = useState<'new' | Category | null>(null)
  const [deleteCat, setDeleteCat] = useState<Category | null>(null)

  // Gasto del mes por categoría (por nombre) desde el overview.
  const spendByName = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of overview?.por_categoria ?? []) m.set(c.cat, (m.get(c.cat) ?? 0) + c.total)
    return m
  }, [overview])
  const spendOf = (c: Category) => spendByName.get(c.name) ?? 0

  if (isLoading) return <CategoriasSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const cats = [...(data ?? [])].sort((a, b) => spendOf(b) - spendOf(a) || a.name.localeCompare(b.name, 'es'))
  const conGasto = cats.filter((c) => spendOf(c) > 0).length
  const editing = mode && mode !== 'new' ? mode : undefined

  return (
    <Page>
      <PageHeader title="Categorías" back="/finanzas" subtitle={cats.length > 0 && `${cats.length} en total, ${conGasto} con gastos este mes`}
        actions={<Button icon="ti-plus" onClick={() => setMode('new')}>Nueva</Button>} />
      {cats.length === 0
        ? <EmptyState icon="ti-tags" title="Todavía no hay categorías">Creá una para saber en qué se va la plata.</EmptyState>
        : (
          <List>
            {cats.map((c) => (
              <Row key={c.id} onClick={() => setMode(c)} leading={<IconTile emoji={c.icon} icon="ti-tag" color={c.color} />} title={c.name}
                value={<span className={spendOf(c) > 0 ? undefined : 'is-muted'}><Money value={spendOf(c)} /></span>} chevron />
            ))}
          </List>
        )}

      <Sheet open={mode !== null} onClose={() => setMode(null)} title={editing ? 'Editar categoría' : 'Nueva categoría'}>
        {mode !== null && (
          <CategoryForm key={editing ? `cat-${editing.id}` : 'cat-new'} initial={editing} monthSpend={editing ? spendOf(editing) : 0}
            onSubmit={(d) => { if (editing) update.mutate({ id: editing.id, ...d }); else create.mutate(d); setMode(null) }}
            onDelete={editing ? () => { setDeleteCat(editing); setMode(null) } : undefined} />
        )}
      </Sheet>
      <ConfirmDialog open={deleteCat !== null} onOpenChange={(o) => { if (!o) setDeleteCat(null) }}
        title={`¿Borrar ${deleteCat?.name ?? 'esta categoría'}?`} description="Sus movimientos no se borran: quedan sin categoría."
        onConfirm={() => { if (deleteCat) remove.mutate(deleteCat.id); setDeleteCat(null) }} />
    </Page>
  )
}

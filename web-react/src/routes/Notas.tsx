import { useState } from 'react'
import { useNotas, useNotasMutations } from '../hooks/useNotas'
import { useMe } from '../hooks/useMe'
import { useHouseholdMembers } from '../hooks/useShare'
import { type Nota } from '../lib/types'
import { matches } from '../lib/search'
import { Page, PageHeader } from '../components/ui/Page'
import { Avatar } from '../components/ui/Avatar'
import { Chip, ChipRow } from '../components/ui/Chip'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import SearchField from '../components/ui/SearchField'
import ActionMenu from '../components/ui/ActionMenu'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import ShareSheet from '../components/ui/ShareSheet'
import ShareBadge from '../components/ui/ShareBadge'
import NotaForm, { type NotaPayload } from '../components/NotaForm'
import { MovimientosSkeleton } from '../components/ui/skeletons'

export default function Notas() {
  const { data, isLoading, isError, refetch } = useNotas()
  const { create, update, remove } = useNotasMutations()
  const { data: me } = useMe()
  const { data: members } = useHouseholdMembers()
  const [q, setQ] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [form, setForm] = useState<'new' | Nota | null>(null)
  const [deleteItem, setDeleteItem] = useState<Nota | null>(null)
  const [shareItem, setShareItem] = useState<Nota | null>(null)

  if (isLoading) return <MovimientosSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const notas = data ?? []
  const allTags = [...new Set(notas.flatMap((n) => n.tags))].sort((a, b) => a.localeCompare(b, 'es'))
  const activeTag = tag && allTags.includes(tag) ? tag : null
  const visibles = notas.filter((n) => (!activeTag || n.tags.includes(activeTag)) && (!q.trim() || matches(q, n.text, n.description, ...n.tags)))
  const editing = form && form !== 'new' ? form : undefined

  const save = (b: NotaPayload) => {
    if (editing) update.mutate({ id: editing.id, ...b }); else create.mutate(b)
    setForm(null)
  }

  return (
    <Page wide>
      <PageHeader title="Notas" actions={notas.length > 0 && <Button icon="ti-plus" onClick={() => setForm('new')}>Nueva</Button>} />

      {notas.length === 0
        ? (
          <EmptyState icon="ti-note" title="Sin notas todavía" action={<Button variant="primary" onClick={() => setForm('new')}>Escribir una nota</Button>}>
            Claves, ideas, medidas del ropero. Lo que quieras tener a mano.
          </EmptyState>
        )
        : (
          <div className="y-filters">
            <SearchField value={q} onChange={setQ} placeholder="Buscar en tus notas" label="Buscar en tus notas" />
            {allTags.length > 0 && (
              <ChipRow label="Filtrar por etiqueta" scroll>
                <Chip active={!activeTag} onClick={() => setTag(null)}>Todas</Chip>
                {allTags.map((t) => <Chip key={t} active={activeTag === t} onClick={() => setTag(activeTag === t ? null : t)}>{t}</Chip>)}
              </ChipRow>
            )}
          </div>
        )}

      {notas.length > 0 && visibles.length === 0 && (
        <EmptyState icon="ti-search" title="No encontramos notas así" action={<Button onClick={() => { setQ(''); setTag(null) }}>Ver todas</Button>} />
      )}

      <ul className="y-notes">
        {visibles.map((n) => {
          const isOwner = me?.id === n.user_id
          const owner = members?.find((m) => m.id === n.user_id)
          return (
            <li key={n.id} className="pui-card y-note">
              <div className="y-note__head">
                <h2 className="pui-title pui-title--xs"><button type="button" className="y-stretched" onClick={() => setForm(n)}>{n.text}</button></h2>
                <ActionMenu label={n.text} actions={[
                  { icon: 'ti-edit', label: 'Editar', onSelect: () => setForm(n) },
                  isOwner && { icon: 'ti-users', label: 'Compartir', onSelect: () => setShareItem(n) },
                  isOwner && { icon: 'ti-trash', label: 'Borrar', danger: true, onSelect: () => setDeleteItem(n) },
                ]} />
              </div>
              {n.description && <p className="y-note__text">{n.description}</p>}
              {(n.tags.length > 0 || !!n.shared || !!n.share_count || !isOwner) && (
                <div className="y-badges">
                  {n.tags.map((t) => <Badge key={t}>{t}</Badge>)}
                  {isOwner ? <ShareBadge shared={n.shared} count={n.share_count} /> : owner && <Avatar name={owner.name} color={owner.color} size="xs" />}
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Sheet open={form !== null} onClose={() => setForm(null)} title={editing ? 'Editar nota' : 'Nueva nota'}>
        {form !== null && <NotaForm key={editing?.id ?? 'new'} initial={editing} onSubmit={save} />}
      </Sheet>
      <ShareSheet open={shareItem !== null} onClose={() => setShareItem(null)} entity="notas" id={shareItem?.id ?? null} />
      <ConfirmDialog open={deleteItem !== null} onOpenChange={(o) => { if (!o) setDeleteItem(null) }} title="¿Borrar la nota?" description={deleteItem ? `“${deleteItem.text}”` : ''}
        onConfirm={() => { if (deleteItem) remove.mutate(deleteItem.id); setDeleteItem(null) }} />
    </Page>
  )
}

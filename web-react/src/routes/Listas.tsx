import { useState } from 'react'
import { useListas, useListaTemplates, useListasMutations } from '../hooks/useListas'
import { type Lista } from '../lib/types'
import { Page, PageHeader } from '../components/ui/Page'
import { List, Row } from '../components/ui/List'
import { IconTile } from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import IconButton from '../components/ui/IconButton'
import Check from '../components/ui/Check'
import ActionMenu from '../components/ui/ActionMenu'
import Sheet from '../components/ui/Sheet'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState, { ErrorState } from '../components/ui/EmptyState'
import ShareSheet from '../components/ui/ShareSheet'
import ShareBadge from '../components/ui/ShareBadge'
import Field from '../components/form/Field'
import TextInput from '../components/form/TextInput'
import PrimaryButton from '../components/form/PrimaryButton'
import { MovimientosSkeleton } from '../components/ui/skeletons'

function NuevaListaForm({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  return (
    <form className="pui-form" noValidate onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSubmit(name.trim()); else setError('Ponele un nombre') }}>
      <Field label="Nombre" error={error}><TextInput value={name} placeholder="Súper" onChange={(e) => { setName(e.target.value); setError('') }} /></Field>
      <PrimaryButton type="submit">Crear lista</PrimaryButton>
    </form>
  )
}

function InlineAdd({ listName, onAdd }: { listName: string; onAdd: (text: string) => void }) {
  const [text, setText] = useState('')
  return (
    <form className="pui-group y-inlineadd" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onAdd(text.trim()); setText('') } }}>
      <input className="pui-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Agregar algo" aria-label={`Agregar a ${listName}`} enterKeyHint="done" />
      <IconButton type="submit" icon="ti-plus" label="Agregar" disabled={!text.trim()} className="pui-iconbtn--sm" />
    </form>
  )
}

function ListaCard({ lista, m, onDelete, onShare }: { lista: Lista; m: ReturnType<typeof useListasMutations>; onDelete: () => void; onShare: () => void }) {
  const isOwner = lista.is_owner !== 0
  // Lo que falta arriba, lo tildado abajo.
  const items = [...lista.items].sort((a, b) => a.done - b.done)
  const doneCount = lista.items.filter((i) => i.done === 1).length
  return (
    <section className="pui-card y-lista" aria-label={lista.name}>
      <div className="y-note__head">
        {lista.icon && <IconTile emoji={lista.icon} icon="ti-list" />}
        <div className="y-lista__title">
          <h2 className="pui-title pui-title--sm">{lista.name}</h2>
          <div className="pui-row__sub">
            {lista.total === 0 ? 'Vacía' : lista.pend === 0 ? 'Todo listo' : `Falta${lista.pend === 1 ? '' : 'n'} ${lista.pend} de ${lista.total}`}
            {isOwner && <ShareBadge shared={lista.shared} count={lista.share_count} />}
          </div>
        </div>
        <ActionMenu label={lista.name} actions={[
          lista.pend > 0 && { icon: 'ti-checks', label: 'Tildar todo', onSelect: () => m.buyAll.mutate(lista.id) },
          doneCount > 0 && { icon: 'ti-eraser', label: 'Sacar lo tildado', onSelect: () => m.clearDone.mutate(lista.id) },
          isOwner && { icon: 'ti-users', label: 'Compartir', onSelect: onShare },
          isOwner && { icon: 'ti-trash', label: 'Borrar lista', danger: true, onSelect: onDelete },
        ]} />
      </div>
      <InlineAdd listName={lista.name} onAdd={(text) => m.addItem.mutate({ listaId: lista.id, text })} />
      {items.length > 0 && (
        <ul className="pui-list y-items">
          {items.map((it) => (
            <li key={it.id} className={`y-item${it.done === 1 ? ' is-done' : ''}`}>
              <Check checked={it.done === 1} label={it.done === 1 ? `Destildar ${it.text}` : `Tildar ${it.text}`} onToggle={() => m.toggleItem.mutate(it.id)} />
              <span className="y-item__text">{it.text}</span>
              {it.qty != null && <span className="pui-num pui-subtle">{it.qty.toLocaleString('es-AR')}{it.unit ? ` ${it.unit}` : ''}</span>}
              <IconButton icon="ti-x" label={`Sacar ${it.text}`} className="pui-iconbtn--sm" onClick={() => m.deleteItem.mutate(it.id)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Listas() {
  const { data, isLoading, isError, refetch } = useListas()
  const templates = useListaTemplates()
  const m = useListasMutations()
  const [newOpen, setNewOpen] = useState(false)
  const [templateOpen, setTemplateOpen] = useState(false)
  const [deleteLista, setDeleteLista] = useState<Lista | null>(null)
  const [shareLista, setShareLista] = useState<Lista | null>(null)

  if (isLoading) return <MovimientosSkeleton />
  if (isError) return <ErrorState onRetry={() => refetch()} />
  const listas = data ?? []
  const plantillas = templates.data ?? []
  const pend = listas.reduce((n, l) => n + l.pend, 0)

  return (
    <Page wide>
      <PageHeader title="Listas" subtitle={listas.length > 0 && (pend === 0 ? 'Todo tildado' : `${pend} cosa${pend === 1 ? '' : 's'} por tildar`)}
        actions={<>
          {plantillas.length > 0 && <Button variant="ghost" onClick={() => setTemplateOpen(true)}>Plantillas</Button>}
          {listas.length > 0 && <Button icon="ti-plus" onClick={() => setNewOpen(true)}>Nueva</Button>}
        </>} />

      {listas.length === 0 && (
        <EmptyState icon="ti-shopping-cart" title="Sin listas todavía" action={<Button variant="primary" onClick={() => setNewOpen(true)}>Crear lista</Button>}>
          El súper, la farmacia, el viaje. Compartila y la completan entre todos.
        </EmptyState>
      )}

      <div className="y-listas">
        {listas.map((l) => <ListaCard key={l.id} lista={l} m={m} onDelete={() => setDeleteLista(l)} onShare={() => setShareLista(l)} />)}
      </div>

      <ShareSheet open={shareLista !== null} onClose={() => setShareLista(null)} entity="lists" id={shareLista?.id ?? null} />
      <Sheet open={newOpen} onClose={() => setNewOpen(false)} title="Nueva lista">
        {newOpen && <NuevaListaForm onSubmit={(name) => { m.createLista.mutate(name); setNewOpen(false) }} />}
      </Sheet>
      <Sheet open={templateOpen} onClose={() => setTemplateOpen(false)} title="Plantillas">
        <p className="pui-text pui-muted">Sumás varias cosas de una vez. No borra lo que ya tenés.</p>
        <List>
          {plantillas.map((t) => (
            <Row key={t.id} leading={<IconTile emoji={t.icon} icon="ti-list" />} title={t.name} sub={`${t.total} cosa${t.total === 1 ? '' : 's'}`}
              trailing={<Button size="sm" onClick={() => { m.useTemplate.mutate({ name: t.name }); setTemplateOpen(false) }}>Sumar</Button>} />
          ))}
        </List>
      </Sheet>
      <ConfirmDialog open={deleteLista !== null} onOpenChange={(o) => { if (!o) setDeleteLista(null) }}
        title={`¿Borrar ${deleteLista?.name ?? 'la lista'}?`} description="Se borra con todo lo que tiene adentro."
        onConfirm={() => { if (deleteLista) m.deleteLista.mutate(deleteLista.id); setDeleteLista(null) }} />
    </Page>
  )
}

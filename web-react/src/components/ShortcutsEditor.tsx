import { useState } from 'react'
import Sheet from './ui/Sheet'
import Switch from './ui/Switch'
import PrimaryButton from './form/PrimaryButton'
import { Section } from './ui/Page'
import { IconTile } from './ui/Avatar'
import { List, Row } from './ui/List'
import { SHORTCUT_CATALOG, MAX_SHORTCUTS, shortcutById, type ShortcutDef } from '../lib/shortcuts'

// Qué atajos se ven en Hoy, y en qué orden (el de elección).
export default function ShortcutsEditor({ open, onClose, ids, onSave }: { open: boolean; onClose: () => void; ids: string[]; onSave: (ids: string[]) => void }) {
  return <Sheet open={open} onClose={onClose} title="Tus atajos">{open && <EditorBody ids={ids} onSave={(n) => { onSave(n); onClose() }} />}</Sheet>
}

function EditorBody({ ids, onSave }: { ids: string[]; onSave: (ids: string[]) => void }) {
  const [sel, setSel] = useState(ids)
  const full = sel.length >= MAX_SHORTCUTS
  const chosen = sel.map(shortcutById).filter((s): s is ShortcutDef => !!s)
  const rest = SHORTCUT_CATALOG.filter((s) => !sel.includes(s.id))
  const row = (s: ShortcutDef, on: boolean) => (
    <Row key={s.id} leading={<IconTile icon={s.icon} />} title={s.label} sub={s.sub}
      trailing={<Switch checked={on} disabled={!on && full} label={s.label} onChange={() => setSel((c) => (on ? c.filter((x) => x !== s.id) : [...c, s.id]))} />} />
  )
  return (
    <div className="pui-stack">
      <Section title={`Elegidos, ${sel.length} de ${MAX_SHORTCUTS}`}>
        {chosen.length > 0 ? <List>{chosen.map((s) => row(s, true))}</List> : <p className="y-muted">Prendé al menos uno.</p>}
      </Section>
      {rest.length > 0 && <Section title="Para sumar">{full && <p className="y-muted">Llegaste al máximo. Apagá uno para poner otro.</p>}<List>{rest.map((s) => row(s, false))}</List></Section>}
      <PrimaryButton onClick={() => onSave(sel)} disabled={sel.length === 0}>Guardar atajos</PrimaryButton>
    </div>
  )
}

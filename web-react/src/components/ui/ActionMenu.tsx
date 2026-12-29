import * as Menu from '@radix-ui/react-dropdown-menu'
import Icon from './Icon'
import IconButton from './IconButton'

export interface Action { label: string; icon: string; onSelect: () => void; danger?: boolean }

// Menú "⋯" con las acciones secundarias de una fila o tarjeta.
export default function ActionMenu({ label, actions }: { label: string; actions: (Action | false | undefined)[] }) {
  const items = actions.filter(Boolean) as Action[]
  if (items.length === 0) return null
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild><IconButton icon="ti-dots" label={`Opciones de ${label}`} /></Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="pui-menu" align="end" sideOffset={4} collisionPadding={12}>
          {items.map((a) => (
            <Menu.Item key={a.label} className={`pui-option${a.danger ? ' pui-option--danger' : ''}`} onSelect={a.onSelect}>
              <Icon name={a.icon} />{a.label}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

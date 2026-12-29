import { useMe, useSetScope } from '../../hooks/useMe'
import Select from '../ui/Select'

// De quién son los datos que se ven. Con una sola persona en el hogar no hay nada que elegir.
export default function ScopeToggle() {
  const { data: me } = useMe()
  const setScope = useSetScope()
  if (!me || me.others.length === 0) return null
  const options = [
    { value: 'mine', label: 'Mío' },
    ...me.others.map((o) => ({ value: o.scope_value, label: o.name })),
    { value: 'both', label: me.others.length > 1 ? 'Todos' : 'Ambos' },
  ]
  return <Select variant="pill" value={me.scope} onValueChange={(v) => setScope.mutate(v)} options={options} ariaLabel="Ver datos de" />
}

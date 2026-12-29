import Icon from './Icon'
import IconButton from './IconButton'

export default function SearchField({ value, onChange, placeholder, label, autoFocus }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; autoFocus?: boolean }) {
  return (
    <div className="pui-search">
      <Icon name="ti-search" />
      <input type="search" className="pui-input" aria-label={label} placeholder={placeholder} value={value} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} />
      {value && <span className="pui-search__end"><IconButton icon="ti-x" label="Limpiar búsqueda" className="pui-iconbtn--sm" onClick={() => onChange('')} /></span>}
    </div>
  )
}

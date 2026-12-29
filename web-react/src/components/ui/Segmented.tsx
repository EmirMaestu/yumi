import Icon from './Icon'

export default function Segmented<T extends string | number>({ value, onChange, options, label }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: string }[]; label: string
}) {
  return (
    <div className="pui-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="pui-seg__item" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.icon && <Icon name={o.icon} />}{o.label}
        </button>
      ))}
    </div>
  )
}

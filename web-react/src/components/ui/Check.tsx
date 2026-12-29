// Tilde redondo de tareas, ítems y hábitos.
export default function Check({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return <button type="button" role="checkbox" aria-checked={checked} aria-label={label} className="pui-check pui-check--round y-check" onClick={onToggle} />
}

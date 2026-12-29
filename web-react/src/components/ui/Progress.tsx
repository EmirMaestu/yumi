import { type CSSProperties } from 'react'

const TONE = { accent: '', ink: '', warn: ' pui-progress--warn', danger: ' pui-progress--over' }

export default function Progress({ value, tone = 'accent', label }: { value: number; tone?: keyof typeof TONE; label: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <span className={`pui-progress y-progress${TONE[tone]}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}
      style={{ '--p': `${pct}%` } as CSSProperties}>{pct > 0 && <i />}</span>
  )
}

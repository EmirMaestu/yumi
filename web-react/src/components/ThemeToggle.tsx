import { useState } from 'react'
import { getThemePref, setThemePref, type ThemePref } from '../lib/theme'
import { IconTile } from './ui/Avatar'
import { Row } from './ui/List'
import Segmented from './ui/Segmented'

const OPTS: { value: ThemePref; label: string; icon: string }[] = [
  { value: 'system', label: 'Auto', icon: 'ti-device-mobile' },
  { value: 'light', label: 'Claro', icon: 'ti-sun' },
  { value: 'dark', label: 'Oscuro', icon: 'ti-moon' },
]

export default function ThemeToggle() {
  const [pref, setPref] = useState<ThemePref>(getThemePref)
  return (
    <Row leading={<IconTile icon="ti-palette" />} title="Tema" sub={pref === 'system' ? 'Sigue al dispositivo' : undefined}>
      <Segmented label="Tema" value={pref} onChange={(p) => { setThemePref(p); setPref(p) }} options={OPTS} />
    </Row>
  )
}

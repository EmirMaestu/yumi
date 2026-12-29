import { useNavigate } from 'react-router-dom'
import IconButton from './IconButton'

// Vuelve a la pantalla anterior; si se entró directo por un link, a `fallback`.
export default function BackButton({ fallback = '/' }: { fallback?: string }) {
  const navigate = useNavigate()
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  return <IconButton icon="ti-arrow-left" label="Volver" tone="soft" className="y-back" onClick={() => { if (idx > 0) navigate(-1); else navigate(fallback) }} />
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { notifyErr } from './notify'

/** Copia al portapapeles y avisa por un momento cuál se copió. */
export function useCopy(): [copied: string | null, copy: (text: string) => Promise<void>] {
  const [copied, setCopied] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(null), 1800)
    } catch {
      notifyErr(new Error('No pudimos copiarlo. Mantené apretado el enlace para copiarlo a mano.'))
    }
  }, [])
  return [copied, copy]
}

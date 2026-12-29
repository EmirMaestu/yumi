import Button from './Button'
import { useCopy } from '../../lib/useCopy'

export default function CopyField({ text }: { text: string }) {
  const [copied, copy] = useCopy()
  return (
    <div className="pui-copy">
      <span className="pui-copy__text">{text}</span>
      <Button size="sm" icon={copied ? 'ti-check' : 'ti-copy'} onClick={() => copy(text)}>{copied ? 'Copiado' : 'Copiar'}</Button>
    </div>
  )
}

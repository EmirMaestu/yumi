import { type ButtonHTMLAttributes, forwardRef } from 'react'
import Icon from './Icon'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { icon: string; label: string; tone?: 'plain' | 'soft' }

const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton({ icon, label, tone = 'plain', className, ...rest }, ref) {
  return (
    <button ref={ref} type="button" aria-label={label} title={label} {...rest} className={`pui-iconbtn${tone === 'soft' ? ' pui-iconbtn--neutral' : ''}${className ? ` ${className}` : ''}`}>
      <Icon name={icon} />
    </button>
  )
})
export default IconButton

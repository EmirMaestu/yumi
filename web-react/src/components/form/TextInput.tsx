import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useFieldProps } from '../ui/fieldContext'

const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { big?: boolean }>(
  function TextInput({ big, className, ...props }, ref) {
    const field = useFieldProps()
    return <input ref={ref} {...field} {...props} className={`pui-input${big ? ' pui-input--lg pui-input--num y-input--big' : ''}${className ? ` ${className}` : ''}`} />
  },
)
export default TextInput

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea(props, ref) {
    const field = useFieldProps()
    return <textarea ref={ref} rows={4} {...field} {...props} className="pui-input" />
  },
)

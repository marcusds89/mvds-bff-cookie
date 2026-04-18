import { clsx } from 'clsx'
import type { LabelHTMLAttributes } from 'react'

type LabelSize = 'sm' | 'md'

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
  size?: LabelSize
  visuallyHidden?: boolean
}

const sizeClasses: Record<LabelSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
}

export function Label({
  children,
  required = false,
  size = 'md',
  visuallyHidden = false,
  className,
  ...props
}: LabelProps) {
  return (
    <label
      className={clsx(
        'block font-medium text-[var(--color-text-primary)]',
        sizeClasses[size],
        visuallyHidden && 'sr-only',
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="ml-1 text-[var(--color-state-danger)]" aria-label="obrigatorio">
          *
        </span>
      )}
    </label>
  )
}

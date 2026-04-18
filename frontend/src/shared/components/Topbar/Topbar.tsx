import type { ElementType, ReactNode, HTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface TopbarProps extends HTMLAttributes<HTMLElement> {
  left?: ReactNode
  center?: ReactNode
  right?: ReactNode
  sticky?: boolean
  as?: ElementType
}

export function Topbar({
  left,
  center,
  right,
  sticky = true,
  as: Component = 'header',
  className,
  ...props
}: TopbarProps) {
  return (
    <Component
      className={clsx(
        'flex h-16 items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-raised)] px-6',
        sticky && 'sticky top-0 z-[var(--z-index-sticky,20)]',
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-3">{left}</div>
      {center && <div className="flex items-center">{center}</div>}
      <div className="flex items-center gap-4">{right}</div>
    </Component>
  )
}

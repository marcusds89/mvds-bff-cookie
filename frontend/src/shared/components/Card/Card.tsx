import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'
import { cardVariants } from './Card.variants'

type CardPadding = 'none' | 'sm' | 'md' | 'lg'

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  padding?: CardPadding
  elevated?: boolean
  bordered?: boolean
  as?: ElementType
}

export function Card({
  children,
  padding = 'md',
  elevated = false,
  bordered = true,
  as: Component = 'section',
  className,
  ...props
}: CardProps) {
  return (
    <Component
      className={clsx(cardVariants({ elevated, bordered, padding }), className)}
      {...props}
    >
      {children}
    </Component>
  )
}

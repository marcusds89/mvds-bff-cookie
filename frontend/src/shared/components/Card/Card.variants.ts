import { tv } from 'tailwind-variants'

export const cardVariants = tv({
  base: 'rounded-[var(--radius-lg)]',
  variants: {
    elevated: {
      true: 'bg-[var(--color-surface-raised)]',
      false: 'bg-[var(--color-surface-base)]',
    },
    bordered: {
      true: 'border border-[var(--color-border-subtle)]',
    },
    padding: {
      none: 'p-0',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    },
  },
  defaultVariants: {
    elevated: false,
    bordered: true,
    padding: 'md',
  },
})

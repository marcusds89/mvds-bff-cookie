import { tv } from 'tailwind-variants'

export const inputVariants = tv({
  base: [
    'w-full rounded-[var(--radius-md)] border bg-[var(--color-surface-base)] text-[var(--color-text-primary)]',
    'placeholder:text-[var(--color-text-muted)]',
    'transition-[border-color,box-shadow]',
    'focus-visible:outline-none focus-visible:border-[var(--color-accent-primary)] focus-visible:shadow-[var(--shadow-focus)]',
    'hover:border-[var(--color-border-strong)]/60',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--color-surface-sunken)]',
    'read-only:cursor-default',
  ],
  variants: {
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-base',
      lg: 'h-12 px-5 text-base',
    },
    error: {
      true: [
        'border-[var(--color-state-danger)]',
        'focus-visible:border-[var(--color-state-danger)] focus-visible:shadow-[var(--shadow-focus-danger)]',
      ],
      false: 'border-[var(--color-border-default)]',
    },
  },
  defaultVariants: {
    size: 'md',
    error: false,
  },
})

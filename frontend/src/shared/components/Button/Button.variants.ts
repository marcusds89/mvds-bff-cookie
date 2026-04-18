import { tv } from 'tailwind-variants'

export const buttonVariants = tv({
  base: [
    'inline-flex items-center justify-center gap-1 font-medium',
    'rounded-[var(--radius-md)] transition-colors',
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--color-focus-ring)]/55 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-focus-ring-offset)]',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    'cursor-pointer',
  ],
  variants: {
    variant: {
      primary: [
        'bg-[var(--color-accent-primary)] text-[var(--color-text-on-primary)]',
        'hover:bg-[var(--color-accent-primary-hover)]',
        'active:bg-[var(--color-accent-primary-active)]',
      ],
      secondary: [
        'bg-[var(--color-surface-raised)] text-[var(--color-text-primary)]',
        'border border-[var(--color-border-default)]',
        'hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-overlay)]',
      ],
      ghost: [
        'bg-transparent text-[var(--color-text-primary)]',
        'hover:bg-[var(--color-surface-raised)]',
      ],
      destructive: [
        'bg-[var(--color-state-danger)] text-[var(--color-text-on-danger)] font-semibold',
        'hover:brightness-90',
        'active:brightness-85',
      ],
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-5 text-base',
    },
    fullWidth: {
      true: 'w-full',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
    fullWidth: false,
  },
})

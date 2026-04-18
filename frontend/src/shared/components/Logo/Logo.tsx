import { clsx } from 'clsx'

type LogoSize = 'sm' | 'md' | 'lg' | 'xl'
type LogoVariant = 'full' | 'mark' | 'wordmark'

interface LogoProps {
  size?: LogoSize
  variant?: LogoVariant
  title?: string
  decorative?: boolean
  className?: string
}

const sizeMap: Record<LogoSize, number> = {
  sm: 20,
  md: 28,
  lg: 48,
  xl: 72,
}

function MarkSvg({ height, title, decorative }: { height: number; title: string; decorative: boolean }) {
  return (
    <svg
      viewBox="0 0 32 32"
      height={height}
      width={height}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      className="shrink-0"
    >
      {!decorative && <title>{title}</title>}
      <path
        d="M4 28V4l12 8L28 4v24l-12-8L4 28z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle
        cx="16"
        cy="16"
        r="5"
        fill="var(--color-accent-primary-soft, #60A5FA)"
      />
    </svg>
  )
}

function WordmarkSvg({ height }: { height: number }) {
  const fontSize = height * 0.6
  return (
    <span
      className="font-semibold leading-none text-current whitespace-nowrap"
      style={{ fontSize: `${fontSize}px`, fontFamily: 'var(--font-family-sans)' }}
      aria-hidden="true"
    >
      MVDS Cookie
    </span>
  )
}

export function Logo({
  size = 'md',
  variant = 'full',
  title = 'MVDS Cookie',
  decorative = false,
  className,
}: LogoProps) {
  const h = sizeMap[size]

  return (
    <span className={clsx('inline-flex items-center gap-2', className)}>
      {(variant === 'full' || variant === 'mark') && (
        <MarkSvg height={h} title={title} decorative={decorative || variant === 'full'} />
      )}
      {(variant === 'full' || variant === 'wordmark') && <WordmarkSvg height={h} />}
      {variant === 'full' && !decorative && (
        <span className="sr-only">{title}</span>
      )}
    </span>
  )
}

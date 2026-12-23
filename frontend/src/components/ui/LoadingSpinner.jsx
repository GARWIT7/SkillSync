import { LoaderCircle } from 'lucide-react'

const sizes = {
  sm: 20,
  md: 32,
  lg: 44,
  xl: 56,
}

const variants = {
  primary: 'text-brand',
  neutral: 'text-foreground-muted',
  ai: 'text-ai',
  resume: 'text-resume',
  skill: 'text-skill',
  application: 'text-application',
  interview: 'text-interview',
}

export default function LoadingSpinner({
  size = 'md',
  variant = 'primary',
  message = 'Loading...',
  description,
  fullPage = false,
  className = '',
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`
        flex flex-col items-center justify-center
        gap-3 text-center
        ${fullPage ? 'min-h-[60vh] p-6' : 'py-8 px-4'}
        ${className}
      `}
    >
      <LoaderCircle
        size={sizes[size] || sizes.md}
        strokeWidth={2}
        aria-hidden="true"
        className={`
          animate-spin
          motion-reduce:animate-none
          ${variants[variant] || variants.primary}
        `}
      />

      <p className="text-sm font-semibold text-foreground">
        {message || 'Loading...'}
      </p>

      {description && (
        <p className="
          max-w-sm text-sm
          text-foreground-muted
          leading-relaxed
        ">
          {description}
        </p>
      )}
    </div>
  )
}
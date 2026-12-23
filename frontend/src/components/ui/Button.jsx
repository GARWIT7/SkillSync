import { LoaderCircle } from 'lucide-react'

const variants = {
  primary:
    'bg-brand text-brand-foreground hover:bg-brand-hover',

  secondary:
    'bg-carbon-elevated text-foreground border border-carbon-border hover:bg-carbon-border',

  outline:
    'border border-brand text-brand hover:bg-brand-soft',

  ghost:
    'text-foreground-muted hover:bg-carbon-elevated hover:text-foreground',

  danger:
    'bg-danger-soft text-danger hover:bg-danger hover:text-carbon',
}

const sizes = {
  sm: 'px-3 py-2 text-xs min-h-8',
  md: 'px-4 py-2.5 text-sm min-h-10',
  lg: 'px-6 py-3 text-base min-h-12',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  loadingText = 'Processing...',
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <button
      {...props}
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-control font-semibold
        transition-colors duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-brand
        disabled:opacity-50
        disabled:cursor-not-allowed
        disabled:pointer-events-none
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
    >
      {loading ? (
        <>
          <LoaderCircle
            size={18}
            className="animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  )
}
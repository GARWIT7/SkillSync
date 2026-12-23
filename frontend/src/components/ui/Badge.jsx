const variants = {
  neutral:
    'bg-carbon-elevated text-foreground-muted',

  primary:
    'bg-brand-soft text-brand',

  info:
    'bg-application-soft text-info',

  success:
    'bg-success-soft text-success',

  warning:
    'bg-interview-soft text-warning',

  danger:
    'bg-danger-soft text-danger',

  ai:
    'bg-ai-soft text-ai',

  resume:
    'bg-resume-soft text-resume',

  skill:
    'bg-skill-soft text-skill',

  learning:
    'bg-learning-soft text-learning',
}

const sizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-xs',
  lg: 'px-3.5 py-1.5 text-sm',
}

const statusConfig = {
  APPLIED: {
    label: 'Applied',
    variant: 'info',
  },
  INTERVIEW: {
    label: 'Interview',
    variant: 'warning',
  },
  SELECTED: {
    label: 'Selected',
    variant: 'success',
  },
  REJECTED: {
    label: 'Rejected',
    variant: 'danger',
  },
}

const proficiencyConfig = {
  BEGINNER: {
    label: 'Beginner',
    variant: 'info',
  },
  INTERMEDIATE: {
    label: 'Intermediate',
    variant: 'warning',
  },
  ADVANCED: {
    label: 'Advanced',
    variant: 'success',
  },
}

export default function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  status,
  proficiency,
  dot = false,
  className = '',
  ...props
}) {
  const config =
    statusConfig[status] ||
    proficiencyConfig[proficiency]

  const resolvedVariant =
    config?.variant || variant

  const label =
    children ??
    config?.label ??
    status ??
    proficiency ??
    'Unknown'

  return (
    <span
      {...props}
      className={`
        inline-flex items-center gap-1.5
        rounded-full font-medium
        whitespace-nowrap
        ${variants[resolvedVariant] || variants.neutral}
        ${sizes[size] || sizes.md}
        ${className}
      `}
    >
      {dot && (
        <span
          className="size-1.5 rounded-full bg-current shrink-0"
          aria-hidden="true"
        />
      )}

      {label}
    </span>
  )
}
const variants = {
  primary:
    'bg-brand-soft text-brand',

  neutral:
    'bg-carbon-elevated text-foreground-muted',

  application:
    'bg-application-soft text-application',

  skill:
    'bg-skill-soft text-skill',

  interview:
    'bg-interview-soft text-interview',

  ai:
    'bg-ai-soft text-ai',

  resume:
    'bg-resume-soft text-resume',

  learning:
    'bg-learning-soft text-learning',
}

export default function PageHeader({
  title,
  description,
  icon: Icon,
  variant = 'primary',
  actions,
  className = '',
}) {
  return (
    <header
      className={`
        flex flex-col gap-4
        sm:flex-row sm:items-center
        sm:justify-between
        mb-8
        ${className}
      `}
    >
      <div className="flex items-start gap-4 min-w-0">
        {Icon && (
          <div
            className={`
              flex items-center justify-center
              size-12 sm:size-14
              rounded-panel shrink-0
              ${variants[variant] || variants.primary}
            `}
          >
            <Icon
              size={26}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        )}

        <div className="min-w-0">
          <h1 className="
            text-2xl sm:text-3xl
            font-bold tracking-tight
            text-foreground break-words
          ">
            {title}
          </h1>

          {description && (
            <p className="
              mt-1.5 text-sm
              text-foreground-muted
              leading-relaxed
            ">
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="
          flex flex-wrap items-center
          gap-2 shrink-0
        ">
          {actions}
        </div>
      )}
    </header>
  )
}
import { Inbox } from 'lucide-react'
import Button from './Button'

const variants = {
  neutral:
    'bg-carbon-elevated text-foreground-muted',

  primary:
    'bg-brand-soft text-brand',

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

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description,
  variant = 'neutral',
  actionLabel,
  onAction,
  actionIcon: ActionIcon,
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center
        text-center
        ${compact ? 'px-4 py-6 gap-3' : 'px-6 py-12 gap-4'}
        ${className}
      `}
    >
      <div
        className={`
          flex items-center justify-center
          rounded-panel
          ${compact ? 'size-12' : 'size-16'}
          ${variants[variant] || variants.neutral}
        `}
      >
        <Icon
          size={compact ? 24 : 32}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>

      <div className="max-w-md">
        <h3
          className={`
            font-semibold text-foreground
            ${compact ? 'text-base' : 'text-lg'}
          `}
        >
          {title}
        </h3>

        {description && (
          <p className="
            mt-2 text-sm leading-relaxed
            text-foreground-muted
          ">
            {description}
          </p>
        )}
      </div>

      {actionLabel && typeof onAction === 'function' && (
        <Button
          onClick={onAction}
          size={compact ? 'sm' : 'md'}
          className="mt-1"
        >
          {ActionIcon && (
            <ActionIcon
              size={18}
              aria-hidden="true"
            />
          )}

          {actionLabel}
        </Button>
      )}
    </div>
  )
}
import { useId } from 'react'
import { CircleAlert } from 'lucide-react'

export default function Input({
  label,
  icon: Icon,
  error,
  helperText,
  id,
  type = 'text',
  required = false,
  disabled = false,
  className = '',
  containerClassName = '',
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId

  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`

  const describedBy = [
    props['aria-describedby'],
    error ? errorId : null,
    helperText ? helperId : null,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block mb-2 text-sm font-medium text-foreground"
        >
          {label}

          {required && (
            <span
              className="ml-1 text-danger"
              aria-hidden="true"
            >
              *
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className={`
              absolute left-3 top-1/2
              -translate-y-1/2
              pointer-events-none
              ${error ? 'text-danger' : 'text-foreground-muted'}
            `}
          />
        )}

        <input
          {...props}
          id={inputId}
          type={type}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={describedBy || undefined}
          className={`
            w-full min-h-11
            rounded-control border
            bg-carbon-elevated
            text-foreground text-sm
            placeholder:text-foreground-subtle
            py-3
            transition-colors duration-200

            focus:border-brand
            focus-visible:outline-2
            focus-visible:outline-brand
            focus-visible:outline-offset-2

            disabled:opacity-50
            disabled:cursor-not-allowed

            ${Icon ? 'pl-10' : 'pl-3'}
            ${error ? 'pr-10' : 'pr-3'}
            ${error ? 'border-danger' : 'border-carbon-border'}

            ${className}
          `}
        />

        {error && (
          <CircleAlert
            size={18}
            aria-hidden="true"
            className="
              absolute right-3 top-1/2
              -translate-y-1/2
              text-danger pointer-events-none
            "
          />
        )}
      </div>

      {error && (
        <p
          id={errorId}
          className="mt-1.5 text-xs text-danger"
          role="alert"
        >
          {error}
        </p>
      )}

      {helperText && (
        <p
          id={helperId}
          className="mt-1.5 text-xs text-foreground-muted"
        >
          {helperText}
        </p>
      )}
    </div>
  )
}
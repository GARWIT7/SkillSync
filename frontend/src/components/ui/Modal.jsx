import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export default function Modal({
  open = false,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
}) {
  const dialogRef = useRef(null)

  const generatedId = useId()
  const titleId = `${generatedId}-title`
  const descriptionId = `${generatedId}-description`

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    }

    if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  function handleCancel(event) {
    event.preventDefault()

    if (closeOnEscape) {
      onClose?.()
    }
  }

  function handleBackdropClick(event) {
    if (
      closeOnBackdrop &&
      event.target === event.currentTarget
    ) {
      onClose?.()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={
        description ? descriptionId : undefined
      }
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className={`
        carbon-theme
        fixed inset-0 m-auto
        w-[calc(100%-2rem)]
        ${sizes[size] || sizes.md}
        max-h-[90dvh]
        overflow-y-auto
        rounded-panel
        border border-carbon-border
        bg-carbon-card text-foreground
        p-0 shadow-2xl
        backdrop:bg-black/70
        backdrop:backdrop-blur-sm
      `}
    >
      <div className="carbon-fade-in">
        {/* Modal Header */}

        <div className="
          flex items-start justify-between gap-4
          border-b border-carbon-border p-5
        ">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-xl font-semibold"
            >
              {title}
            </h2>

            {description && (
              <p
                id={descriptionId}
                className="
                  mt-2 text-sm
                  text-foreground-muted
                "
              >
                {description}
              </p>
            )}
          </div>

          {showCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="
                shrink-0 rounded-control p-2
                text-foreground-muted
                hover:bg-carbon-elevated
                hover:text-foreground
              "
            >
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Modal Content */}

        <div className="p-5">
          {children}
        </div>

        {/* Modal Footer */}

        {footer && (
          <div className="
            flex flex-wrap items-center
            justify-end gap-3
            border-t border-carbon-border p-5
          ">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  )
}
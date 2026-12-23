const variants = {
  default: 'bg-carbon-card border-carbon-border',
  elevated: 'bg-carbon-elevated border-carbon-border',
  outline: 'bg-transparent border-carbon-border',
}

const paddings = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

export default function Card({
  children,
  variant = 'default',
  padding = 'md',
  hover = false,
  className = '',
  ...props
}) {
  return (
    <div
      {...props}
      className={`
        rounded-panel border
        text-foreground
        ${variants[variant] || variants.default}
        ${paddings[padding] || paddings.md}
        ${
          hover
            ? 'transition-colors duration-200 hover:border-brand/40 hover:bg-carbon-elevated'
            : ''
        }
        ${className}
      `}
    >
      {children}
    </div>
  )
}
import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  className?: string
  titleId?: string
}

export function EmptyState({ title, description, icon, className, titleId }: EmptyStateProps) {
  return (
    <section aria-labelledby={titleId} className={className}>
      {icon}
      <h2 id={titleId}>{title}</h2>
      {description && <p>{description}</p>}
    </section>
  )
}

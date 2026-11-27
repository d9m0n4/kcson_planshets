import type { ReactNode } from 'react'
import { SectionHeading } from './SectionHeading'

export function CardSection({
  title,
  action,
  children,
  className = '',
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white p-4 sm:p-5 ${className}`}>
      <SectionHeading action={action}>{title}</SectionHeading>
      <div className="mt-4">{children}</div>
    </section>
  )
}

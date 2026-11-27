import type { ReactNode } from 'react'

export function SectionHeading({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-6 items-center justify-between gap-3">
      <h3 className="text-sm font-semibold leading-5 text-slate-900">{children}</h3>
      {action}
    </div>
  )
}

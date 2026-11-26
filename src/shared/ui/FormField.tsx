import type { ReactNode } from 'react'

export function FormField({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`block text-[11px] font-medium text-slate-600 ${className}`}>
      {label}
      {children}
    </label>
  )
}

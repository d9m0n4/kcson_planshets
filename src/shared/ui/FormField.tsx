import type { ReactNode } from 'react'

export function FormField({
  label,
  children,
  className = '',
  required = false,
  hint,
}: {
  label: string
  children: ReactNode
  className?: string
  required?: boolean
  hint?: string
}) {
  return (
    <label className={`block min-w-0 text-xs font-medium leading-5 text-slate-700 ${className}`}>
      <span className="block">
        {label}
        {required && <span className="ml-1 text-rose-600">*</span>}
      </span>
      <span className="mt-1.5 block">{children}</span>
      {hint && (
        <span className="mt-1 block text-[11px] font-normal leading-4 text-slate-500">{hint}</span>
      )}
    </label>
  )
}

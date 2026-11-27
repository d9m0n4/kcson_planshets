import { forwardRef, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { containerClassName?: string }

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className = '', containerClassName = '', children, ...props },
  ref,
) {
  return (
    <div className={`relative w-full ${containerClassName}`}>
      <select
        ref={ref}
        className={`h-10 w-full appearance-none rounded-md border border-slate-300 bg-white py-2 pl-3 pr-10 text-sm text-ink shadow-sm outline-none hover:border-slate-400 focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
      />
    </div>
  )
})

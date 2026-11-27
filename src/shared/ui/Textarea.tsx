import { forwardRef, type TextareaHTMLAttributes } from 'react'

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className = '', rows = 3, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={`min-h-24 w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm leading-5 text-ink shadow-sm outline-none placeholder:text-slate-400 hover:border-slate-400 focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 ${className}`}
      {...props}
    />
  )
})

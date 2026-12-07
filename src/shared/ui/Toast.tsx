export function Toast({
  message,
  variant = 'success',
}: {
  message: string
  variant?: 'success' | 'error'
}) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 rounded-xl px-4 py-3 text-xs font-medium text-white shadow-xl ${
        variant === 'error' ? 'bg-rose-700' : 'bg-slate-900'
      }`}
    >
      {message}
    </div>
  )
}

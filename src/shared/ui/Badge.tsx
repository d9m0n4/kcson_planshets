import type { ReactNode } from 'react'

const toneStyles = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-100',
  caution: 'bg-orange-50 text-orange-700 ring-orange-100',
  danger: 'bg-rose-50 text-rose-700 ring-rose-100',
  muted: 'bg-slate-200 text-slate-700 ring-slate-300',
  info: 'bg-blue-50 text-blue-700 ring-blue-100',
} as const

export function Badge({ children, tone }: { children: ReactNode; tone: keyof typeof toneStyles }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${toneStyles[tone]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  )
}

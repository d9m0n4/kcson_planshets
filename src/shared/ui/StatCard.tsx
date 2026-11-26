type Tone = 'slate' | 'blue' | 'green' | 'rose' | 'amber' | 'violet'

export function StatCard({
  label,
  value,
  tone = 'blue',
}: {
  label: string
  value: number | string
  tone?: Tone
}) {
  const colors: Record<Tone, string> = {
    slate: 'text-ink',
    blue: 'text-brand-600',
    green: 'text-emerald-600',
    rose: 'text-rose-600',
    amber: 'text-amber-600',
    violet: 'text-violet-600',
  }
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3.5 shadow-panel">
      <div className="text-[10px] text-muted">{label}</div>
      <div className={`mt-2 text-xl font-semibold ${colors[tone]}`}>{value}</div>
    </div>
  )
}

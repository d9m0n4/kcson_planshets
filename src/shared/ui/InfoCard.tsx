export function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md border border-slate-200 bg-slate-50/60 px-3 py-2.5">
      <div className="text-[11px] leading-4 text-slate-500">{label}</div>
      <div className="mt-1 truncate text-sm font-medium leading-5 text-slate-900">
        {value || '—'}
      </div>
    </div>
  )
}

export function BrandMark({ brand }: { brand: string }) {
  const marks: Record<string, { text: string; styles: string }> = {
    Aquarius: { text: 'AQ', styles: 'bg-cyan-50 text-cyan-700' },
    Prestigio: { text: 'PR', styles: 'bg-violet-50 text-violet-700' },
    Dexp: { text: 'DX', styles: 'bg-amber-50 text-amber-700' },
    Blackview: { text: 'BV', styles: 'bg-slate-100 text-slate-700' },
  }
  const mark = marks[brand] || {
    text: brand.slice(0, 2).toUpperCase() || '?',
    styles: 'bg-slate-100 text-slate-700',
  }
  return (
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold ${mark.styles}`}
    >
      {mark.text}
    </div>
  )
}

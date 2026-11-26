export function BrandMark({ brand }: { brand: string }) {
  const isAquarius = brand === 'Aquarius'
  return (
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold ${isAquarius ? 'bg-cyan-50 text-cyan-700' : 'bg-violet-50 text-violet-700'}`}
    >
      {isAquarius ? 'AQ' : 'PR'}
    </div>
  )
}

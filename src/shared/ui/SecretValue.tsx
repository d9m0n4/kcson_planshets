import { useState } from 'react'
import { Check, Copy, Eye, EyeOff } from 'lucide-react'
import { Button } from './Button'

export function SecretValue({ value, label }: { value: string; label: string }) {
  const [visible, setVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="min-w-0 flex-1">
        <div className="text-xs leading-4 text-slate-500">{label}</div>
        <div className="mt-1 truncate font-mono text-sm leading-5 text-slate-900">
          {visible ? value : '••••••••••'}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Скрыть' : 'Показать'}
      >
        {visible ? <EyeOff size={15} /> : <Eye size={15} />}
      </Button>
      <Button variant="ghost" size="icon" onClick={copy} aria-label="Скопировать">
        {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
      </Button>
    </div>
  )
}

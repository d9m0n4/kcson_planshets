import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
type ButtonSize = 'sm' | 'md' | 'icon' | 'auto'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-300',
  secondary: 'border border-line bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50',
  ghost: 'text-slate-600 hover:bg-slate-100 disabled:opacity-50',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50',
  link: 'gap-1 text-[11px] text-brand-600 hover:text-brand-700 disabled:opacity-50',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 gap-2 rounded-md px-3 text-xs',
  md: 'h-10 gap-2 rounded-md px-4 text-sm',
  icon: 'h-9 w-9 rounded-md p-0',
  auto: '',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant | 'unstyled'
  size?: ButtonSize
}

export function Button({
  variant = 'primary',
  size = variant === 'link' ? 'auto' : 'sm',
  className = '',
  type = 'button',
  ...props
}: Props) {
  const appearance =
    variant === 'unstyled'
      ? ''
      : `inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium ${variants[variant]} ${sizes[size]}`

  return (
    <button
      type={type}
      className={`transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:pointer-events-none ${appearance} ${className}`}
      {...props}
    />
  )
}

import type { ButtonHTMLAttributes } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

const button = tv({
  base: 'rounded-md font-semibold transition-colors',
  variants: {
    variant: {
      muted: 'bg-white/10 text-ink-muted hover:bg-white/15 hover:text-ink',
      internet: 'bg-internet text-ground hover:brightness-110',
      email: 'bg-email text-ground hover:brightness-110',
      profile: 'bg-profile text-ground hover:brightness-110',
      sql: 'bg-sql text-ground hover:brightness-110',
    },
    size: {
      sm: 'px-2.5 py-1 text-xs',
      md: 'px-3.5 py-1.5 text-sm',
    },
  },
  defaultVariants: {
    variant: 'muted',
    size: 'md',
  },
})

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {}

export function Button({
  variant,
  size,
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={button({ variant, size, className })}
      {...props}
    />
  )
}

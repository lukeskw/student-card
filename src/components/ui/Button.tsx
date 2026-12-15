import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'link' | 'icon' | 'dangerIcon'
}

const variants = {
  primary:
    'rounded bg-purple-800 px-5 py-3 font-bold text-white hover:bg-purple-900 hover:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
  link: 'underline',
  icon: 'rounded p-2 text-purple-800 hover:bg-purple-100 hover:cursor-pointer disabled:opacity-50',
  dangerIcon: 'rounded p-2 text-red-700 hover:bg-red-100 hover:cursor-pointer disabled:opacity-50',
}

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={`${variants[variant]} ${className}`} {...props} />
}

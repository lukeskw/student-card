import type { InputHTMLAttributes } from 'react'

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`mt-1 w-full rounded border border-gray-300 p-2 text-gray-900 ${className}`}
      {...props}
    />
  )
}

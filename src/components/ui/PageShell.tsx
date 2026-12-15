import type { HTMLAttributes } from 'react'

export function PageShell({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <main
      className={`min-h-screen bg-[rgb(47,5,73)] px-4 py-10 text-white ${className}`}
      {...props}
    />
  )
}

export function Panel({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`mx-auto w-full max-w-xl rounded-lg bg-white p-6 text-gray-900 shadow-lg ${className}`}
      {...props}
    />
  )
}

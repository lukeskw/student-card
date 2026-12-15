import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  error?: string
  description?: ReactNode
  children: ReactNode
}

export function FormField({ label, error, description, children }: FormFieldProps) {
  return (
    <label className="text-sm font-semibold">
      {label}
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-sm font-normal text-red-700">
          {error}
        </span>
      )}
      {description}
    </label>
  )
}

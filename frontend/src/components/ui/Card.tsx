import { HTMLAttributes } from 'react'

export function Card({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>): JSX.Element {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 p-6 shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

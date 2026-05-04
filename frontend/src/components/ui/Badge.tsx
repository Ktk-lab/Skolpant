interface BadgeProps {
  label: string
  variant?: 'green' | 'yellow' | 'red' | 'gray' | 'blue'
}

export function Badge({ label, variant = 'gray' }: BadgeProps): JSX.Element {
  const variants = {
    green: 'bg-green-100 text-green-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
    gray: 'bg-gray-100 text-gray-700',
    blue: 'bg-blue-100 text-blue-800',
  }
  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}
    >
      {label}
    </span>
  )
}

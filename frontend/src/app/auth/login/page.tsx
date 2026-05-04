'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { api } from '@/lib/api'
import { setToken } from '@/lib/auth'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export default function LoginPage(): JSX.Element {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    setError('')
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    try {
      const { access_token } = await api.auth.login({
        email: fd.get('email') as string,
        password: fd.get('password') as string,
      })
      setToken(access_token)
      const user = await api.auth.me()
      if (user.role === 'HOUSEHOLD') router.push('/household/dashboard')
      else if (user.role === 'ORG_MEMBER') router.push('/organization/dashboard')
      else router.push('/admin/organizations')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Inloggning misslyckades')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Logga in</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="E-post" name="email" type="email" required autoComplete="email" />
          <Input
            label="Lösenord"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading}>
            Logga in
          </Button>
        </form>
        <p className="mt-4 text-sm text-gray-500">
          Inget konto?{' '}
          <Link href="/auth/register" className="text-green-700 hover:underline">
            Registrera dig
          </Link>
        </p>
      </Card>
    </div>
  )
}

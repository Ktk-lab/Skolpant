'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { api } from '@/lib/api'
import { setToken } from '@/lib/auth'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export default function HouseholdRegisterPage(): JSX.Element {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    setError('')
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    try {
      const { access_token } = await api.auth.register({
        name: fd.get('name') as string,
        email: fd.get('email') as string,
        password: fd.get('password') as string,
        phone: (fd.get('phone') as string) || undefined,
      })
      setToken(access_token)
      router.push('/household/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registrering misslyckades')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Skapa hushållskonto</h1>
        <p className="text-sm text-gray-500 mb-6">
          Enkelt och gratis. Du kan börja lägga upp pant direkt.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Ditt namn" name="name" required autoComplete="name" />
          <Input label="E-post" name="email" type="email" required autoComplete="email" />
          <Input label="Telefon (valfritt)" name="phone" type="tel" autoComplete="tel" />
          <Input
            label="Lösenord"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            minLength={8}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading}>
            Skapa konto
          </Button>
        </form>
        <p className="mt-4 text-sm text-gray-500">
          Redan registrerad?{' '}
          <Link href="/auth/login" className="text-green-700 hover:underline">
            Logga in
          </Link>
        </p>
      </Card>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { api } from '@/lib/api'
import { setToken } from '@/lib/auth'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export default function OrgRegisterPage(): JSX.Element {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    setError('')
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    try {
      const { access_token } = await api.organizations.register({
        org_name: fd.get('org_name'),
        org_number: fd.get('org_number'),
        org_type: fd.get('org_type'),
        city: fd.get('city'),
        contact_email: fd.get('contact_email'),
        user_name: fd.get('user_name'),
        user_email: fd.get('user_email'),
        user_password: fd.get('user_password'),
        user_phone: (fd.get('user_phone') as string) || undefined,
      })
      setToken(access_token)
      router.push('/organization/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registrering misslyckades')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Registrera skola/förening</h1>
        <p className="text-sm text-gray-500 mb-6">
          Din ansökan granskas av admin innan ni kan boka pant. Vi kontaktar er via e-post.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-3">
            <legend className="font-medium text-gray-800 text-sm mb-1">Om organisationen</legend>
            <Input label="Organisationsnamn" name="org_name" required />
            <Input
              label="Organisationsnummer"
              name="org_number"
              required
              placeholder="556000-0000"
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Typ</label>
              <select
                name="org_type"
                required
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="SCHOOL">Skola</option>
                <option value="ASSOCIATION">Förening</option>
              </select>
            </div>
            <Input label="Stad" name="city" required placeholder="Uppsala" />
            <Input
              label="Kontakt-e-post för organisationen"
              name="contact_email"
              type="email"
              required
            />
          </fieldset>
          <fieldset className="flex flex-col gap-3">
            <legend className="font-medium text-gray-800 text-sm mb-1">Ditt konto</legend>
            <Input label="Ditt namn" name="user_name" required autoComplete="name" />
            <Input
              label="Din e-post"
              name="user_email"
              type="email"
              required
              autoComplete="email"
            />
            <Input label="Telefon (valfritt)" name="user_phone" type="tel" />
            <Input
              label="Lösenord"
              name="user_password"
              type="password"
              required
              autoComplete="new-password"
              minLength={8}
            />
          </fieldset>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading}>
            Skicka ansökan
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

'use client'

import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { api } from '@/lib/api'
import type { ListingQuantity } from '@/lib/types'
import { QUANTITY_LABELS } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export default function NewListingPage(): JSX.Element {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    setError('')
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    try {
      await api.listings.create({
        address: fd.get('address'),
        city: fd.get('city'),
        postal_code: fd.get('postal_code'),
        quantity: fd.get('quantity'),
        available_times: fd.get('available_times'),
        notes: (fd.get('notes') as string) || undefined,
      })
      router.push('/household/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Något gick fel')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Lägg upp pant</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Gatuadress" name="address" required placeholder="Storgatan 1" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Stad" name="city" required placeholder="Uppsala" />
            <Input label="Postnummer" name="postal_code" required placeholder="75220" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Ungefärlig mängd</label>
            <select
              name="quantity"
              required
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {(Object.entries(QUANTITY_LABELS) as [ListingQuantity, string][]).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">När kan panten hämtas?</label>
            <input
              name="available_times"
              required
              placeholder="t.ex. Vardagar 17–19, helger 10–16"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Kommentar (valfritt)</label>
            <textarea
              name="notes"
              rows={3}
              placeholder="T.ex. ring på dörren, port-kod 1234, ställ cykeln utanför..."
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading}>
            Publicera annons
          </Button>
        </form>
      </Card>
    </div>
  )
}

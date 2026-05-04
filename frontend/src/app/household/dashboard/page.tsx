'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { PantListing } from '@/lib/types'
import { QUANTITY_LABELS } from '@/lib/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const STATUS_BADGE: Record<
  string,
  { label: string; variant: 'green' | 'yellow' | 'gray' | 'red' }
> = {
  AVAILABLE: { label: 'Tillgänglig', variant: 'green' },
  BOOKED: { label: 'Bokad', variant: 'yellow' },
  COMPLETED: { label: 'Hämtad', variant: 'gray' },
  CANCELLED: { label: 'Avbruten', variant: 'red' },
}

export default function HouseholdDashboard(): JSX.Element {
  const [listings, setListings] = useState<PantListing[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.listings.my().then(setListings).finally(() => setLoading(false))
  }, [])

  async function cancel(id: string): Promise<void> {
    await api.listings.cancel(id)
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: 'CANCELLED' as const } : l)),
    )
  }

  if (loading) return <p className="text-gray-500">Laddar...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mina pant-annonser</h1>
        <Link href="/household/new-listing">
          <Button>Lägg upp ny pant</Button>
        </Link>
      </div>
      {listings.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">
            Du har inga annonser ännu.{' '}
            <Link href="/household/new-listing" className="text-green-700 hover:underline">
              Lägg upp din första!
            </Link>
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {listings.map((listing) => {
            const badge = STATUS_BADGE[listing.status]
            return (
              <Card key={listing.id} className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Badge label={badge.label} variant={badge.variant} />
                    <span className="text-sm font-medium text-gray-700">
                      {QUANTITY_LABELS[listing.quantity]}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm">
                    {listing.address}, {listing.city}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    Tillgänglig: {listing.available_times}
                  </p>
                  {listing.notes && (
                    <p className="text-gray-400 text-xs mt-1">{listing.notes}</p>
                  )}
                </div>
                {listing.status === 'AVAILABLE' && (
                  <Button
                    variant="danger"
                    className="shrink-0"
                    onClick={() => void cancel(listing.id)}
                  >
                    Ta bort
                  </Button>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

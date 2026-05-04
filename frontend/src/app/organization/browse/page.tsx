'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { PantListing } from '@/lib/types'
import { QUANTITY_LABELS } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export default function BrowsePage(): JSX.Element {
  const [listings, setListings] = useState<PantListing[]>([])
  const [loading, setLoading] = useState(true)
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [scheduledTime, setScheduledTime] = useState('')

  useEffect(() => {
    api.listings.browse().then(setListings).finally(() => setLoading(false))
  }, [])

  async function book(listingId: string): Promise<void> {
    if (!scheduledTime.trim()) return
    try {
      await api.bookings.create({ listing_id: listingId, scheduled_time: scheduledTime })
      setListings((prev) => prev.filter((l) => l.id !== listingId))
      setBookingId(null)
      setScheduledTime('')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Bokning misslyckades')
    }
  }

  if (loading) return <p className="text-gray-500">Laddar...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Tillgänglig pant i Uppsala</h1>
      <p className="text-gray-500 text-sm mb-6">
        Boka en adress och föreslå en upphämtningstid — hushållet bekräftar sedan.
      </p>
      {listings.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">
            Ingen pant tillgänglig just nu. Kolla igen lite senare!
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {listings.map((listing) => (
            <Card key={listing.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{QUANTITY_LABELS[listing.quantity]}</p>
                  <p className="text-gray-600 text-sm mt-1">
                    {listing.address}, {listing.city} {listing.postal_code}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    Hämtningstider: {listing.available_times}
                  </p>
                  {listing.notes && (
                    <p className="text-gray-400 text-xs mt-1">{listing.notes}</p>
                  )}
                </div>
                {bookingId !== listing.id && (
                  <Button className="shrink-0" onClick={() => setBookingId(listing.id)}>
                    Boka
                  </Button>
                )}
              </div>
              {bookingId === listing.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3 sm:items-end">
                  <div className="flex-1 flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">
                      Föreslagen upphämtningstid
                    </label>
                    <input
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      placeholder="t.ex. Torsdag 18 maj kl 17:00"
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => void book(listing.id)}
                      disabled={!scheduledTime.trim()}
                    >
                      Bekräfta
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setBookingId(null)
                        setScheduledTime('')
                      }}
                    >
                      Avbryt
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Booking, Organization } from '@/lib/types'
import { BOOKING_STATUS_LABELS } from '@/lib/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const BOOKING_BADGE: Record<string, 'yellow' | 'green' | 'gray' | 'red'> = {
  PENDING: 'yellow',
  CONFIRMED: 'green',
  COMPLETED: 'gray',
  CANCELLED: 'red',
}

export default function OrgDashboard(): JSX.Element {
  const [org, setOrg] = useState<Organization | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.organizations.me(), api.bookings.my()])
      .then(([o, b]) => {
        setOrg(o)
        setBookings(b)
      })
      .finally(() => setLoading(false))
  }, [])

  async function complete(id: string): Promise<void> {
    const updated = await api.bookings.complete(id)
    setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)))
  }

  async function cancel(id: string): Promise<void> {
    const updated = await api.bookings.cancel(id)
    setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)))
  }

  if (loading) return <p className="text-gray-500">Laddar...</p>

  if (org?.status === 'PENDING') {
    return (
      <Card className="max-w-lg mx-auto text-center">
        <div className="text-4xl mb-4">⏳</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ansökan under granskning</h2>
        <p className="text-gray-500 text-sm">
          Din organisation väntar på godkännande. Vi meddelar dig via e-post när det är klart.
        </p>
      </Card>
    )
  }

  if (org?.status === 'REJECTED') {
    return (
      <Card className="max-w-lg mx-auto text-center">
        <div className="text-4xl mb-4">❌</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ansökan avvisad</h2>
        <p className="text-gray-500 text-sm">
          Kontakta oss om du tror att detta är ett misstag.
        </p>
      </Card>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mina bokningar</h1>
          {org && <p className="text-sm text-gray-500">{org.name}</p>}
        </div>
        <Link href="/organization/browse">
          <Button>Hitta pant</Button>
        </Link>
      </div>
      {bookings.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">
            Inga bokningar ännu.{' '}
            <Link href="/organization/browse" className="text-green-700 hover:underline">
              Hitta pant att boka!
            </Link>
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="flex items-start justify-between gap-4">
              <div>
                <Badge
                  label={BOOKING_STATUS_LABELS[booking.status]}
                  variant={BOOKING_BADGE[booking.status]}
                />
                <p className="text-gray-600 text-sm mt-2">
                  Upphämtning: {booking.scheduled_time}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  Bokad {new Date(booking.created_at).toLocaleDateString('sv-SE')}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {booking.status === 'CONFIRMED' && (
                  <Button onClick={() => void complete(booking.id)}>Markera hämtad</Button>
                )}
                {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && (
                  <Button variant="danger" onClick={() => void cancel(booking.id)}>
                    Avboka
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

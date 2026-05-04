'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Organization } from '@/lib/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const STATUS_BADGE: Record<string, { label: string; variant: 'yellow' | 'green' | 'red' | 'gray' }> =
  {
    PENDING: { label: 'Väntar', variant: 'yellow' },
    APPROVED: { label: 'Godkänd', variant: 'green' },
    REJECTED: { label: 'Avvisad', variant: 'red' },
  }

const TYPE_LABEL: Record<string, string> = {
  SCHOOL: 'Skola',
  ASSOCIATION: 'Förening',
}

export default function AdminOrganizationsPage(): JSX.Element {
  const [orgs, setOrgs] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.admin.organizations().then(setOrgs).finally(() => setLoading(false))
  }, [])

  async function approve(id: string): Promise<void> {
    const updated = await api.admin.approve(id)
    setOrgs((prev) => prev.map((o) => (o.id === id ? updated : o)))
  }

  async function reject(id: string): Promise<void> {
    const updated = await api.admin.reject(id)
    setOrgs((prev) => prev.map((o) => (o.id === id ? updated : o)))
  }

  const pending = orgs.filter((o) => o.status === 'PENDING')
  const others = orgs.filter((o) => o.status !== 'PENDING')

  if (loading) return <p className="text-gray-500">Laddar...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Organisationer{' '}
        {pending.length > 0 && (
          <span className="ml-2 text-sm bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">
            {pending.length} väntar
          </span>
        )}
      </h1>
      <div className="flex flex-col gap-4">
        {[...pending, ...others].map((org) => {
          const badge = STATUS_BADGE[org.status]
          return (
            <Card key={org.id} className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <Badge label={badge.label} variant={badge.variant} />
                  <span className="font-medium text-gray-900 text-sm">{org.name}</span>
                  <span className="text-xs text-gray-400">{TYPE_LABEL[org.type]}</span>
                </div>
                <p className="text-xs text-gray-500">
                  Org.nr: {org.org_number} · {org.city}
                </p>
                <p className="text-xs text-gray-500">Kontakt: {org.contact_email}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Registrerad {new Date(org.created_at).toLocaleDateString('sv-SE')}
                </p>
              </div>
              {org.status === 'PENDING' && (
                <div className="flex gap-2 shrink-0">
                  <Button onClick={() => void approve(org.id)}>Godkänn</Button>
                  <Button variant="danger" onClick={() => void reject(org.id)}>
                    Avvisa
                  </Button>
                </div>
              )}
            </Card>
          )
        })}
        {orgs.length === 0 && (
          <Card>
            <p className="text-gray-500 text-center py-8">
              Inga organisationer registrerade ännu.
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}

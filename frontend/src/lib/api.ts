import { getToken } from './auth'
import type { Booking, Organization, PantListing, User } from './types'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  }
  const res = await fetch(`/api${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Något gick fel' }))
    throw new Error((err as { detail?: string }).detail ?? 'Något gick fel')
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; name: string; phone?: string }): Promise<{ access_token: string }> =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: { email: string; password: string }): Promise<{ access_token: string }> =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    me: (): Promise<User> => request('/auth/me'),
  },
  organizations: {
    register: (data: object): Promise<{ access_token: string }> =>
      request('/organizations/register', { method: 'POST', body: JSON.stringify(data) }),
    me: (): Promise<Organization> => request('/organizations/me'),
  },
  listings: {
    create: (data: object): Promise<PantListing> =>
      request('/listings', { method: 'POST', body: JSON.stringify(data) }),
    browse: (): Promise<PantListing[]> => request('/listings'),
    my: (): Promise<PantListing[]> => request('/listings/my'),
    get: (id: string): Promise<PantListing> => request(`/listings/${id}`),
    update: (id: string, data: object): Promise<PantListing> =>
      request(`/listings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    cancel: (id: string): Promise<void> => request(`/listings/${id}`, { method: 'DELETE' }),
  },
  bookings: {
    create: (data: { listing_id: string; scheduled_time: string }): Promise<Booking> =>
      request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
    my: (): Promise<Booking[]> => request('/bookings/my'),
    confirm: (id: string): Promise<Booking> =>
      request(`/bookings/${id}/confirm`, { method: 'PUT' }),
    complete: (id: string): Promise<Booking> =>
      request(`/bookings/${id}/complete`, { method: 'PUT' }),
    cancel: (id: string): Promise<Booking> =>
      request(`/bookings/${id}/cancel`, { method: 'PUT' }),
  },
  admin: {
    organizations: (): Promise<Organization[]> => request('/admin/organizations'),
    approve: (id: string): Promise<Organization> =>
      request(`/admin/organizations/${id}/approve`, { method: 'PUT' }),
    reject: (id: string): Promise<Organization> =>
      request(`/admin/organizations/${id}/reject`, { method: 'PUT' }),
  },
}

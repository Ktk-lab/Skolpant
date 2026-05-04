export type UserRole = 'HOUSEHOLD' | 'ORG_MEMBER' | 'ADMIN'
export type OrgType = 'SCHOOL' | 'ASSOCIATION'
export type OrgStatus = 'PENDING' | 'APPROVED' | 'REJECTED'
export type ListingQuantity = 'FEW' | 'SOME' | 'MANY' | 'LOTS'
export type ListingStatus = 'AVAILABLE' | 'BOOKED' | 'COMPLETED' | 'CANCELLED'
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'

export interface User {
  id: string
  email: string
  name: string
  phone: string | null
  role: UserRole
  organization_id: string | null
  created_at: string
}

export interface Organization {
  id: string
  name: string
  org_number: string
  type: OrgType
  status: OrgStatus
  contact_email: string
  city: string
  created_at: string
  approved_at: string | null
}

export interface PantListing {
  id: string
  user_id: string
  address: string
  city: string
  postal_code: string
  quantity: ListingQuantity
  available_times: string
  notes: string | null
  status: ListingStatus
  created_at: string
}

export interface Booking {
  id: string
  listing_id: string
  organization_id: string
  booked_by_id: string
  scheduled_time: string
  status: BookingStatus
  created_at: string
}

export const QUANTITY_LABELS: Record<ListingQuantity, string> = {
  FEW: '1–20 burkar/flaskor',
  SOME: '21–50 burkar/flaskor',
  MANY: '51–100 burkar/flaskor',
  LOTS: '100+ burkar/flaskor',
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Väntar på bekräftelse',
  CONFIRMED: 'Bekräftad',
  COMPLETED: 'Avslutad',
  CANCELLED: 'Avbruten',
}

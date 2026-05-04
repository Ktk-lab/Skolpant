'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { clearToken, getToken } from '@/lib/auth'
import type { User } from '@/lib/types'

export function Header(): JSX.Element {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (getToken()) {
      api.auth.me().then(setUser).catch(() => clearToken())
    }
  }, [])

  function logout(): void {
    clearToken()
    setUser(null)
    router.push('/')
  }

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-green-700 text-lg tracking-tight">
          Skolpant
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              {user.role === 'HOUSEHOLD' && (
                <>
                  <Link href="/household/dashboard" className="text-gray-600 hover:text-gray-900">
                    Mina annonser
                  </Link>
                  <Link href="/household/new-listing" className="text-gray-600 hover:text-gray-900">
                    Lägg upp pant
                  </Link>
                </>
              )}
              {user.role === 'ORG_MEMBER' && (
                <>
                  <Link href="/organization/browse" className="text-gray-600 hover:text-gray-900">
                    Hitta pant
                  </Link>
                  <Link
                    href="/organization/dashboard"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Mina bokningar
                  </Link>
                </>
              )}
              {user.role === 'ADMIN' && (
                <Link href="/admin/organizations" className="text-gray-600 hover:text-gray-900">
                  Admin
                </Link>
              )}
              <span className="text-gray-300">|</span>
              <span className="text-gray-500 text-xs">{user.name}</span>
              <button onClick={logout} className="text-gray-500 hover:text-gray-800 text-xs">
                Logga ut
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="text-gray-600 hover:text-gray-900">
                Logga in
              </Link>
              <Link
                href="/auth/register"
                className="bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 text-sm font-medium"
              >
                Kom igång
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

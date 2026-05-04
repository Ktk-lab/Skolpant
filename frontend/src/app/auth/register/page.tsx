import Link from 'next/link'
import { Card } from '@/components/ui/Card'

export default function RegisterPage(): JSX.Element {
  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Skapa konto</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/auth/register/household" className="block">
          <Card className="hover:border-green-400 cursor-pointer transition-colors h-full">
            <div className="text-3xl mb-3">🏠</div>
            <h2 className="font-semibold text-gray-900 mb-2">Jag är ett hushåll</h2>
            <p className="text-sm text-gray-500">
              Jag vill signalera att jag har pant tillgängligt för upphämtning.
            </p>
          </Card>
        </Link>
        <Link href="/auth/register/organization" className="block">
          <Card className="hover:border-green-400 cursor-pointer transition-colors h-full">
            <div className="text-3xl mb-3">🏫</div>
            <h2 className="font-semibold text-gray-900 mb-2">
              Jag representerar en skola/förening
            </h2>
            <p className="text-sm text-gray-500">
              Vi samlar pant till vår kassa. Kräver godkännande av admin.
            </p>
          </Card>
        </Link>
      </div>
    </div>
  )
}

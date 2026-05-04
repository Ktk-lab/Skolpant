import Link from 'next/link'

export default function HomePage(): JSX.Element {
  return (
    <div className="flex flex-col items-center text-center py-16 gap-12">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Samla pant till klassresan
        </h1>
        <p className="text-xl text-gray-600 mb-3">
          Skolpant kopplar ihop hushåll i Uppsala med skolor och föreningar som samlar pant till sin
          kassa.
        </p>
        <p className="text-gray-500 mb-8">
          Du bidrar till miljön, slipper panten i vägen — och hjälper barnens aktiviteter.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/auth/register/household"
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            Jag har pant att lämna
          </Link>
          <Link
            href="/auth/register/organization"
            className="border border-green-600 text-green-700 px-6 py-3 rounded-lg font-medium hover:bg-green-50 transition-colors"
          >
            Jag representerar en skola/förening
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full">
        {[
          {
            icon: '♻️',
            title: 'Bra för miljön',
            desc: 'Panten återvinns och bidrar till ett mer hållbart samhälle.',
          },
          {
            icon: '📦',
            title: 'Slipper ta upp plats',
            desc: 'Ingen mer hög med burkar i hallen — klassen hämtar dem.',
          },
          {
            icon: '🏫',
            title: 'Hjälper unga',
            desc: 'Skolor och föreningar får extra pengar till klassresor och aktiviteter.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="bg-white rounded-xl p-6 border border-gray-200 text-center shadow-sm"
          >
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
            <p className="text-sm text-gray-500">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

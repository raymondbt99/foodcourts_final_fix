import { UtensilsCrossed, QrCode, MapPin, ChefHat } from 'lucide-react'
import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-gradient-to-r from-emerald-900 to-emerald-700 shadow-xl">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-white/20 rounded-xl blur-md group-hover:blur-lg transition-all"></div>
              <div className="relative bg-gradient-to-br from-emerald-50 to-emerald-100 p-2.5 rounded-xl shadow-lg group-hover:scale-105 transition-transform">
                <div className="flex items-center justify-center">
                  <UtensilsCrossed className="h-7 w-7 text-emerald-700" />
                  <ChefHat className="h-5 w-5 text-emerald-600 -ml-2" />
                </div>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-white tracking-tight">
                  Pasar Lama Tangerang
                </span>
                <MapPin className="h-5 w-5 text-emerald-200" />
              </div>
              <span className="text-emerald-100 text-sm font-medium tracking-wide">
                Heritage Food & Culinary Center
              </span>
            </div>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link 
              href="/scan"
              className="flex items-center px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg hover:shadow-xl font-semibold group"
            >
              <div className="bg-white/20 p-1.5 rounded-lg mr-3 group-hover:bg-white/30 transition-all">
                <QrCode className="h-4 w-4" />
              </div>
              <span className="tracking-wide">Scan QR Code</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
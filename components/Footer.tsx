import { Instagram, MapPin } from 'lucide-react' // Instagram masih ada
import Link from 'next/link'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  
  return (
    <footer className="bg-slate-900 text-white py-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          
          {/* Left Side */}
          <div className="mb-4 md:mb-0">
            <h3 className="text-lg font-bold mb-1">Pasar Lama Tangerang</h3>
            <p className="text-slate-300 text-sm flex items-center">
              <MapPin className="h-3 w-3 mr-1" />
              Jl. Kisamaun, Kota Tangerang
            </p>
          </div>
          
          {/* Right Side */}
          <div className="flex items-center space-x-6">
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-white">
                {/* Instagram masih bisa digunakan */}
                <Instagram className="h-5 w-5" />
              </a>
            </div>
            <div className="text-slate-400 text-sm">
              <p>© {currentYear} All rights reserved</p>
            </div>
          </div>
        </div>
        
        {/* Bottom Line */}
        <div className="border-t border-slate-700 mt-6 pt-4 text-center">
          <div className="text-slate-400 text-sm">
            <Link href="/privacy" className="hover:text-white mx-2">
              Privacy Policy
            </Link>
            •
            <Link href="/terms" className="hover:text-white mx-2">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
'use client'

import { supabase } from '@/lib/supabase'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Star, MapPin, Clock, ChefHat } from 'lucide-react'
import Image from 'next/image'

interface Stand {
  id: number
  name: string
  description: string | null
  image_url: string | null
  seller: {
    name: string
  }
}

async function fetchStands(): Promise<Stand[]> {
  const { data, error } = await supabase
    .from('stands')
    .select(`
      *,
      seller: sellers(name)
    `)
    .order('id', { ascending: true})
  
  if (error) throw error
  return data
}

export default function StandsGrid() {
  const { data: stands, isLoading, error } = useQuery({
    queryKey: ['stands'],
    queryFn: fetchStands,
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-200 h-52 rounded-lg mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
            <div className="flex justify-between">
              <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <p className="text-red-600 font-medium">Gagal memuat data stand</p>
          <p className="text-gray-500 text-sm mt-1">Silakan coba beberapa saat lagi</p>
        </div>
      </div>
    )
  }

  if (!stands?.length) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 mb-4">
            <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Belum ada stand tersedia</h3>
            <p className="text-gray-500 text-sm">Stand akan segera hadir di sini</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {stands.map((stand) => (
        <Link
          key={stand.id}
          href={`/stand/${stand.id}`}
          className="group bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-orange-100 hover:-translate-y-1"
        >
          <div className="relative h-52 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
            {stand.image_url ? (
              <div className="relative w-full h-full">
                <Image
                  src={stand.image_url}
                  alt={stand.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent" />
              </div>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
                <ChefHat className="h-16 w-16 text-gray-300" />
              </div>
            )}
            
            <div className="absolute top-3 right-3">
              <div className="bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center space-x-1 shadow-sm">
                <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                <span className="text-xs font-semibold text-gray-800">4.8</span>
              </div>
            </div>
          </div>
          
          <div className="p-5">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                  {stand.name}
                </h3>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  #{stand.id}
                </span>
              </div>
              <p className="text-sm text-gray-500 flex items-center">
                <span className="truncate">oleh {stand.seller.name}</span>
              </p>
            </div>
            
            <p className="text-gray-600 text-sm line-clamp-2 mb-4 leading-relaxed">
              {stand.description || 'Menghadirkan berbagai kuliner autentik dengan cita rasa khas.'}
            </p>
            
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center space-x-3 text-xs text-gray-500">
                <span className="flex items-center">
                  <MapPin className="h-3.5 w-3.5 mr-1.5" />
                  <span>Lokasi</span>
                </span>
                <span className="flex items-center">
                  <Clock className="h-3.5 w-3.5 mr-1.5" />
                  <span>09:00-21:00</span>
                </span>
              </div>
              <span className="text-xs font-semibold text-orange-600 group-hover:text-orange-700 transition-colors">
                Lihat Menu
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
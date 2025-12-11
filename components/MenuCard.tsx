'use client'

import { ShoppingCart, Check, Plus, Minus } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '@/app/context/CartContext'

interface MenuCardProps {
  menu: {
    id: number
    name: string
    price: number
    description: string | null
    image_url: string | null
    is_available: boolean
    category: string
  }
  standId: number
  standName: string
  tableId?: string // Tambahkan ini
}

export default function MenuCard({ menu, standId, standName, tableId }: MenuCardProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdded, setIsAdded] = useState(false)
  const { addToCart, items, updateQuantity, removeFromCart } = useCart()

  // Cari item di cart berdasarkan menu.id, standId, DAN tableId
  const existingCartItem = items.find(item => 
    item.id === menu.id && 
    item.standId === standId &&
    item.tableId === tableId
  )

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const handleAddToCart = () => {
    if (!menu.is_available) return
    
    if (!tableId) {
      alert('Silakan scan QR code meja terlebih dahulu')
      return
    }

    // Tambahkan ke cart dengan tableId
    addToCart({
      id: menu.id,
      name: menu.name,
      price: menu.price,
      standId,
      standName,
      tableId, // Pastikan tableId ada
      image_url: menu.image_url || null,
      category: menu.category
    })
    
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  const handleIncreaseQuantity = () => {
    if (existingCartItem) {
      updateQuantity(menu.id, existingCartItem.quantity + 1)
    } else {
      setQuantity(prev => prev + 1)
    }
  }

  const handleDecreaseQuantity = () => {
    if (existingCartItem) {
      if (existingCartItem.quantity > 1) {
        updateQuantity(menu.id, existingCartItem.quantity - 1)
      } else {
        removeFromCart(menu.id)
      }
    } else {
      setQuantity(prev => Math.max(1, prev - 1))
    }
  }

  const handleAddWithQuantity = () => {
    if (!menu.is_available) return
    
    if (!tableId) {
      alert('Silakan scan QR code meja terlebih dahulu')
      return
    }

    // Jika sudah ada di cart, update quantity
    if (existingCartItem) {
      updateQuantity(menu.id, existingCartItem.quantity + quantity)
    } else {
      // Tambah ke cart dengan quantity yang dipilih
      for (let i = 0; i < quantity; i++) {
        addToCart({
          id: menu.id,
          name: menu.name,
          price: menu.price,
          standId,
          standName,
          tableId,
          image_url: menu.image_url || null,
          category: menu.category
        })
      }
    }
    
    setIsAdded(true)
    setQuantity(1)
    setTimeout(() => setIsAdded(false), 2000)
  }

  return (
    <div className={`bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow duration-300 ${
      !menu.is_available ? 'opacity-70' : ''
    }`}>
      <div className="relative h-48">
        {menu.image_url ? (
          <img
            src={menu.image_url}
            alt={menu.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className={`w-full h-full flex items-center justify-center ${
            menu.category === 'Minuman' ? 'bg-blue-50' :
            menu.category === 'Dessert' ? 'bg-purple-50' : 'bg-orange-50'
          }`}>
            <span className="text-5xl">
              {menu.category === 'Minuman' ? '🥤' :
               menu.category === 'Dessert' ? '🍰' : '🍲'}
            </span>
          </div>
        )}
        
        {!menu.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold bg-red-500 px-4 py-2 rounded-full">
              Habis
            </span>
          </div>
        )}
        
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            menu.category === 'Minuman' ? 'bg-blue-100 text-blue-800' :
            menu.category === 'Dessert' ? 'bg-purple-100 text-purple-800' :
            'bg-orange-100 text-orange-800'
          }`}>
            {menu.category}
          </span>
        </div>

        {/* Tampilkan jumlah di cart jika ada */}
        {existingCartItem && existingCartItem.quantity > 0 && (
          <div className="absolute top-3 right-3">
            <span className="bg-orange-500 text-white text-sm font-bold px-3 py-1 rounded-full">
              {existingCartItem.quantity} di keranjang
            </span>
          </div>
        )}
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-bold text-gray-900">
            {menu.name}
          </h3>
          <div className="text-xl font-bold text-orange-600">
            {formatPrice(menu.price)}
          </div>
        </div>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {menu.description || 'Menu lezat yang siap disajikan.'}
        </p>
        
        <div className="flex items-center justify-between">
          {existingCartItem ? (
            // Jika sudah di cart, tampilkan controls untuk update
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-2">
                <button
                  onClick={handleDecreaseQuantity}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-bold">{existingCartItem.quantity}</span>
                <button
                  onClick={handleIncreaseQuantity}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              
              <button
                onClick={handleAddToCart}
                disabled={!menu.is_available || !tableId}
                className="w-8 h-8 flex items-center justify-center bg-orange-100 text-orange-600 rounded-full hover:bg-orange-200 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            // Jika belum di cart, tampilkan quantity selector
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={!tableId}
                className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                -
              </button>
              <span className="w-8 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                disabled={!tableId}
                className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                +
              </button>
            </div>
          )}
          
          <button
            onClick={existingCartItem ? handleAddToCart : handleAddWithQuantity}
            disabled={!menu.is_available || !tableId}
            className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
              isAdded
                ? 'bg-green-500 text-white'
                : menu.is_available && tableId
                ? 'bg-orange-500 hover:bg-orange-600 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="h-5 w-5 mr-2" />
                Ditambahkan
              </>
            ) : (
              <>
                <ShoppingCart className="h-5 w-5 mr-2" />
                {!tableId ? 'Scan Meja Dulu' : menu.is_available ? 'Tambah' : 'Habis'}
              </>
            )}
          </button>
        </div>

        {/* Warning jika belum scan meja */}
        {!tableId && (
          <div className="mt-3 text-xs text-yellow-600 bg-yellow-50 p-2 rounded">
            ⚠️ Scan QR code meja terlebih dahulu untuk memesan
          </div>
        )}
      </div>
    </div>
  )
}
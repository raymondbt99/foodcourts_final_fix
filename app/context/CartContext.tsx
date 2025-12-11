'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  standId: number
  standName: string
  tableId: string // Tambahkan ini
  image_url?: string | null
  category: string
  notes?: string
}

interface CartContextType {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  addToCart: (item: Omit<CartItem, 'quantity'>) => void
  removeFromCart: (id: number) => void
  updateQuantity: (id: number, quantity: number) => void
  updateNotes: (id: number, notes: string) => void
  clearCart: () => void
  getItemsByTable: (tableId: string) => CartItem[] // Tambahkan fungsi baru
  clearTableCart: (tableId: string) => void // Tambahkan fungsi baru
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  // Load cart dari localStorage saat pertama render
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        try {
          setItems(JSON.parse(savedCart))
        } catch (error) {
          console.error('Error parsing cart:', error)
        }
      }
    }
  }, [])

  // Save cart ke localStorage setiap kali items berubah
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart', JSON.stringify(items))
    }
  }, [items])

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const addToCart = (newItem: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const existing = prev.find(item => 
        item.id === newItem.id && 
        item.standId === newItem.standId &&
        item.tableId === newItem.tableId
      )
      
      if (existing) {
        return prev.map(item =>
          item.id === newItem.id && 
          item.standId === newItem.standId &&
          item.tableId === newItem.tableId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      
      return [...prev, { ...newItem, quantity: 1 }]
    })
  }

  const removeFromCart = (id: number) => {
    setItems(prev => prev.filter(item => item.id !== id))
  }

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(id)
      return
    }
    
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    )
  }

  const updateNotes = (id: number, notes: string) => {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, notes } : item
      )
    )
  }

  const clearCart = () => setItems([])

  // Fungsi untuk mendapatkan items berdasarkan tableId
  const getItemsByTable = (tableId: string) => {
    return items.filter(item => item.tableId === tableId)
  }

  // Fungsi untuk menghapus items berdasarkan tableId
  const clearTableCart = (tableId: string) => {
    setItems(prev => prev.filter(item => item.tableId !== tableId))
  }

  return (
    <CartContext.Provider value={{
      items,
      totalItems,
      totalPrice,
      addToCart,
      removeFromCart,
      updateQuantity,
      updateNotes,
      clearCart,
      getItemsByTable,
      clearTableCart
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
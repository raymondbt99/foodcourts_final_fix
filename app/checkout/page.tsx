'use client'

import { useState, Suspense } from 'react'
import { useCart } from '@/app/context/CartContext'
import { useRouter, useSearchParams } from 'next/navigation'
import { 
  ArrowLeft, 
  CreditCard, 
  Wallet, 
  Smartphone, 
  User, 
  Phone, 
  ShoppingCart,
  Table as TableIcon,
  ChefHat
} from 'lucide-react'
import Link from 'next/link'

function CheckoutContent() {
  const { items, totalPrice, clearTableCart } = useCart()
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Ambil tableId dari URL
  const tableId = searchParams.get('table') || ''
  
  // Filter items hanya untuk table ini
  const tableItems = items.filter(item => item.tableId === tableId)
  const tableTotalPrice = tableItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    paymentMethod: 'cash',
    notes: '',
    tableId: tableId
  })
  
  const [isProcessing, setIsProcessing] = useState(false)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (tableItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <ShoppingCart className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Keranjang Kosong</h2>
          <p className="text-gray-600 mb-6">
            {tableId 
              ? `Tidak ada item untuk meja ${tableId}`
              : 'Silahkan scan QR code meja terlebih dahulu'
            }
          </p>
          <Link
            href={tableId ? `/?table=${tableId}` : "/"}
            className="inline-flex items-center px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            {tableId ? 'Pilih Menu' : 'Cari Stand'}
          </Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!tableId) {
      alert('Error: Tidak ada informasi meja')
      return
    }
    
    setIsProcessing(true)

    try {
      // Simpan order number untuk referensi
      const orderNumber = `ORD-${Date.now().toString().slice(-8)}`
      
      const orderData = {
        customer_name: formData.name,
        phone: formData.phone,
        payment_method: formData.paymentMethod,
        total_amount: tableTotalPrice,
        table_id: tableId,
        items: tableItems.map(item => ({
          menu_id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          notes: item.notes || '',
          table_id: item.tableId,
          stand_id: item.standId,
          category: item.category,
          standName: item.standName
        })),
        notes: formData.notes,
        stand_id: tableItems[0]?.standId,
        stand_name: tableItems[0]?.standName || 'Food Court'
      }

      console.log('🔄 Mengirim order:', orderData)

      // Simpan data ke localStorage SEBELUM API call agar tersedia di order-success
      const orderDataForStorage = {
        orderNumber: orderNumber,
        customer_name: formData.name,
        name: formData.name, // Simpan juga dengan key 'name' untuk kompatibilitas
        phone: formData.phone,
        payment_method: formData.paymentMethod,
        paymentMethod: formData.paymentMethod, // Simpan juga dengan key 'paymentMethod'
        total_amount: tableTotalPrice,
        totalAmount: tableTotalPrice, // Simpan juga dengan key 'totalAmount'
        table_id: tableId,
        tableId: tableId, // Simpan juga dengan key 'tableId'
        stand_id: tableItems[0]?.standId,
        standName: tableItems[0]?.standName || 'Food Court',
        items: tableItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          notes: item.notes || '',
          category: item.category,
          standName: item.standName
        })),
        notes: formData.notes
      }

      // Simpan ke localStorage untuk digunakan di order-success page
      localStorage.setItem('lastOrderData', JSON.stringify(orderDataForStorage))
      
      // Juga simpan ke sessionStorage sebagai backup
      sessionStorage.setItem('lastOrderData', JSON.stringify(orderDataForStorage))

      // Kirim ke API
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...orderData,
          order_number: orderNumber
        })
      })

      const result = await response.json()
      console.log('📨 Response:', result)

      if (!response.ok) {
        throw new Error(result.error || 'Gagal checkout')
      }

      // Update order number dengan yang dari server jika ada
      const finalOrderNumber = result.orderNumber || orderNumber
      
      // Update localStorage dengan order number dari server
      localStorage.setItem('lastOrderData', JSON.stringify({
        ...orderDataForStorage,
        orderNumber: finalOrderNumber
      }))

      // Clear cart untuk table ini
      clearTableCart(tableId)
      
      // Redirect ke order-success page dengan order number
      router.push(`/order-success?order=${finalOrderNumber}&table=${tableId}`)
      
    } catch (error: any) {
      console.error('❌ Error:', error)
      alert(`Gagal: ${error.message}`)
      
      // Jika API gagal, masih redirect dengan data di localStorage
      const orderNumber = `ORD-${Date.now().toString().slice(-8)}`
      router.push(`/order-success?order=${orderNumber}&table=${tableId}`)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={tableId ? `/?table=${tableId}` : "/"}
            className="inline-flex items-center text-gray-600 hover:text-orange-600 mb-6"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Kembali
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
          <p className="text-gray-600">Lengkapi data untuk menyelesaikan pemesanan</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informasi Pesanan</h2>
              
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <TableIcon className="h-5 w-5 text-blue-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Meja</p>
                    <p className="font-medium">{tableId || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <ChefHat className="h-5 w-5 text-orange-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Stand</p>
                    <p className="font-medium">{tableItems[0]?.standName || '-'}</p>
                  </div>
                </div>
              </div>
              
              <h3 className="font-semibold text-gray-900 mb-4">Items Pesanan</h3>
              
              <div className="space-y-4">
                {tableItems.map(item => (
                  <div key={`${item.id}-${item.tableId}`} className="flex items-start border-b pb-4">
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h4 className="font-semibold text-gray-900">{item.name}</h4>
                        <span className="font-semibold text-orange-600">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-gray-600 text-sm">
                          {item.quantity} × {formatPrice(item.price)}
                        </span>
                        {item.notes && (
                          <span className="text-sm text-gray-500">Catatan: {item.notes}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total Pembayaran:</span>
                  <span className="text-2xl font-bold text-orange-600">
                    {formatPrice(tableTotalPrice)}
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Data Pelanggan</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <User className="h-4 w-4 mr-2" />
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Masukkan nama Anda"
                  />
                </div>

                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Phone className="h-4 w-4 mr-2" />
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="0812-3456-7890"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: 'cash'})}
                      className={`flex items-center justify-center p-4 border-2 rounded-xl ${
                        formData.paymentMethod === 'cash'
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Wallet className="h-5 w-5 mr-2" />
                      Tunai
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, paymentMethod: 'qris'})}
                      className={`flex items-center justify-center p-4 border-2 rounded-xl ${
                        formData.paymentMethod === 'qris'
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Smartphone className="h-5 w-5 mr-2" />
                      QRIS
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Catatan Tambahan (Opsional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows={3}
                    placeholder="Contoh: Makanan dipisah, extra pedas, dll"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full mt-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Memproses...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-5 w-5 mr-2" />
                    Bayar {formatPrice(tableTotalPrice)}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Instructions */}
          <div className="lg:col-span-1">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
              <h3 className="font-bold text-blue-800 mb-3">Proses Pemesanan</h3>
              <ul className="space-y-3 text-blue-700">
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">1</span>
                  </div>
                  <span>Isi data pelanggan dengan benar</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">2</span>
                  </div>
                  <span>Pilih metode pembayaran</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">3</span>
                  </div>
                  <span>Klik tombol "Bayar" untuk konfirmasi</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 mr-3">
                    <span className="text-sm font-bold">4</span>
                  </div>
                  <span>Pesanan diantar ke meja {tableId}</span>
                </li>
              </ul>
            </div>

            {formData.paymentMethod === 'qris' && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <h3 className="font-bold text-green-800 mb-3">Bayar dengan QRIS</h3>
                <div className="text-center mb-4">
                  <div className="inline-block p-4 bg-white rounded-lg mb-3">
                    <div className="w-48 h-48 bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-500">QR Code</span>
                    </div>
                  </div>
                  <p className="text-sm text-green-700">
                    Scan QR code di atas untuk pembayaran
                  </p>
                </div>
                <div className="text-sm text-gray-600">
                  <p className="mb-1">• Support semua e-wallet & mobile banking</p>
                  <p className="mb-1">• Transaksi aman dan terjamin</p>
                  <p>• Konfirmasi otomatis</p>
                </div>
              </div>
            )}

            {formData.paymentMethod === 'cash' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h3 className="font-bold text-yellow-800 mb-3">Bayar Tunai</h3>
                <div className="space-y-2 text-yellow-700">
                  <p>• Siapkan uang pas atau lebih</p>
                  <p>• Petugas akan mengantarkan pesanan ke meja {tableId}</p>
                  <p>• Pembayaran dilakukan saat pesanan diantar</p>
                  <p>• Kembalian akan diberikan oleh petugas</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat halaman checkout...</p>
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  )
}
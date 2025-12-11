'use client'

import {
  CheckCircle,
  Home,
  Clock,
  ChefHat,
  Printer,
  Smartphone,
  User,
  Phone,
  Table as TableIcon,
  CreditCard,
  Package,
  Receipt,
  ShoppingBag,
  MessageSquare
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

interface OrderItem {
  id: number
  name: string
  price: number
  quantity: number
  notes?: string
  category: string
  standName: string
}

interface OrderDetails {
  orderNumber: string
  customerName: string
  phone: string
  paymentMethod: string
  totalAmount: number
  tableId: string
  standName: string
  items: OrderItem[]
  notes: string
  createdAt: string
}

function OrderSuccessContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get('order') || ''
  const tableId = searchParams.get('table') || ''

  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null)
  const [estimatedTime, setEstimatedTime] = useState(15)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadOrderDetails = () => {
      setLoading(true)

      try {
        // Ambil data dari localStorage (harus disimpan saat checkout)
        const lastOrderData = localStorage.getItem('lastOrderData')

        if (lastOrderData) {
          const data = JSON.parse(lastOrderData)
          setOrderDetails({
            orderNumber: orderNumber || data.orderNumber || `ORD-${Date.now().toString().slice(-8)}`,
            customerName: data.customer_name || data.name || 'Pelanggan',
            phone: data.phone || '',
            paymentMethod: data.payment_method || data.paymentMethod || 'cash',
            totalAmount: data.total_amount || data.totalAmount || 0,
            tableId: tableId || data.table_id || data.tableId || '',
            standName: data.standName || data.stand_name || 'Food Court',
            items: data.items || [],
            notes: data.notes || '',
            createdAt: new Date().toISOString()
          })
        } else {
          // Data fallback untuk development
          setOrderDetails({
            orderNumber: orderNumber || `ORD-${Date.now().toString().slice(-8)}`,
            customerName: 'Pelanggan',
            phone: '081234567890',
            paymentMethod: 'cash',
            totalAmount: 75000,
            tableId: tableId || '5',
            standName: 'Stand Makanan Enak',
            items: [
              {
                id: 1,
                name: 'Nasi Goreng Special',
                price: 25000,
                quantity: 2,
                category: 'Makanan',
                standName: 'Stand Makanan Enak'
              },
              {
                id: 2,
                name: 'Es Teh Manis',
                price: 5000,
                quantity: 1,
                category: 'Minuman',
                standName: 'Stand Makanan Enak'
              }
            ],
            notes: '',
            createdAt: new Date().toISOString()
          })
        }
      } catch (error) {
        console.error('Error loading order details:', error)
      } finally {
        setLoading(false)
      }
    }

    loadOrderDetails()

    // Timer estimasi waktu
    const timer = setInterval(() => {
      setEstimatedTime(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 60000)

    return () => clearInterval(timer)
  }, [orderNumber, tableId])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const shareOrder = () => {
    if (!orderDetails) return

    const itemsText = orderDetails.items.map(item =>
      `- ${item.name} (${item.quantity}x): ${formatPrice(item.price * item.quantity)}`
    ).join('\n')

    const text = `🍽️ PESANAN FOOD COURT\n\n` +
      `📋 Nomor Pesanan: ${orderDetails.orderNumber}\n` +
      `👤 Nama: ${orderDetails.customerName}\n` +
      `📞 Telepon: ${orderDetails.phone}\n` +
      `🪑 Meja: ${orderDetails.tableId}\n` +
      `🏪 Stand: ${orderDetails.standName}\n` +
      `💳 Pembayaran: ${orderDetails.paymentMethod === 'cash' ? 'Tunai' : 'QRIS'}\n` +
      `💰 Total: ${formatPrice(orderDetails.totalAmount)}\n` +
      `⏱️ Estimasi: ${estimatedTime} menit\n\n` +
      `📦 Pesanan:\n${itemsText}\n\n` +
      `📝 Catatan: ${orderDetails.notes || '-'}\n\n` +
      `Terima kasih telah memesan!`

    if (navigator.share) {
      navigator.share({
        title: `Pesanan ${orderDetails.orderNumber}`,
        text: text,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(text)
      alert('Detail pesanan disalin ke clipboard!')
    }
  }

  const printReceipt = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat detail pesanan...</p>
        </div>
      </div>
    )
  }

  if (!orderDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-center p-8">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Pesanan tidak ditemukan</h2>
          <Link
            href="/"
            className="inline-block mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white print:bg-white">
      <div className="container mx-auto px-4 py-8 max-w-2xl print:max-w-none print:py-4">
        <div className="text-center">
          {/* Success Icon */}
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 animate-pulse print:hidden">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>

          {/* Success Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🎉 Pesanan Berhasil!
          </h1>
          <p className="text-gray-600 mb-6">
            Pesanan Anda sedang diproses
          </p>

          {/* Order Summary Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 print:shadow-none print:border">
            <div className="space-y-6">
              {/* Order Header */}
              <div className="text-center mb-6 border-b pb-4">
                <div className="flex items-center justify-center mb-2">
                  <Receipt className="h-6 w-6 text-green-600 mr-2" />
                  <h2 className="text-2xl font-bold text-gray-900">KWITANSI PEMBAYARAN</h2>
                </div>
                <p className="text-gray-500 font-mono bg-gray-50 p-2 rounded-lg inline-block">
                  {orderDetails.orderNumber}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {formatDate(orderDetails.createdAt)}
                </p>
              </div>

              {/* Customer & Order Info */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
  <div className="space-y-4">
    <div className="flex items-start">
      <User className="h-4 w-4 text-gray-500 mr-2 mt-1 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-1">Pelanggan</p>
        <p className="font-medium text-gray-900 truncate">{orderDetails.customerName}</p>
      </div>
    </div>
    
    <div className="flex items-start">
      <Phone className="h-4 w-4 text-gray-500 mr-2 mt-1 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-1">Telepon</p>
        <p className="font-medium text-gray-900">{orderDetails.phone}</p>
      </div>
    </div>
  </div>
  
  <div className="space-y-4">
    <div className="flex items-start">
      <TableIcon className="h-4 w-4 text-gray-500 mr-2 mt-1 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-1">Meja</p>
        <p className="font-medium text-gray-900">No. {orderDetails.tableId}</p>
      </div>
    </div>
    
    <div className="flex items-start">
      <CreditCard className="h-4 w-4 text-gray-500 mr-2 mt-1 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-1">Pembayaran</p>
        <p className="font-medium text-gray-900 capitalize">
          {orderDetails.paymentMethod === 'cash' ? 'Tunai' : 'QRIS'}
        </p>
      </div>
    </div>
  </div>
</div>

              {/* Order Items */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  Detail Pesanan
                </h3>

                <div className="space-y-4">
                  {orderDetails.items.map((item, index) => (
                    <div key={`${item.id}-${index}`} className="border-b pb-4 last:border-0">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-semibold text-gray-900">{item.name}</h4>
                            <span className="text-sm font-medium text-gray-600">
                              {item.quantity} × {formatPrice(item.price)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                              {item.category}
                            </span>
                            <span className="font-semibold text-gray-900">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                          {item.notes && (
                            <p className="text-xs text-gray-500 mt-2 italic">
                              📝 {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Payment */}
              <div className="space-y-3">
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <span className="text-lg font-bold text-gray-900">Total Pembayaran</span>
                  <span className="text-2xl font-bold text-green-600">
                    {formatPrice(orderDetails.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Customer Notes */}
              {orderDetails.notes && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-start">
                    <MessageSquare className="h-4 w-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-800 mb-1">Catatan Tambahan:</p>
                      <p className="text-sm text-blue-700">{orderDetails.notes}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Processing Info */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-center space-x-6 mb-4">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-50 rounded-full mb-2">
                      <Clock className="h-6 w-6 text-blue-600" />
                    </div>
                    <p className="text-sm text-gray-500">Estimasi</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {estimatedTime} menit
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-50 rounded-full mb-2">
                      <ChefHat className="h-6 w-6 text-orange-600" />
                    </div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="text-lg font-semibold text-green-600">Diproses</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Diterima</span>
                    <span>Diantar</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(30, 100 - (estimatedTime / 15 * 100))}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div className="mt-6 pt-6 border-t border-gray-200 print:hidden">
                <h3 className="font-semibold text-gray-900 mb-3">📋 Instruksi:</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    Tunggu di meja No. {orderDetails.tableId}
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    Pesanan akan diantar petugas
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    Tunjukkan nomor pesanan saat menerima pesanan
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 print:hidden">
            <Link
              href={orderDetails.tableId ? `/?table=${orderDetails.tableId}` : "/"}
              className="block w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl text-center transition-colors flex items-center justify-center"
            >
              <Home className="h-5 w-5 mr-2" />
              Kembali ke Halaman Utama
            </Link>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={shareOrder}
                className="py-3 border-2 border-gray-300 hover:border-green-500 text-gray-700 hover:text-green-600 font-semibold rounded-xl transition-colors flex items-center justify-center"
              >
                <Smartphone className="h-5 w-5 mr-2" />
                Bagikan
              </button>

              <button
                onClick={printReceipt}
                className="py-3 border-2 border-gray-300 hover:border-green-500 text-gray-700 hover:text-green-600 font-semibold rounded-xl transition-colors flex items-center justify-center"
              >
                <Printer className="h-5 w-5 mr-2" />
                Cetak
              </button>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Simpan nomor pesanan untuk pengecekan status
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat halaman...</p>
        </div>
      </div>
    }>
      <OrderSuccessContent />
    </Suspense>
  )
}
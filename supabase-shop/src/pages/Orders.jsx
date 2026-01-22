import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Package, Calendar, DollarSign, ShoppingBag, CheckCircle } from 'lucide-react'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) fetchOrders()
  }, [user])

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    
    setOrders(data || [])
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-300 border-t-blue-600 mb-4"></div>
          <p className="text-gray-700 text-xl font-semibold">Loading your orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-6 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Package size={40} className="text-blue-600" />
            Order History
          </h1>
          <p className="text-lg text-gray-600">View and track all your purchases</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-xl p-16 text-center border border-gray-200">
            <ShoppingBag size={80} className="mx-auto text-gray-300 mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No orders yet</h2>
            <p className="text-gray-600 mb-8 text-lg">Start shopping to see your order history here!</p>
            <button
              onClick={() => window.location.href = '/products'}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div 
                key={order.id} 
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md"
              >
                {/* Order Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex flex-wrap justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="bg-blue-100 p-3 rounded-lg">
                        <Package className="text-blue-600" size={24} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-500 uppercase">
                          Order #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <div className="flex items-center gap-2 text-gray-600 mt-1">
                          <Calendar size={16} />
                          <p className="text-sm">
                            {new Date(order.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end mb-2">
                        <p className="text-3xl font-bold text-gray-900">
                          ${parseFloat(order.total_amount).toFixed(2)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-4 py-2 rounded-lg text-sm font-semibold border border-green-200">
                        <CheckCircle size={16} />
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <h3 className="font-bold text-gray-900 mb-4 text-lg">Order Items</h3>
                  <div className="space-y-3">
                    {order.order_items.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 mb-1">{item.product_name}</p>
                          <p className="text-sm text-gray-600">
                            Quantity: <span className="font-medium">{item.quantity}</span> × ${parseFloat(item.price).toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-blue-600">
                            ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Order Total */}
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Order Total:</span>
                    <span className="text-2xl font-bold text-gray-900">
                      ${parseFloat(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

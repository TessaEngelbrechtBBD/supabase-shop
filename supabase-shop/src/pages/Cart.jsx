import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, CreditCard, Package } from 'lucide-react'

export default function Cart() {
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) fetchCart()
  }, [user])

  const fetchCart = async () => {
    const { data } = await supabase
      .from('cart_items')
      .select(`
        *,
        products (*)
      `)
      .eq('user_id', user.id)
    
    setCartItems(data || [])
    setLoading(false)
  }

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return

    await supabase
      .from('cart_items')
      .update({ quantity: newQuantity })
      .eq('id', itemId)
    
    fetchCart()
  }

  const removeItem = async (itemId) => {
    await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId)
    
    fetchCart()
  }

  const checkout = async () => {
    if (cartItems.length === 0) return

    const totalAmount = cartItems.reduce((sum, item) => 
      sum + (item.products.price * item.quantity), 0
    )

    const { data: order } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: totalAmount,
        status: 'completed'
      })
      .select()
      .single()

    const orderItems = cartItems.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.products.name,
      quantity: item.quantity,
      price: item.products.price
    }))

    await supabase.from('order_items').insert(orderItems)

    await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)

    alert('🎉 Order placed successfully!')
    navigate('/orders')
  }

  const total = cartItems.reduce((sum, item) => 
    sum + (item.products?.price || 0) * item.quantity, 0
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-300 border-t-blue-600 mb-4"></div>
          <p className="text-gray-700 text-xl font-semibold">Loading your cart...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <ShoppingBag size={40} className="text-blue-600" />
            Shopping Cart
          </h1>
          <p className="text-lg text-gray-600">Review your items and proceed to checkout</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-xl p-16 text-center border border-gray-200">
            <ShoppingBag size={80} className="mx-auto text-gray-300 mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8 text-lg">Add some products to get started!</p>
            <button
              onClick={() => navigate('/products')}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-base font-semibold hover:bg-blue-700"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md"
                >
                  <div className="flex gap-6">
                    {/* Product Image */}
                    <div className="flex-shrink-0">
                      <img
                        src={item.products?.image_url}
                        alt={item.products?.name}
                        className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                      />
                    </div>
                    
                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {item.products?.name}
                          </h3>
                          <p className="text-lg font-semibold text-blue-600">
                            ${parseFloat(item.products?.price).toFixed(2)}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="bg-red-50 text-red-600 p-2 rounded-lg hover:bg-red-100 border border-red-200"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3">
                          <span className="text-gray-700 font-medium text-sm">Quantity:</span>
                          <div className="flex items-center gap-2 bg-gray-50 rounded-lg border border-gray-300">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-2 hover:bg-gray-200 rounded-l-lg"
                            >
                              <Minus size={18} className="text-gray-700" />
                            </button>
                            <span className="text-lg font-bold text-gray-900 w-12 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-2 hover:bg-gray-200 rounded-r-lg"
                            >
                              <Plus size={18} className="text-gray-700" />
                            </button>
                          </div>
                        </div>
                        
                        {/* Item Subtotal */}
                        <div className="text-right">
                          <p className="text-xs text-gray-500 mb-1">Subtotal</p>
                          <p className="text-2xl font-bold text-gray-900">
                            ${(item.products?.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-200">
                  Order Summary
                </h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Items ({cartItems.length})</span>
                    <span className="text-gray-900 font-semibold">${total.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Shipping</span>
                    <span className="text-green-600 font-semibold">FREE</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Tax</span>
                    <span className="text-gray-900 font-semibold">$0.00</span>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-gray-900">Total</span>
                      <span className="text-3xl font-bold text-blue-600">
                        ${total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={checkout}
                  className="w-full bg-blue-600 text-white py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-3 mb-4"
                >
                  <CreditCard size={24} />
                  Proceed to Checkout
                </button>
                
                <button
                  onClick={() => navigate('/products')}
                  className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg text-base font-semibold hover:bg-gray-200 flex items-center justify-center gap-2"
                >
                  <Package size={20} />
                  Continue Shopping
                </button>
                
                <p className="text-center text-sm text-gray-500 mt-4">
                  🔒 Secure checkout process
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

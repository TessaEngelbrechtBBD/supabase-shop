import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, LogOut, LayoutDashboard, Store } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabase'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    if (user) fetchCartCount()
  }, [user])

  const fetchCartCount = async () => {
    const { data } = await supabase
      .from('cart_items')
      .select('quantity')
      .eq('user_id', user.id)
    
    const total = data?.reduce((sum, item) => sum + item.quantity, 0) || 0
    setCartCount(total)
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <Store className="text-blue-600" size={28} />
            <span>ShopHub</span>
          </Link>

          <div className="flex items-center gap-6">
            {user ? (
              <>
                <Link 
                  to="/products" 
                  className="text-gray-700 hover:text-blue-600 font-medium"
                >
                  Products
                </Link>
                <Link 
                  to="/orders" 
                  className="text-gray-700 hover:text-blue-600 font-medium"
                >
                  Orders
                </Link>
                {profile?.is_admin && (
                  <Link 
                    to="/admin" 
                    className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 font-medium"
                  >
                    <LayoutDashboard size={18} />
                    Admin
                  </Link>
                )}
                <Link to="/cart" className="relative">
                  <div className="bg-blue-600 p-2 rounded-lg text-white hover:bg-blue-700">
                    <ShoppingCart size={20} />
                  </div>
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 font-medium"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-600 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../context/authContext'
import { supabase } from '../services/supabase'

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [menuOpen, setMenuOpen] = React.useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold gradient-text">
              PredictPro
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {user ? (
              <>
                <Link to="/dashboard" className="text-gray-300 hover:text-white">Dashboard</Link>
                <Link to="/profile" className="text-gray-300 hover:text-white">Profile</Link>
                {user.email?.includes('admin') && (
                  <Link to="/admin" className="text-primary-400 hover:text-primary-300">Admin</Link>
                )}
                <button onClick={handleLogout} className="btn-secondary">Logout</button>
              </>
            ) : (
              <>
                <Link to="/pricing" className="text-gray-300 hover:text-white">Pricing</Link>
                <Link to="/blog" className="text-gray-300 hover:text-white">Blog</Link>
                <Link to="/login" className="text-gray-300 hover:text-white">Login</Link>
                <Link to="/signup" className="btn-primary">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setMenuOpen(!menuOpen)} className="text-gray-300 hover:text-white">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {user ? (
              <>
                <Link to="/dashboard" className="block text-gray-300 hover:text-white py-2">Dashboard</Link>
                <Link to="/profile" className="block text-gray-300 hover:text-white py-2">Profile</Link>
                {user.email?.includes('admin') && (
                  <Link to="/admin" className="block text-primary-400 py-2">Admin</Link>
                )}
                <button onClick={handleLogout} className="w-full btn-secondary mt-2">Logout</button>
              </>
            ) : (
              <>
                <Link to="/pricing" className="block text-gray-300 hover:text-white py-2">Pricing</Link>
                <Link to="/blog" className="block text-gray-300 hover:text-white py-2">Blog</Link>
                <Link to="/login" className="block text-gray-300 hover:text-white py-2">Login</Link>
                <Link to="/signup" className="block btn-primary w-full text-center">Sign Up</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
